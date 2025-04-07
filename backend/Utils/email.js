import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendEmail = async (to, subject, text, html = null) => {
  try {
    const mailOptions = {
      from: {
        name: "Autilia Team",
        address: process.env.EMAIL_USER, 
      },
      to,
      subject,
      text,
      html, 
    };

    const info = await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Error in sending email:", error.message);
    throw new Error("Email could not be sent");
  }
};

export default sendEmail;
