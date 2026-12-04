const { google } = require("googleapis");
const formidable = require("formidable");
const fs = require("fs");
const path = require("path");

module.exports.config = {
    api: {
        bodyParser: false
    }
};

async function uploadHandler(req, res) {

    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            message: "Method not allowed"
        });
    }

    let uploadedFile;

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
                throw new Error("Missing configuration: " + variable);
            }
        }

        const form = formidable({
            multiples: false,
            maxFiles: 1,
            maxFileSize: 20 * 1024 * 1024,
            uploadDir: "/tmp",
            keepExtensions: true
        });

        const [fields, files] = await form.parse(req);

        uploadedFile = Array.isArray(files.file)
            ? files.file[0]
            : files.file;

        if (!uploadedFile) {
            return res.status(400).json({
                success: false,
                message: "Please select a PDF"
            });
        }

        const filename = uploadedFile.originalFilename || "";

        if (path.extname(filename).toLowerCase() !== ".pdf") {
            return res.status(400).json({
                success: false,
                message: "Only PDF files are allowed"
            });
        }

        const fd = fs.openSync(uploadedFile.filepath, "r");
        const signature = Buffer.alloc(5);

        try {
            fs.readSync(fd, signature, 0, 5, 0);
        } finally {
            fs.closeSync(fd);
        }

        if (signature.toString() !== "%PDF-") {
            return res.status(400).json({
                success: false,
                message: "Invalid PDF file"
            });
        }

        const auth = new google.auth.OAuth2(
            process.env.GOOGLE_CLIENT_ID,
            process.env.GOOGLE_CLIENT_SECRET,
            process.env.GOOGLE_REDIRECT_URI
        );

        auth.setCredentials({
            refresh_token: process.env.GOOGLE_REFRESH_TOKEN
        });

        const drive = google.drive({
            version: "v3",
            auth
        });

        const safeFilename = filename
            .replace(/[^\w.\- ]/g, "_")
            .substring(0, 150);

        const result = await drive.files.create({

            requestBody: {
                name: safeFilename,
                parents: [
                    process.env.GOOGLE_DRIVE_FOLDER_ID
                ]
            },

            media: {
                mimeType: "application/pdf",
                body: fs.createReadStream(uploadedFile.filepath)
            },

            fields: "id,name,mimeType,size,webViewLink"

        });

        return res.status(200).json({
            success: true,
            message: "PDF uploaded successfully!",
            file: {
                id: result.data.id,
                name: result.data.name,
                size: result.data.size,
                link: result.data.webViewLink
            }
        });

    } catch (error) {

        console.error("Drive Upload Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Upload failed"
        });

    } finally {

        if (uploadedFile?.filepath) {
            try {
                fs.unlinkSync(uploadedFile.filepath);
            } catch (_) {}
        }
    }
}

module.exports = uploadHandler;

module.exports.config = {
    api: {
        bodyParser: false
    }
};
