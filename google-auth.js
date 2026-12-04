const { google } = require("googleapis");

module.exports = async (req, res) => {
    try {
        const client = new google.auth.OAuth2(
            process.env.GOOGLE_CLIENT_ID,
            process.env.GOOGLE_CLIENT_SECRET,
            process.env.GOOGLE_REDIRECT_URI
        );

        const authUrl = client.generateAuthUrl({
            access_type: "offline",
            prompt: "consent",
            scope: [
                "https://www.googleapis.com/auth/drive"
            ]
        });

        res.redirect(authUrl);

    } catch (error) {
        console.error(error);
        res.status(500).send("Google Authentication Error");
    }
};
