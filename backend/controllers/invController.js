import User from "../models/userModel.js";
import Invitation from "../models/invitationModel.js";
import mongoose from "mongoose"
import catchAsync from "../Utils/CatchAsync.js";
import AppError from "../Utils/AppError.js";
export const sendInvitation = async (req, res) => {
  try {
    const parent = req.user;
    if (!parent) {
      return res.status(500).json({ succes: false, message: "invalid user" });
    }

    const { psychologueId} = req.body
    if(!mongoose.isValidObjectId(psychologueId)){
      return res.status(400).json({succes : false , error : "unvalid psychologue "})
    }
    const psychologue = await User.findById(psychologueId)
    if (!psychologue||psychologue.role!="psychologue") {
      return res
        .status(500)
        .json({
          succes: false,
          message: "No doctor found or can't send invitation to this doctor ",
        });
    }
    const orthophonisteId = psychologue.orthophonisteId
    if (!orthophonisteId) {
      return res
        .status(500)
        .json({
          succes: false,
          message: "the psychologue is not linked to any orthophoniste ",
        });
    }
    const existingInvitation = await Invitation.findOne({
      parentId: parent._id,
       psychologueId,
       orthophonisteId,
    });
   

    if (existingInvitation) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Invitation already sent to this doctor",
        });
    }
    const newInvitation = new Invitation({
      parentId: parent._id,
       psychologueId,
       orthophonisteId
    })
   
    await newInvitation.save();


    await newInvitation.populate([
      { path: 'parentId', select: 'name' },
        { path: 'psychologueId', select: 'name' },
        { path: 'orthophonisteId', select: 'name' }
    ])
   
    
    res
      .status(200)
      .json({ succes: true, message: `invitation has been sent to doctors` });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ succes: false, error: error.message });
  }
};
//get invitations should be restricted to doctors
export const getInvitations = async (req, res) => {
  try {
    const doctor = req.user;
    
    let invitations
    if(doctor.role==="orthophoniste"){
        invitations=await Invitation.find({orthophonisteId : doctor._id , status : false} , "parentId").populate({ path: 'parentId', select: 'name' } );
    } else if(doctor.role==="psychologue"){
        invitations=await Invitation.find({psychologueId : doctor._id ,  status : false} ,"parentId").populate({ path: 'parentId', select: 'name' } );
    }
    res.status(200).json({ succes: true,  invitations });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ succes: false, error: error.message });
  }
};
export const acceptInvitation = async (req, res) => {
  try {
    // 1)get invitation by id
    const  invId  = req.params.invitationId;
   
    //2) get doctor
    const doctor = req.user;
    //3) accept : nrodo accepted=true , nzido l id te3 psychologue w orthophoniste lel parent, nsuprimo  les invitations ga3 li rslhom hedek l parent apar li tacciptat ,
    const invitation = await Invitation.findById(invId);
    if (!invitation||invitation.accepted===true) {
      return res
        .status(500)
        .json({ succes: false, message: "this invitation is invalid or already accepted" });
    }
     
   const updatedInv = await Invitation.findByIdAndUpdate(
      invId,
      { status: true },
      { new: true }
    );
    const parentId = updatedInv.parentId.toString();
    await User.findByIdAndUpdate(
      parentId,
      { psychologueId: doctor._id ,
        orthophonisteId:doctor.orthophonisteId
      },
      { new: true }
    );

     await Invitation.deleteMany({ parentId  :  parentId})
     res.status(200).json({succes : true , message:"invitation has been accepted  by our team and the parent is added to our list of patient"})
  } catch (error) {
    console.log(error.message);
    res.status(200).json({ succes: false, error: error.message });
  }
};
export const getDoctors = async (req, res) => {
  try {
    const doctors = await User.find({
      role: { $in: ["psychologue"] },
    }).select("name city price  experience profilePicture orthophonisteId").lean()//.populate("orthophonisteId", "name, dateOfBirth");
    res.status(200).json({ succes: true, doctors  });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ succes: false, error: error.message });
  }
};
export const getDoctorsDetails =async(req,res)=>{
  try{
    const {psychologueId} = req.body
    if(!mongoose.isValidObjectId(psychologueId)){
      return res.status(400).json({succes : false , error : "unvalid id"})
    }
    
    const doctor = await User.findById(psychologueId, "description name orthophonisteId role")
  .lean()
  .populate("orthophonisteId", "name description experience profilePicture");
  if(!doctor||doctor.role!="psychologue"){
    return res.status(400).json({succes : false , error : "no doctors found "})
  }
    res.status(200).json({succes : true , doctor})
  }catch(error){
    console.log(error.message)
    res.status(500).json({succes : false , error : error.message})
  }

}
export const getPatientsList = async(req, res)=>{
    try{
    const patients = await User.find({
        role : "parent" , 
        $or:[
            {psychologueId : req.user.id},
            {orthophonisteId : req.user.id}
        ]
    } ,"name childName" )
    res.status(200).json({succes : true , patients})
    }catch(error){
        console.log(error.message)
        res.status(500).json({succes : false , error : error.message})
    }
}
export const getPatient = async(req , res)=>{
    try{

const patient = await User.findById(req.params.patientId)
if(!patient){return res.status(500).json({succes : false , error : "patient unavaible"})}
if(patient.psychologueId.toString()!==req.user.id&&patient.orthophonisteId.toString()!==req.user.id) {
  return res.status(403).json({succes : false , error : "This doctor does not work with this parent"})
}
return res.status(200).json({succes : true , patient})
    }catch(error){
        console.log(error.message)
        res.status(500).json({succes : false , error : error.message})
    }
}
