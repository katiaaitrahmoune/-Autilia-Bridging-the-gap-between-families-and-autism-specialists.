import { promisify } from "util";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

export async function protectParent(req, res, next) {
  const token = req.cookies.tokenParent;
  if (!token) {
    return res
      .status(401)
      .json({ succes: false, error: "You are not logged in!" });
  }

  const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id);
  if (!user)
    return res
      .status(401)
      .json({ succes: false, error: "User no longer exists" });
  if (user.changedPasswordAfter(decoded.iat)) {
    return res.status(401).json({
      succes: false,
      error: "User recently changed password! please log in again",
    });
  }
  req.user = user;
  next();
}
export async function protectDoctor(req, res, next) {
  const token = req.cookies.tokenDoctor;
  if (!token) {
    return res
      .status(401)
      .json({ succes: false, error: "You are not logged in!" });
  }

  const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id);
  if (!user)
    return res
      .status(401)
      .json({ succes: false, error: "User no longer exists" });
  if (user.changedPasswordAfter(decoded.iat)) {
    return res.status(401).json({
      succes: false,
      error: "User recently changed password! please log in again",
    });
  }
  req.user = user;
  next();
}

export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        succes: false,
        error: "You don't have permission to do this action",
      });
    }
    next();
  };
};