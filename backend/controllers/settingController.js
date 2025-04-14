import mongoose from 'mongoose';
import User from '../models/userModel.js';
import catchAsync from '../Utils/CatchAsync.js';
import AppError from '../Utils/AppError.js';
import Setting from '../models/settingModel.js';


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


        