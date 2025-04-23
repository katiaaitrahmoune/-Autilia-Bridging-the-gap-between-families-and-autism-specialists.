import mongoose from 'mongoose';
import User from '../models/userModel.js';
import catchAsync from '../Utils/CatchAsync.js';
import AppError from '../Utils/AppError.js';
import Summary from '../models/summaryModel.js';

export  const Updatesummary = catchAsync(async(req,res,next)=>{
const doctorId = req.user.id;
const parentId = req.params.parentId;
const content = req.body.content;

if (!mongoose.isValidObjectId(parentId)) {
    return next(new AppError('invalid parent id ', 400));
};

const parent = await User.findById(parentId).select('orthophonisteId, psychologueId');

if(!parent){
    return next (new AppError('parent not found',404))
}

const isAuthorized = parent.psychologueId?.equals(req.user.id) || parent.orthophonisteId?.equals(req.user.id);
if (!isAuthorized) {
    return next(new AppError('this doctor does not work with this parent', 403));
}

let summary = await Summary.findOne({parentId})

if (!summary) {
    summary = Summary.create({
    doctoreId:  doctorId,
    parentId: parentId,
    content :content
})
} else if (summary &&isAuthorized) {
    summary.content = content
    await summary.save()
}
res.status(200).json({
     success: true,
     message: "summary provided",
     data :summary.content
});
});

export const getsummary = catchAsync(async(req,res,next)=>{

    const doctorId = req.user.id;
    const parentId = req.params.parentId;

    if (!mongoose.isValidObjectId(parentId)) {
        return next(new AppError('invalid parent id ', 400));
    };

let summary =await  Summary.findOne({ doctoreId: doctorId, parentId: parentId,}).select('content');
if (!summary){
    summary  = await  Summary.create({doctoreId: doctorId, parentId: parentId})
}
res.status(200).json({
    success: true,
    data :summary
});

})

export  const getMedicalProfile = catchAsync(async(req, res,next)=>{
    const parentId = req.params.parentId.toString()
    if (!mongoose.isValidObjectId(parentId)) {
        return next(new AppError('invalid parent id ', 400));
    };
    const parent = await User.findOne({_id : parentId , role : "parent"}).select("name childName email dateOfBirth Age phoneNumber city gender autiliaTestResult")
    if(!parent){
        return next(new AppError("User not found" , 404))
    }
    res.status(200).json({success : true , parent})
})