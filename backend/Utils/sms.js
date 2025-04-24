import { Vonage } from '@vonage/server-sdk';
import dotenv from "dotenv";
import AppError from './AppError.js';
dotenv.config();

const vonage = new Vonage({
  apiKey: process.env.API_KEY,
  apiSecret: process.env.API_SECRET
});

export const sendSMS = async (phone, message) => {
  try {
  await vonage.sms.send({
      to: `+213${phone}`,
      from: "Autilia Team",
      text: message
    });


  } catch (error) {
    return new AppError('Failed to send SMS. Please try again later.', 500);
}};

export default sendSMS;