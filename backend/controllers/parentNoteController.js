import  parentNote  from "../models/parentNoteModel.js";
import catchAsync from "../Utils/CatchAsync.js";
import AppError from "../Utils/AppError.js";
import mongoose from 'mongoose'
export const writeNote = catchAsync(async(req, res ,next)=>{
    const parentId = req.params.parentId
     if(!mongoose.isValidObjectId(parentId) ||!mongoose.isValidObjectId(parentId) ){
           return next(new AppError("invalid parent id" , 400))}
    const newNote = await parentNote.create({
        content : req.body.content,
        parentId
    })
    res.status(201).json({success : true ,newNote})

})
export const getNotes = catchAsync(async(req , res , next)=>{
    const parentId = req.params.parentId
    if(!mongoose.isValidObjectId(parentId)){
        return next(new AppError("invalid parent id" , 400))
    }
    const Notes = await parentNote.find({parentId})
    res.status(200).json({success : true , Notes})
})
export const deleteNote = catchAsync(async(req , res , next)=>{
    
        const noteId = req.params.noteId
        if(!mongoose.isValidObjectId(noteId)){
            return next(new AppError("invalid note id" , 400))
        }
        await parentNote.findByIdAndDelete(noteId)
        res.status(200).json({success : true , message : "note deleted succesfully"})
   
})
export const updateNote = catchAsync(async(req, res, next)=>{
    const noteId = req.params.noteId
    if (!mongoose.isValidObjectId(noteId)) {
        return next(new AppError("Invalid note ID", 400));
    }
    const {content} = req.body
    if (typeof content !== "string" || content.trim() === "") {
        return next(new AppError("Note content is required and cannot be empty", 400));
    }
    const updatedNote = await parentNote.findByIdAndUpdate(
        noteId,
        { content},
        { new: true, runValidators: true }
    );
    if (!updatedNote) {
        return next(new AppError("Note not found", 404));
    }
    res.status(200).json({ success: true, updatedNote });
})
