import  User from "../models/userModel.js";
import jwt from "jsonwebtoken";
import catchAsync from "./../Utils/CatchAsync.js";
import AppError from "./../Utils/AppError.js"
const sendToken = async (user, statusCode, res) => {
  const id = user._id;
  const token = await jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES,
  });
  const cookieOptions = {
    http: true,
    secure: true,
  };
  res
    .cookie("token", token, cookieOptions)
    .status(statusCode)
    .json({ succes: true, userloggedin : user });
};
export const signup = catchAsync(async (req, res, next) => {
  const newUser = new User(req.body);
  await newUser.save();
  res.status(201).json({ success: true, user: newUser });
});

export const doctorLogin = catchAsync(async (req, res, next) => {
const { email, password } = req.body;

if (!email || !password) {
  return next(new AppError("Please provide your information", 400));
}

const user = await User.findOne({ 
  email, 
  role: { $in: ["orthophoniste", "psychologue"] } }).select("+password");

if (!user || !(await user.correctPassword(password, user.password))) {
  return next(new AppError("Incorrect information", 400));
}

sendToken(user, 200, res);
});

export const parentLogin = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError("Please provide your information", 400));
  }

  const user = await User.findOne({ email, role: "parent" }).select("+password").populate([
    { path: "orthophonisteId", select: "name" },
    { path: "psychologueId", select: "name" }
  ]);

  if (!user || !(await user.correctPassword(password, user.password))) {
    return next(new AppError("Incorrect information", 400));
  }
  // Send token in cookie
  sendToken(user, 200, res);
});

