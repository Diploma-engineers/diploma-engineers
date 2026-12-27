const MAX_CHUNK_SIZE = 3 * 1024 * 1024;

module.exports = async function handler(req, res) {

    if (req.method !== "PUT") {
        return res.status(405).json({
            success: false,
            message: "Method not allowed"
        });
    }

    try {
        const uploadUrl = req.headers["x-upload-url"];

        const start = Number(req.headers["x-upload-start"]);
        const end = Number(req.headers["x-upload-end"]);
        const total = Number(req.headers["x-upload-total"]);

        if (!uploadUrl) {
            return res.status(400).json({
                success: false,
                message: "Upload URL missing."
            });
        }

        const parsedUrl = new URL(uploadUrl);

        if (
            parsedUrl.protocol !== "https:" ||
            parsedUrl.hostname !== "www.googleapis.com" ||
            !parsedUrl.pathname.startsWith("/upload/drive/v3/files")
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid Google Drive upload URL."
            });
        }

        if (
            !Number.isSafeInteger(start) ||
            !Number.isSafeInteger(end) ||
            !Number.isSafeInteger(total) ||
            start < 0 ||
            end < start ||
            total <= 0 ||
            end >= total
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid upload range."
            });
        }

        const expectedSize = end - start + 1;

        if (expectedSize > MAX_CHUNK_SIZE) {
            return res.status(413).json({
                success: false,
                message: "Chunk exceeds 3 MB."
            });
        }

        // Read raw binary request body.
        const chunks = [];
        let received = 0;

        for await (const chunk of req) {
            received += chunk.length;

            if (received > MAX_CHUNK_SIZE) {
                return res.status(413).json({
                    success: false,
                    message: "Chunk is too large."
                });
            }

            chunks.push(chunk);
        }

        const fileChunk = Buffer.concat(chunks);

        if (fileChunk.length !== expectedSize) {
            return res.status(400).json({
                success: false,
                message: "Chunk size does not match Content-Range."
            });
        }

        const driveResponse = await fetch(uploadUrl, {
            method: "PUT",
            headers: {
                "Content-Type": "application/pdf",
                "Content-Length": String(fileChunk.length),
                "Content-Range":
                    `bytes ${start}-${end}/${total}`
            },
            body: fileChunk
        });

        const responseText = await driveResponse.text();

        // Google Drive returns 308 while upload is continuing.
        if (driveResponse.status === 308) {
            return res.status(200).json({
                success: true,
                completed: false,
                googleStatus: 308,
                range: driveResponse.headers.get("range")
            });
        }

        // Google Drive returns 200 or 201 when completed.
        if (
            driveResponse.status === 200 ||
            driveResponse.status === 201
        ) {
            let fileData = {};

            try {
                fileData = JSON.parse(responseText);
            } catch (e) {}

            return res.status(200).json({
                success: true,
                completed: true,
                file: fileData
            });
        }

        console.error(
            "Google Drive Chunk Error:",
            driveResponse.status,
            responseText
        );

        return res.status(502).json({
            success: false,
            message: "Google Drive rejected the chunk.",
            googleStatus: driveResponse.status,
            details: responseText.substring(0, 1000)
        });

    } catch (error) {
        console.error("Chunk Upload Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Chunk upload failed."
        });
    }
};

// Disable Vercel's automatic body parser.
// We need the original binary PDF chunk.
module.exports.config = {
    api: {
        bodyParser: false
    },
    maxDuration: 60
};
