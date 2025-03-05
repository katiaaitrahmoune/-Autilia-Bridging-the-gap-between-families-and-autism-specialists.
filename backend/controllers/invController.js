import User from "../models/userModel.js";
import Invitation from "../models/invitationModel.js";
import catchAsync from "../Utils/CatchAsync.js";
import AppError from "../Utils/AppError.js";
export const sendInvitation = async (req, res) => {
  try {
    const parent = req.user;
    if (!parent) {
      return res.status(500).json({ succes: false, message: "invalid user" });
    }

    const { psychologueId, orthophonisteId } = req.body;
    if (!psychologueId) {
      return res
        .status(500)
        .json({
          succes: false,
          message: "No doctor found or can't send invitation to this doctor ",
        });
    }
    if (!orthophonisteId) {
      return res
        .status(500)
        .json({
          succes: false,
          message: "the psychologue is not linked to any orthophoniste ",
        });
    }
    const existingInvitationToPsychologue = await Invitation.findOne({
      sender: parent._id,
      receiver: psychologueId,
    });
    const existingInvitationToOrthophoniste = await Invitation.findOne({
        sender: parent._id,
        receiver: orthophonisteId,
      });

    if (existingInvitationToPsychologue||existingInvitationToOrthophoniste) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Invitation already sent to this doctor",
        });
    }
    const invitationToPsychologue = new Invitation({
      sender: parent._id,
      receiver: psychologueId,
    })
    const invitationToOrthophoniste = new Invitation({
      sender: parent._id,
      receiver: orthophonisteId,
    })
    await invitationToPsychologue.save();
    await invitationToOrthophoniste.save();

    await invitationToPsychologue.populate('receiver' , 'name');
    await invitationToOrthophoniste.populate('receiver' , 'name');
    res
      .status(200)
      .json({ succes: true, message: `invitation has been sent to doctors`, invitationToPsychologue , invitationToOrthophoniste });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ succes: false, error: error.message });
  }
};
//get invitations should be restricted to doctors
export const getInvitations = async (req, res) => {
  try {
    const doctor = req.user;
    if (!doctor) {
      return res
        .status(500)
        .json({ succes: false, message: "you are not logged in ! please login " });
    }
    const invitations = await Invitation.find({ receiver: doctor._id })
      .populate("sender", "name")
      .populate("receiver", "name");
    res.status(200).json({ succes: true,  invitations });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ succes: false, error: error.message });
  }
};
export const acceptInvitation = async (req, res) => {
  try {
    // 1)get invitation by id
    const { invId } = req.body;
   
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
      { accepted: true },
      { new: true }
    );
    const senderId = updatedInv.sender.toString();
    await User.findByIdAndUpdate(
      senderId,
      { psychologueId: doctor._id ,
        orthophonisteId:doctor.orthophonisteId
      },
      { new: true }
    );
   
     await Invitation.deleteMany({accepted : false , sender : senderId})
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
    }).populate("orthophonisteId", "name, dateOfBirth");
    res.status(200).json({ succes: true, doctors: doctors });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ succes: false, error: error.message });
  }
};
