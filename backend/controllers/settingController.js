import User from '../models/userModel.js';
import catchAsync from '../Utils/CatchAsync.js';
import AppError from '../Utils/AppError.js';
import Setting from '../models/settingModel.js';
import auth from './authController.js'
import sendEmail from './../Utils/email.js'
import Task from "../models/taskModel.js"
import Chat from "../models/chatModel.js"
import Message from "../models/messageModel.js"
import Appt from './../models/apptModel.js'
import parentNote from './../models/parentNoteModel.js'
import doctorNote from './../models/doctorNoteModel.js'
import Summary from '../models/summaryModel.js'
import sendSMS from './../Utils/sms.js'
import fs from "fs";
import path from "path";
import crypto from 'crypto';
import multer from "multer"
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

//---------------updateprofile ---parent----------------------
export const parentupdateProfile = catchAsync(async (req, res, next) => {
    const userId = req.user.id;
    const updateData = {};
    let setting = await Setting.findOne({ userId });
    if (!setting) { setting = await Setting.create({ userId }); }
  
    const errors = [];
    
    // Check for fields that can only be updated once
    if (req.body.name !== undefined) {
      if (setting.EditName) {
        errors.push("Name ");
      } else {
        updateData.name = req.body.name;
        setting.EditName = true;
      }
    }
  
    if (req.body.childName !== undefined) {
      if (setting.EditChildName) {
        errors.push("Child name ");
      } else {
        updateData.childName = req.body.childName;
        setting.EditChildName = true;
      }
    }
  
    if (req.body.dateOfBirth !== undefined) {
      if (setting.EditDateOfBirth) {
        errors.push("Date of birth ");
      } else {
        updateData.dateOfBirth = req.body.dateOfBirth;
        setting.EditDateOfBirth = true;
      }
    }
    
    if (errors.length > 0) {
        errors.push("cannot be updated more than once")
        return next(new AppError(
            errors.join(' '), // Convert array to string
            400
          ));;
    }
  
    if (req.body.address !== undefined) {
      updateData.address = req.body.address;
    }
    if (req.body.city !== undefined) {
      updateData.city = req.body.city;
    }
  
    await setting.save();
  
    if (Object.entries(updateData).length !== 0) {
      const updatedUser = await User.findByIdAndUpdate(
        userId,
        { $set: updateData },
        { new: true }
      );
  
      if (!updatedUser) {
        return next(new AppError({ 
          success: false, 
          message: "User not found" 
        }, 404));
      } else {
        res.status(200).json({ 
          success: true, 
          message: "Profile updated successfully", 
          data: updateData
        });
      }
    } else {
      res.status(200).json({ 
        success: true, 
        message: "No fields updated"
      });
    }
  });
//---------------email notification---parent----------------------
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

    //---------------updateprofile ---doctor----------------------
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
                  data: updateData 
              })}
        } else {
                 res.status(200).json({ 
                  success: true, 
                  message: "no field updated"
              })
        }})

//---------------update password ---parent/doctor----------------------
export const updatePassword = catchAsync (async(req,res,next)=>{

const {curentpassword,password,passwordconfirm} = req.body

 const user =await User.findById(req.user.id).select('+password');
 if (! (await user.correctPassword(curentpassword,user.password))) {
   return next ( new AppError('password incorrect',401))
 }

 user.password= password;
 user.passwordConfirm= passwordconfirm;
 await user.save();

 const templatePath = path.join(__dirname, "..", "utils", "confirmationEmail.html");
 let emailTemplate = fs.readFileSync(templatePath, "utf8");
 emailTemplate = emailTemplate.replace("{{FIELD_UPDATED}}",'password' ); 
 emailTemplate = emailTemplate.replace("{{FIELD_UPDATED}}",'password' ); 
  try {
      await sendEmail(user.email, "Changed Password Alert", "", emailTemplate);
      res.status(200).json({success : true ,message: "password updated and an email of confirmation are sent to the parent"})
    } catch (err) {
     
  
      return next(new AppError("There was an error sending the email, please try again later!", 500));
    }
 if( user.role === "parent" ){
    auth.sendTokenParent(user, 200, res);}
    else {auth.sendTokenDoctor(user, 200, res)}

 })    

 //---------------otp verification ---parent/doctor----------------------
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
const otp =await  generateOTP();
const templatePath = path.join(__dirname, "..", "utils", "verification.html");
let emailTemplate = fs.readFileSync(templatePath, "utf8");
emailTemplate = emailTemplate.replace('{{OTP_CODE}}', otp);
        try {
            await sendEmail(req.body.email, "one time verification code", "", emailTemplate); 
            res.status(200).json({
              succes: true, message: 'an email are sent to you  successfully ', 
            });
          } catch (err) {
           
            return next(new AppError("There was an error sending the email, please try again later , or error on updating!", 500));
          }
    })


