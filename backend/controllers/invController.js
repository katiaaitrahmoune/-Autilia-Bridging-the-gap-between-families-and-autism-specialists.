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
        .json({ succes: false, message: "token invsalid or smthng like that" });
    }
    const invitations = await Invitation.find({ receiver: doctor._id })
      .populate("sender", "name")
      .populate("receiver", "name");
    res.status(200).json({ succes: true, invitation: invitations });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ succes: false, error: error.message });
  }
};
export const acceptInvitation = async (req, res) => {
  try {
    // get invitation by id
    const { invId } = req.body;
    if (!invId) {
      return res
        .status(500)
        .json({ succes: false, message: "this invitation is invalid" });
    }
    // decide if the role of doctor is psycho or ortho from cookies
    const doctor = req.user;

    // get the user who sent invitation
    const invitation = await Invitation.findById(invId);
    const senderId = invitation.sender.toString(); // ki njbdo id mel modele complet yjbd comme object tsema khsna n7wloh l stribgt

    //change the state of acceptance depending on the role of doctor
    let updatedPatient;
    let updatedInv;
    if (doctor.role == "psychologue") {
      updatedPatient = await User.findByIdAndUpdate(
        senderId,
        { etatPsychologue: doctor._id },
        { new: true }
      );
      updatedInv = await Invitation.findByIdAndUpdate(
        invId,
        { acceptedByDoctor: true },
        { new: true }
      );
    } else if (doctor.role == "orthophoniste") {
      updatedPatient = await User.findByIdAndUpdate(
        senderId,
        { etatOrthophoniste: doctor._id },
        { new: true }
      );
      updatedInv = await Invitation.findByIdAndUpdate(
        invId,
        { acceptedByDoctor: true },
        { new: true }
      );
    }

    if (!updatedPatient) {
      return res.status(500).json({ succes: false, message: "invalid user " });
    }
    // after accepting inv we should delete it
    await Invitation.findByIdAndDelete(invId);
    res
      .status(200)
      .json({
        succes: true,
        message: `invitation has been accepted by ${doctor.role}`,
      });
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
