import User from "../models/userModel.js";
import Invitation from "../models/invitationModel.js";
import mongoose from "mongoose";
import catchAsync from "../Utils/CatchAsync.js";
import AppError from "../Utils/AppError.js";
import sendEmail from './../Utils/email.js';
import Setting from "../models/settingModel.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const sendInvitation = catchAsync(async (req, res, next) => {
    const parent = req.user;
    if (!parent) return next(new AppError("Invalid user", 401));

    const { psychologueId } = req.body;
    if (!mongoose.isValidObjectId(psychologueId)) {
        return next(new AppError("Invalid psychologist ID", 400));
    }

    const psychologue = await User.findById(psychologueId);
    if (!psychologue || psychologue.role !== "psychologue") {
        return next(new AppError("No doctor found or unauthorized", 403));
    }

    const orthophonisteId = psychologue.orthophonisteId;
    if (!orthophonisteId) {
        return next(new AppError("Psychologist is not linked to any speech therapist", 400));
    }

    const existingInvitation = await Invitation.findOne({
        parentId: parent._id,
        psychologueId,
        orthophonisteId,
    });
    if (existingInvitation) {
        return next(new AppError("Invitation already sent", 400));
    }

    const newInvitation = await Invitation.create({ parentId: parent._id, psychologueId, orthophonisteId });
    await newInvitation.populate([
        { path: "parentId", select: "name" },
        { path: "psychologueId", select: "name" },
        { path: "orthophonisteId", select: "name" },
    ]);

    res.status(201).json({ success: true, message: "Invitation sent successfully" });
});

export const getInvitations = catchAsync(async (req, res, next) => {
    const doctor = req.user;
    let filter = {};
    if (doctor.role === "orthophoniste") filter = { orthophonisteId: doctor._id, status: false };
    else if (doctor.role === "psychologue") filter = { psychologueId: doctor._id, status: false };
    else return next(new AppError("Unauthorized access", 403));

    const invitations = await Invitation.find(filter, "parentId").populate("parentId", "name");
    res.status(200).json({ success: true, invitations });
});

export const acceptInvitation = catchAsync(async (req, res, next) => {
    const invitation = await Invitation.findById(req.params.invitationId);
    if (!invitation || invitation.accepted) {
        return next(new AppError("Invalid or already accepted invitation", 400));
    }

    await Invitation.findByIdAndUpdate(invitation._id, { status: true }, { new: true });
    await User.findByIdAndUpdate(invitation.parentId, {
        psychologueId: req.user._id,
        orthophonisteId: req.user.orthophonisteId,
    });
    await Invitation.deleteMany({ parentId: invitation.parentId });
    const templatePath = path.join(__dirname, "..", "utils", "invEmail.html");
    let emailTemplate = fs.readFileSync(templatePath, "utf8");
    const parent = await User.findById(invitation.parentId).select("email");
    if (!parent) {
        return next(new AppError('Parent not found', 404));
    }
    const setting = await Setting.findOne({userId:parentid});
            if (!setting){setting = await Setting.create({parentid})}
            if (!setting.invNotification){ res.status(200).json({
                success: true, message: "Invitation accepted "
             });}else{
   try {
    await sendEmail(parent.email, "Invitation accepted! ", "", emailTemplate);
       res.status(200).json({
          success: true, message: "Invitation accepted and an email are sent to the parent"
       });
     } catch (err) {
       return next(new AppError("There was an error sending the email, please try again later!", 500));
     }
}});

export const getDoctors = catchAsync(async (req, res) => {
    const doctors = await User.find({ role: "psychologue" })
    .select("name city address price email experience phoneNumber profilePicture orthophonisteId").lean();
    res.status(200).json({ success: true, doctors });
});

export const getDoctorsDetails = catchAsync(async (req, res, next) => {
    const  psychologueId  = req.params.psychologueId;
    if (!mongoose.isValidObjectId(psychologueId)) {
        return next(new AppError("Invalid psychologist ID", 400));
    }
    const doctor = await User.findById(psychologueId, " name orthophonisteId description profilePicture experience role ")
        .populate("orthophonisteId", "name  experience description profilePicture")
        .lean();
    if (!doctor || doctor.role !== "psychologue") {
        return next(new AppError("Doctor not found", 404));
    }
    res.status(200).json({ success: true, doctor });
});

export const getPatientsList = catchAsync(async (req, res) => {
    const patients = await User.find({
        role: "parent",
        $or: [{ psychologueId: req.user.id }, { orthophonisteId: req.user.id }],
    }).select("name childName");
    res.status(200).json({ success: true, patients });
});

export const getPatient = catchAsync(async (req, res, next) => {
    const patient = await User.findById(req.params.patientId);
    if (!patient) return next(new AppError("Patient unavailable", 404));
    if (!patient.psychologueId.equals(req.user.id) && !patient.orthophonisteId.equals(req.user.id)) {
        return next(new AppError("Unauthorized access to patient", 403));
    }
    res.status(200).json({ success: true, patient });
});
