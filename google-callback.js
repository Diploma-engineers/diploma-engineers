```javascript
const { google } = require("googleapis");

module.exports = async (req, res) => {
    try {
        const code = req.query.code;

        if (!code) {
            return res.status(400).send("Authorization code missing");
        }

        const oauth2Client = new google.auth.OAuth2(
            process.env.GOOGLE_CLIENT_ID,
            process.env.GOOGLE_CLIENT_SECRET,
            process.env.GOOGLE_REDIRECT_URI
        );

        const { tokens } = await oauth2Client.getToken(code);

        if (!tokens.refresh_token) {
            return res.status(400).send(
                "Refresh token not received. Please authorize again."
            );
        }

        // Verify the connected Google account
        oauth2Client.setCredentials(tokens);

        const oauth2 = google.oauth2({
            auth: oauth2Client,
            version: "v2"
        });

        const { data } = await oauth2.userinfo.get();

        if (
            data.email !== process.env.GOOGLE_OWNER_EMAIL
        ) {
            return res.status(403).send(
                "Unauthorized Google account"
            );
        }

        // Show the refresh token only to the verified owner.
        // Copy it into Vercel Environment Variables.
        res.setHeader("Cache-Control", "no-store");

        return res.status(200).json({
            success: true,
            message: "Google Drive connected successfully",
            email: data.email,
            refresh_token: tokens.refresh_token
        });

    } catch (error) {
        console.error("Google Callback Error:", error.message);

        return res.status(500).send(
            "Google Drive connection failed"
        );
    }
};
```