//---------------updateEmial ---parent/doctor----------------------
    export const updateEmail = catchAsync (async(req,res,next)=>{
    let setting = await Setting.findOne({userId: req.user.id });
    if (!setting) {return next(new AppError("your otp is not found!", 500));}

    if (req.body.OTP != setting.otp)
        { return next(new AppError("your verification code is wrong!", 500));}  

   if (!new Date(setting.otpExpires) > Date.now() )  
     { return next(new AppError(" the otp are expierd!", 500))}

     const user =await User.findById(req.user.id).select('email') 
     user.email = req.body.email
    const templatePath = path.join(__dirname, "..", "utils", "confirmationEmail.html");
    let emailTemplate = fs.readFileSync(templatePath, "utf8");
   emailTemplate = emailTemplate.replace("{{FIELD_UPDATED}}","email" ); 
   emailTemplate = emailTemplate.replace("{{FIELD_UPDATED}}","email" ); 
    try {
        await sendEmail(req.body.email, "email change confirmation", "", emailTemplate);
        await user.save()
        res.status(200).json({success : true ,
             message: "email updated and an email are sent to you"
               })
      } catch (err) {
        return next(new AppError("There was an error sending the email, please try again later!", 500));
      }
})

// -----------update profile picture----------------- : 
const storage = multer.diskStorage({
    destination : (req , file , cb)=>{
        const uploadPath = "uploads/"
        if(!fs.existsSync(uploadPath)){
            fs.mkdirSync(uploadPath , {recursive : true})
        }
        cb(null , uploadPath)
    }, 
    filename : (req, file,cb)=>{
        cb(null , Date.now() +path.extname(file.originalname))
    }
})
const fileFilter = (req , file , cb)=>{
    const allowedTypes = ["image/jpeg" , "image/png"]
    if (allowedTypes.includes(file.mimetype)){
cb(null ,  true)
    } else{
        cb(new AppError("Only jpeg and png files are allowed" , 400) , false)
    }
}
 export const upload = multer({
    storage : storage , 
    fileFilter : fileFilter,
    limits : {fileSize: 10*1024*512}
})

export const updateProfilePicture = catchAsync(async(req,res,next)=>{
if(!req.file){
    return next( new AppError("No file uploaded" , 400))
}
const userId = req.user._id.toString()
const user = await User.findById(userId);

if (!user) {
  return next(new AppError("User not found", 404));
}
if (user.profilePicture && user.profilePicture.includes("/uploads/")) {
    const oldFilename = user.profilePicture.split("/uploads/")[1];
    const oldFilePath = path.join("uploads", oldFilename);
  
    if (fs.existsSync(oldFilePath)) {
      fs.unlinkSync(oldFilePath); 
    }
  }
  

const  fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

const updatedUser = await User.findByIdAndUpdate(
    userId,
    {profilePicture : fileUrl},
    { new: true, runValidators: true },

)
if(!updatedUser){
    next(new AppError("User not found" , 404))
}
res.status(200).json({
    status: "success",
    data: 
       updatedUser
  });
})

//----------------CHANGE TEAM--------------------
export const changeTeam = catchAsync(async(req , res,next)=>{
    const parentId  = req.user._id.toString()
    const parent = await User.findById({_id:parentId}).populate([
        { path: 'psychologueId', select: 'email' } ,
        { path: 'orthophonisteId', select: 'email' }])
    const updatedParent = await User.findByIdAndUpdate(
        parentId,
        { $unset: { psychologueId: "", orthophonisteId: "" } },
        { new: true, runValidators: true },
    )
    if(!updatedParent){
        return next(new AppError("user not found" , 400))
    }
    await Task.deleteMany({
        parentId
    })
    
const chat = await Chat.find({users : {$in : [parentId]}})


if(chat.length===1){
      
    await Chat.findByIdAndDelete(chat._id)
    await Message.deleteMany({chat : chat._id})
} else if(chat.length===2){
    for (const singleChat of chat) {
        await Chat.findByIdAndDelete(singleChat._id);
        await Message.deleteMany({ chatId: singleChat._id });
}}
await Appt.deleteMany({parentId})
await parentNote.deleteOne({parentId})

   const templatePath = path.join(__dirname, "..", "utils", "changeteam.html");
   let emailTemplate = fs.readFileSync(templatePath, "utf8");
   emailTemplate = emailTemplate.replace("{{FIELD_UPDATED}}",updatedParent.name ); 
   
    try {
        await sendEmail(parent.psychologueId?.email, "Changed Team Notification", "", emailTemplate);
        await sendEmail(parent.orthophonisteId?.email, "Changed Team Notification", "", emailTemplate);
        res.status(200).json({success : true ,message: "medical team changed and an email are sent to the doctors"})
      } catch (err) {
       
    
        return next(new AppError("There was an error sending the email, please try again later!", 500));
      }
    
})


