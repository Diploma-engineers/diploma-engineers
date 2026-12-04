const { google } = require("googleapis");

const MAX_FILE_SIZE = 5 * 1024 * 1024 * 1024;

module.exports = async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            message: "Method not allowed"
        });
    }

    try {
        const requiredVariables = [
            "GOOGLE_CLIENT_ID",
            "GOOGLE_CLIENT_SECRET",
            "GOOGLE_REDIRECT_URI",
            "GOOGLE_REFRESH_TOKEN",
            "GOOGLE_DRIVE_FOLDER_ID"
        ];

        for (const variable of requiredVariables) {
            if (!process.env[variable]) {
                throw new Error(
                    "Missing environment variable: " + variable
                );
            }
        }

        const {
            fileName,
            size,
            branch,
            year,
            semester,
            title
        } = req.body || {};

        const fileSize = Number(size);

        if (
            typeof fileName !== "string" ||
            !fileName.trim() ||
            !fileName.toLowerCase().endsWith(".pdf")
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid PDF filename."
            });
        }

        if (
            !Number.isSafeInteger(fileSize) ||
            fileSize <= 0 ||
            fileSize > MAX_FILE_SIZE
        ) {
            return res.status(400).json({
                success: false,
                message: "PDF size must be between 1 byte and 5 GB."
            });
        }

        const safeFilename = fileName
            .trim()
            .replace(/[^\w.\- ]/g, "_")
            .substring(0, 180);

        const auth = new google.auth.OAuth2(
            process.env.GOOGLE_CLIENT_ID,
            process.env.GOOGLE_CLIENT_SECRET,
            process.env.GOOGLE_REDIRECT_URI
        );

        auth.setCredentials({
            refresh_token: process.env.GOOGLE_REFRESH_TOKEN
        });

        const tokenResponse = await auth.getAccessToken();
        const accessToken = tokenResponse && tokenResponse.token;

        if (!accessToken) {
            throw new Error("Google authentication failed.");
        }

        const description = [
            "Uploaded through Diploma Engineers",
            "Branch: " + (branch || "Not specified"),
            "Year: " + (year || "Not specified"),
            "Semester: " + (semester || "Not specified"),
            "Title: " + (title || safeFilename)
        ].join("\n");

        const driveResponse = await fetch(
            "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,mimeType,size,webViewLink",
            {
                method: "POST",
                headers: {
                    Authorization: "Bearer " + accessToken,
                    "Content-Type": "application/json; charset=UTF-8",
                    "X-Upload-Content-Type": "application/pdf",
                    "X-Upload-Content-Length": String(fileSize)
                },
                body: JSON.stringify({
                    name: safeFilename,
                    mimeType: "application/pdf",
                    parents: [
                        process.env.GOOGLE_DRIVE_FOLDER_ID
                    ],
                    description: description
                })
            }
        );

        if (!driveResponse.ok) {
            const error = await driveResponse.text();

            console.error(
                "Drive Session Error:",
                driveResponse.status,
                error
            );

            throw new Error(
                "Google Drive session failed. HTTP " +
                driveResponse.status
            );
        }

        const uploadUrl = driveResponse.headers.get("location");

        if (!uploadUrl) {
            throw new Error(
                "Google Drive did not return an upload URL."
            );
        }

        return res.status(200).json({
            success: true,
            uploadUrl: uploadUrl,
            fileName: safeFilename,
            fileSize: fileSize
        });

    } catch (error) {
        console.error("Upload Session Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Upload session creation failed."
        });
    }
};
