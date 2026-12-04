const { google } = require("googleapis");

const MAX_FILE_SIZE = 5 * 1024 * 1024 * 1024; // 5 GB

async function uploadHandler(req, res) {

    // Only POST requests allowed
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");

        return res.status(405).json({
            success: false,
            message: "Method not allowed"
        });
    }

    try {

        // Check required environment variables
        const requiredVariables = [
            "GOOGLE_CLIENT_ID",
            "GOOGLE_CLIENT_SECRET",
            "GOOGLE_REDIRECT_URI",
            "GOOGLE_REFRESH_TOKEN",
            "GOOGLE_DRIVE_FOLDER_ID"
        ];

        for (const variable of requiredVariables) {

            if (!process.env[variable]) {

                console.error(
                    "Missing environment variable:",
                    variable
                );

                return res.status(500).json({
                    success: false,
                    message: "Server configuration is incomplete. Check Vercel environment variables."
                });
            }
        }

        // Read JSON request data
        const body = req.body || {};

        const {
            fileName,
            size,
            branch,
            year,
            semester,
            title
        } = body;

        // Validate filename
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

        // Validate file size
        const fileSize = Number(size);

        if (
            !Number.isSafeInteger(fileSize) ||
            fileSize <= 0 ||
            fileSize > MAX_FILE_SIZE
        ) {

            return res.status(400).json({
                success: false,
                message: "PDF size must be greater than 0 and no more than 5 GB."
            });
        }

        // Sanitize filename
        const safeFilename = fileName
            .trim()
            .replace(/[^\w.\- ]/g, "_")
            .substring(0, 180);

        // Google OAuth authentication
        const auth = new google.auth.OAuth2(
            process.env.GOOGLE_CLIENT_ID,
            process.env.GOOGLE_CLIENT_SECRET,
            process.env.GOOGLE_REDIRECT_URI
        );

        auth.setCredentials({
            refresh_token: process.env.GOOGLE_REFRESH_TOKEN
        });

        // Generate Google access token
        const tokenResponse = await auth.getAccessToken();

        const accessToken =
            tokenResponse && tokenResponse.token;

        if (!accessToken) {
            throw new Error(
                "Google authentication failed. Access token not received."
            );
        }

        // Prepare PDF description
        const description = [
            "Uploaded through Diploma Engineers",
            "Branch: " + (branch || "Not specified"),
            "Year: " + (year || "Not specified"),
            "Semester: " + (semester || "Not specified"),
            "Title: " + (title || safeFilename)
        ].join("\n");

        // Create Google Drive resumable upload session
        const driveResponse = await fetch(
            "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,mimeType,size,webViewLink",
            {
                method: "POST",

                headers: {
                    "Authorization": "Bearer " + accessToken,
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

        // Check Google Drive response
        if (!driveResponse.ok) {

            const errorText = await driveResponse.text();

            console.error(
                "Google Drive Session Error:",
                driveResponse.status,
                errorText
            );

            throw new Error(
                "Google Drive session creation failed. HTTP " +
                driveResponse.status +
                ". Check OAuth permissions, Drive API and folder access."
            );
        }

        // Get resumable upload URL
        const uploadUrl =
            driveResponse.headers.get("location");

        if (!uploadUrl) {

            const responseText = await driveResponse.text();

            console.error(
                "Google Drive did not return upload URL:",
                responseText
            );

            throw new Error(
                "Google Drive did not return a resumable upload URL."
            );
        }

        // Return upload session to browser
        return res.status(200).json({

            success: true,

            message: "Google Drive upload session created successfully.",

            uploadUrl: uploadUrl,

            fileName: safeFilename,

            fileSize: fileSize
        });

    } catch (error) {

        // Detailed server-side error logging
        console.error(
            "Drive Upload Error:",
            error.message
        );

        console.error(
            error.stack || error
        );

        return res.status(500).json({

            success: false,

            message: error.message || "Upload failed."

        });
    }
}

module.exports = uploadHandler;
