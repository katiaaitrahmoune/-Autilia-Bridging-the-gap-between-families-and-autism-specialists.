import  User from "../models/userModel.js";
import jwt from "jsonwebtoken";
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



