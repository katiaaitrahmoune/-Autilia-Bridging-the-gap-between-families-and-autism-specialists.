import  User from "../models/userModel.js";
import jwt from "jsonwebtoken";
import catchAsync from "../Utils/CatchAsync.js";
import AppError from "../Utils/AppError.js";
import crypto from "crypto"
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sendEmail from './../Utils/email.js'
const sendTokenParent = async (user, statusCode, res) => {
  const id = user._id;
  const token = await jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES,
  });
  const cookieOptions = {
    httpOnly: true,
    secure: true,
    sameSite: "None", 
  };
  res
    .cookie("tokenParent", token, cookieOptions)
    .status(statusCode)
    .json({ succes: true, userloggedin : user });
};
const sendTokenDoctor = async (user, statusCode, res) => {
  const id = user._id;
  const token = await jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES,
  });
  const cookieOptions = {
    httpOnly: true,
    secure: true,
    sameSite: "None", 
  };
  res
    .cookie("tokenDoctor", token, cookieOptions)
    .status(statusCode)
    .json({ succes: true, userloggedin : user });
};
export const signup = async (req, res) => {
  try {
  const newUser= new User(req.body)
    await newUser.save();
  
      if (req.body.role === "parent") { sendTokenParent(newUser, 200, res);}
    else {res.status(200).json({ succes: true, newuser: newUser });}

  } catch (error) {
    console.log(error.message);
    res.status(500).json({ succes: false, error: error.message });
  }
};

export const doctorLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
     return res
        .status(500)
        .json({ succes: false, error: "please provide email and password" });
    }
const user = await User.findOne({email , role:{ $in :["orthophoniste" , "psychologue"]}}).select("+password")
    if (!user || !(await user.correctPassword(password, user.password))) {
      return res
        .status(400)
        .json({ succes: false, error: "incorrect informations" });
    }

sendTokenDoctor(user, 200, res);
}catch(error){
  console.log(error.messsage)
  res.status(500).json({succes : false , error : error.message})
}};

export const parentLogin =  async(req, res) => {
  try{
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(500).json({succes : false , error : "please provide your email and password"})
  }

  const user = await User.findOne({ email, role: "parent" }).select("+password");

  if (!user || !(await user.correctPassword(password, user.password))) {
    return res.status(500).json({succes : false , error : "incorrect informations"})
  }
  // Send token in cookie
  sendTokenParent(user, 200, res);
}catch(error){
  console.log(error.message)
  res.status(500).json({succes : false , error : error.message})
}};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const forgotPassword = catchAsync(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return next(new AppError("There is no user with that email address", 404));
  }
  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });
  const resetURL = `http://localhost:5173/resetPassword/${resetToken}`;
  const templatePath = path.join(__dirname, "..", "utils", "passwordResetEmail.html");
  let emailTemplate = fs.readFileSync(templatePath, "utf8");
  emailTemplate = emailTemplate.replace("{{resetURL}}", resetURL);

  try {
    await sendEmail(user.email, "Password Reset", "Please reset your password.", emailTemplate);
    res.status(200).json({
      status: "success",
      message: "Token sent to email!",
    });
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });

    return next(new AppError("There was an error sending the email, please try again later!", 500));
  }
});


export const resetPassword = catchAsync(async (req, res, next) => {
  const hashedToken = crypto
    .createHash('sha256')
    .update(req.params.token)
    .digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() }
  });

  if (!user) {
    return next(new AppError('Token expired or invalid', 400));
  }

  user.password = req.body.password;
  user.passwordConfirm= req.body.passwordConfirm;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  if( user.role === "parent" ){
  sendTokenParent(user, 200, res);}
  else {sendTokenDoctor(user, 200, res)}
});

export default {
  sendTokenParent,
  sendTokenDoctor
};