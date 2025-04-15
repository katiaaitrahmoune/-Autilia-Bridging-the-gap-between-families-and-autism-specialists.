
import User from '../models/userModel.js';
import catchAsync from '../Utils/CatchAsync.js';
import AppError from '../Utils/AppError.js';
import Setting from '../models/settingModel.js';
import auth from './authController.js'
import sendEmail from './../Utils/email.js'
import fs from "fs";
import path from "path";
import crypto from 'crypto';
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const parentupdateProfile  = catchAsync(async(req,res,next)=>{
  const userId = req.user.id; 
  const updateData = {};
  let setting= await Setting.findOne({userId});
  if (!setting){setting = await Setting.create({userId})}

  if ((req.body.name !== undefined )&&(setting.EditName === false)) {
      updateData.name = req.body.name;
      setting.EditName = true
  }
  if ((req.body.childName !== undefined)&&(!setting.EditChildName)) {
      updateData.childName = req.body.childName;
      setting.EditChildName = true
  }
  if ((req.body.dateOfBirth !== undefined )&&(!setting.EditDateOfBirth)) {
      updateData.dateOfBirth = req.body.dateOfBirth;
      setting.EditDateOfBirth = true
  }
  if (req.body.address !== undefined) {
      updateData.address = req.body.address;
  }
  if (req.body.city !== undefined) {
      updateData.city = req.body.city;
  }
  await setting.save();
if (Object.entries(updateData).length!= 0 ){

  const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true })

      if (!updatedUser) {
        return next (new AppError({ success: false, message: "User not found" }));
           } else{
           res.status(200).json({ 
            success: true, 
            message: "Profile updated successfully", 
            data: updatedUser 
        })}
  } else {
           res.status(200).json({ 
            success: true, 
            message: "no field updated"
        })

  }})


  export const emailnotification = catchAsync(async (req,res,next)=>{
        const userId = req.user.id;
        const { TaskNotification, invNotification,newapptNotification,  cancelapptNotification } = req.body;
        let setting = await Setting.findOne({ userId });
        if (!setting) {
            setting = await Setting.create({ userId });
        }
    
        if (typeof TaskNotification === 'boolean') {
            setting.TaskNotification = TaskNotification;
        }
        if (typeof invNotification === 'boolean') {
            setting.invNotification = invNotification;
        }
        if (typeof newapptNotification === 'boolean') {
            setting.newapptNotification = newapptNotification;
        }
        if (typeof cancelapptNotification === 'boolean') {
            setting.cancelapptNotification = cancelapptNotification;
        }
    
        await setting.save();
    
        res.status(200).json({
            status: 'success',
            data: setting
        });
    });

    export const doctorupdateProfile  = catchAsync(async(req,res,next)=>{
        const userId = req.user.id; 
        const updateData = {};
        let setting= await Setting.findOne({userId});
        if (!setting){setting = await Setting.create({userId})}
      
        if ((req.body.description !== undefined )) {
            updateData.description = req.body.description
        }     
        
        if (req.body.address !== undefined) {
            updateData.address = req.body.address;
        }
        if (req.body.city !== undefined) {
            updateData.city = req.body.city;
        }
        await setting.save();
      if (Object.entries(updateData).length!= 0 ){
      
        const updatedUser = await User.findByIdAndUpdate(
             userId,
            { $set: updateData },
            { new: true })
      
            if (!updatedUser) {
              return next (new AppError({ success: false, message: "User not found" }));
                 } else{
                 res.status(200).json({ 
                  success: true, 
                  message: "Profile updated successfully", 
                  data: updatedUser 
              })}
        } else {
                 res.status(200).json({ 
                  success: true, 
                  message: "no field updated"
              })
        }})


export const updatePassword = catchAsync (async(req,res,next)=>{

const {curentpassword,password,passwordconfirm} = req.body

 const user =await User.findById(req.user.id).select('+password');
 if (! (await user.correctPassword(curentpassword,user.password))) {
   return next ( new AppError('password incorrect',401))
 }

 user.password= password;
 user.passwordConfirm= passwordconfirm;
 await user.save();


 if( user.role === "parent" ){
    auth.sendTokenParent(user, 200, res);}
    else {auth.sendTokenDoctor(user, 200, res)}

 })    

 export const sendVerifieEmail = catchAsync (async(req,res,next)=>{

    const {curentpassword,email,emailconfirm} = req.body
    
     const user =await User.findById(req.user.id).select('+password  email');
     if (! (await user.correctPassword(curentpassword,user.password))) {
       return next ( new AppError('password incorrect',401))
     }    
     if (email != emailconfirm ) {
        return next ( new AppError('your confirm email are wrong',401))
      } 
    const isduplicated = await User.findOne({email:req.body.email});
if ( isduplicated){return next ( new AppError('eamil already exist',401))}
let setting = await Setting.findOne({userId: req.user.id }).select('otp');
if (!setting) {
    setting = await Setting.create({ userId: req.user.id  });
}     
async function generateOTP() {
    const code = crypto.randomInt(0, 1_000_000); 
    setting.otp= code.toString().padStart(6, '0');
    setting.otpExpires = Date.now() + 5 * 60 * 1000; 
    await setting.save();
    return setting.otp; 
}
const otp = generateOTP();
const templatePath = path.join(__dirname, "..", "utils", "verification.html");
let emailTemplate = fs.readFileSync(templatePath, "utf8");
emailTemplate = emailTemplate.replace('{{OTP_CODE}}', otp);
        try {
            await sendEmail(user.email, "one time verification code", "", emailTemplate); 
            res.status(200).json({
              succes: true, message: 'an email are sent to you  successfully ', 
            });
          } catch (err) {
           
            return next(new AppError("There was an error sending the email, please try again later , or error on updating!", 500));
          }
    })

    export const updateEmail = catchAsync (async(req,res,next)=>{
    const {OTP} = req.body;
    let setting = await Setting.findOne({userId: req.user.id }).select('otp');
    if (!setting) {return next(new AppError("your otp is not found!", 500));}
    if (OTP != setting.otp)
        { return next(new AppError("your verification code is wrong!", 500));   
    } else if (req.body.OTP === setting.otp && setting.otpExpires > Date.now()) {
     const user =await User.findById(req.user.id).select('email') 
     user.email = req.body.email
     await user.save()
     res.status(200).json({
        succes: true, message: 'your email are updated', 
      });
    }else {return next(new AppError("your verification code is wrong or the otp are expierd!", 500))}
})