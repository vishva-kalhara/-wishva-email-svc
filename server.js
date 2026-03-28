require("dotenv").config();
const express = require("express");
const nodemailer = require("nodemailer");

const app = express();
app.use(express.json());

// ENV variables (matching your constants)
const EMAIL_FROM = process.env.EMAIL_FROM;
const EMAIL_PASSWORD = process.env.EMAIL_PASSWORD;
const EMAIL_HOST = process.env.EMAIL_HOST;
const EMAIL_PORT = process.env.EMAIL_PORT;

// Create transporter using SMTP
const transporter = nodemailer.createTransport({
    host: EMAIL_HOST,
    port: Number(EMAIL_PORT),
    secure: Number(EMAIL_PORT) === 465, // true for 465, false for others (like 587)
    auth: {
        user: EMAIL_FROM,
        pass: EMAIL_PASSWORD,
    },
});

// Verify connection (optional but useful)
transporter.verify((error, success) => {
    if (error) {
        console.error("SMTP connection failed:", error);
    } else {
        console.log("SMTP server is ready");
    }
});

// POST /api/v1/emails
app.post("/api/v1/emails", async (req, res) => {
    try {
        const { to, subject, text, html } = req.body;

        if (!to || !subject || (!text && !html)) {
            return res.status(400).json({
                message: "to, subject and text or html are required",
            });
        }

        const mailOptions = {
            from: EMAIL_FROM,
            to,
            subject,
            text,
            html,
        };

        const info = await transporter.sendMail(mailOptions);

        console.log("Email sent --> " + JSON.stringify(req.body));
        return res.status(200).json({
            message: "Email sent successfully",
            messageId: info.messageId,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Failed to send email",
            error: error.message,
        });
    }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
