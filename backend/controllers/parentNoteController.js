import  parentNote  from "../models/parentNoteModel.js";
import catchAsync from "../Utils/CatchAsync.js";
import AppError from "../Utils/AppError.js";
import mongoose from 'mongoose'
export const getNote = catchAsync(async(req , res , next)=>{
    const parentId = req.params.parentId
    if(!mongoose.isValidObjectId(parentId)){
        return next(new AppError("invalid parent id" , 400))
    }
    const Note = await parentNote.findOne({parentId})
    res.status(200).json({success : true , Note})
})
export const updateNote = catchAsync(async(req, res, next)=>{
    const parentId = req.user._id.toString()
    
    if (!mongoose.isValidObjectId(parentId)) {
        return next(new AppError("Invalid note ID", 400));
    }
    const {content} = req.body  
    let updatedNote = await parentNote.findOne({
     parentId
});
    if (!updatedNote) {
       updatedNote = await parentNote.create({
        parentId,
        content:""
       })
    }
    if (typeof content !== "string" || content.trim() === "") {
        return next(new AppError("Note content is required and cannot be empty", 400));
    }
    updatedNote.content=content
    await updatedNote.save()
    res.status(200).json({ success: true, updatedNote });
})
