import doctorNote from '../models/doctorNoteModel.js'
import mongoose from 'mongoose'
import User from '../models/userModel.js'
import catchAsync from "../Utils/CatchAsync.js"
import AppError from "../Utils/AppError.js"
// doctor methods 
export const writeNote = catchAsync(async(req, res , next)=>{
    
   
    const parentId = req.params.parentId
    console.log(parentId)
    const doctorId = req.user._id.toString()
    if(!mongoose.isValidObjectId(parentId) ){
       return next(new AppError("invalid parent id" , 400))
    }
        const newNote = await doctorNote.create({
            content : req.body.content,
            parentId,
            doctorId,
        })
   
    res.status(200).json({success : true , newNote})
   
})
export const getNotes = catchAsync(async(req, res, next)=>{
    const doctorId = req.user._id.toString()
    const parentId = req.params.parentId
 
    if(!mongoose.isValidObjectId(parentId) ||!mongoose.isValidObjectId(doctorId)){
        return next(new AppError("invalid parent id" , 400))
    }
    const doctorNotes = await doctorNote.find({parentId , doctorId}).sort({date:-1})
    res.status(200).json({success : true , doctorNotes})
    
})