//----------DELETE ACCOUNT------------
export const deleteAccount=catchAsync(async(req, res, next)=>{
const parentId = req.user._id.toString()
const deletedParent = await User.findByIdAndUpdate(
    parentId,
    { $unset: { psychologueId: "", orthophonisteId: "" } },
    { new: true, runValidators: true },
)
if(!deletedParent){
    return next(new AppError("user not found" , 400))
}
await Task.deleteMany({
    parentId
})

const chat = await Chat.find({users : {$in : [parentId]}})
if(chat.length===1){
await Chat.findByIdAndDelete(chat._id)
await Message.deleteMany({chat : chat._id})
} else if(chat.length===2){
for (const chat of chats) {
    await Chat.findByIdAndDelete(chat._id);
    await Message.deleteMany({ chatId: chat._id });
}}
await Appt.deleteMany({parentId})
await parentNote.deleteOne({parentId})
await doctorNote.deleteMany({parentId})
await Summary.deleteOne({parentId})
await User.findByIdAndDelete(parentId)
res.status(200).json({success : true , message : "User deleetd successfully"})
})

//--------------doctorinfo------parent------------
export const getinfo = catchAsync(async(req, res, next) => {
    const parentId = req.user.id;
  
   const psychologue = await User.findOne({_id:parentId}).select("orthophonisteId").populate("orthophonisteId", "email name phoneNumber profilePicture description");
   
  const orth = await User.findOne({ _id:parentId }).select("psychologueId").populate("psychologueId", "email name phoneNumber profilePicture description address city price ");
  
   
    res.status(200).json({
      success: true,
       data2: orth,
       data1: psychologue   
      }
    );
  });

export const userinfo = catchAsync(async (req,res,next)=>{
const parentId= req.user.id;
const user = await User.findById(parentId).select('name address dateOfBirth city childName autiliaTestResult email')
if (!user){ return next(new AppError("user not found" , 400))}

res.status(200).json({success : true , data :user })
})

export const notificationState = catchAsync(async (req,res,next)=>{
    
    const setting = await Setting.findOne({userId :req.user.id})
    .select('cancelapptNotification newapptNotification invNotification TaskNotification')
    if (!setting){  setting = await Setting.create({ userId: req.user.id  });}
    
    res.status(200).json({success : true , data :setting })
    })

    // SMS PART

export const sendPhoneVerificationCode = catchAsync(async (req, res, next) => {

  const { currentPassword, newPhoneNumber } = req.body;

  if (!currentPassword || !newPhoneNumber) {
      return next(new AppError('Current password and new phone number are required.', 400));
  }

  const user = await User.findById(req.user.id).select('+password phoneNumber');

  if (!user) {
      return next(new AppError('User not found.', 404));
  }

  const isPasswordCorrect = await user.correctPassword(currentPassword, user.password);
  if (!isPasswordCorrect) {
      return next(new AppError('Incorrect current password.', 401));
  }

  const existingUser = await User.findOne({ phoneNumber: newPhoneNumber });
  if (existingUser) {
      return next(new AppError('This phone number is already registered by another user.', 400));
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000); 
  console.log(code);

  let setting = await Setting.findOne({ userId: user._id });
  if (!setting) {
      setting = new Setting({ userId: user._id }); 
  }

  setting.phoneVerification = {
      code,
      newNumber: newPhoneNumber,
      expiresAt,
  };

  await setting.save(); 


await sendSMS(newPhoneNumber , `Your verification code is: ${code}`)
      
      return res.status(200).json({
          message: 'Verification code sent via SMS.',
      });

});


export const verifyPhoneCodeAndUpdate = catchAsync(async (req, res, next) => {
  const userId = req.user._id;
  const {code} = req.body; 

  const setting = await Setting.findOne({ userId });
  if (!setting || !setting.phoneVerification) {
      return next(new AppError('No verification request found!', 400));

  }

  if (!code) {
      return next(new AppError('Code is required!', 400));
  }

 
  const { code: savedCode, newNumber, expiresAt } = setting.phoneVerification;
  

  if (Date.now() > new Date(expiresAt)) {
      return next(new AppError('Verification Code has expired!', 400));
  }
  
  if (String(code) !== String(savedCode)) {
      return next(new AppError('Invalid verification code!', 400));
  }

  const user = await User.findById(userId).select('phoneNumber');
  user.phoneNumber = newNumber;
  setting.phoneVerification = undefined; 
   await user.save()  
  await setting.save();

  res.status(200).json({
      message: 'Phone number updated successfully.',
  });
});

export const doctorinfo = catchAsync(async (req,res,next)=>{
  const doctorId= req.user.id;
 let user
  if (req.user.role === "psychologue"){ user = await User.findById(doctorId).select(' price address  city  email description experience')}
  else {user = await User.findById(doctorId).select(' address  city  email description experience')}
  if (!user){ return next(new AppError("user not found" , 400))}  
  res.status(200).json({success : true , data :user })
  })