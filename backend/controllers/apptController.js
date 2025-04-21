import Appt from './../models/apptModel.js';
import User from './../models/userModel.js';
import mongoose from 'mongoose';
import catchAsync from './../Utils/CatchAsync.js';
import AppError from './../Utils/AppError.js';
import sendEmail from './../Utils/email.js';
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import Setting from './../models/settingModel.js'
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const sendappt = catchAsync(async (req, res, next) => {
    const { date, startsAt, endsAt } = req.body;
    const parentid = req.params.parentid;

    if (!mongoose.isValidObjectId(parentid)) {
        return next(new AppError('Invalid parent ID', 400));
    }

    const parent = await User.findById(parentid).select("psychologueId orthophonisteId email");
    if (!parent) {
        return next(new AppError('Parent not found', 404));
    }

    const isAuthorized =
        (parent.psychologueId && parent.psychologueId.equals(req.user.id)) ||
        (parent.orthophonisteId && parent.orthophonisteId.equals(req.user.id));

    if (!isAuthorized) {
        return next(new AppError('Unauthorized to assign appointment to this parent', 403));
    }

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return next(new AppError('Invalid date format (YYYY-MM-DD)', 400));
    }

    if (!startsAt || !/^([01]?\d|2[0-4]):([0-5]?\d)$/.test(startsAt)) {
        return next(new AppError('Invalid time format or value (HH:MM)', 400));
    }

    if (!endsAt || !/^([01]?\d|2[0-4]):([0-5]?\d)$/.test(endsAt)) {
        return next(new AppError('Invalid time format or value (HH:MM)', 400));
    }

    if (endsAt < startsAt) {
        return next(new AppError('Invalid time value: start time should be before end time', 400));
    }

    const formattedDate = new Date(date);
    if (isNaN(formattedDate.getTime())) {
        return next(new AppError('Invalid date value', 400));
    }

    const existappt = await Appt.findOne({
        parentId: parentid,
        date: formattedDate,
        startsAt,
        endsAt
    });

    if (existappt) {
        return next(new AppError('Appointment already sent to this parent', 409));
    }

    const appt = await Appt.create({
        doctorId: req.user.id,
        parentId: parentid,
        date: formattedDate,
        startsAt,
        endsAt,
    });
    const templatePath = path.join(__dirname, "..", "utils", "newAppt.html");
     let emailTemplate = fs.readFileSync(templatePath, "utf8");
    const setting = await Setting.findOne({userId:parentid});
     if (!setting){setting = await Setting.create({parentid})}
     if (!setting.newapptNotification) { res.status(200).json({
        success: true,
        message: 'Appointment sent successfully , your email notification is off',
        data: appt
    });}else {
    try {
        await sendEmail(parent.email, "new Appointment added", "check your new  Appointment", emailTemplate);
        res.status(200).json({
            success: true,
            message: 'Appointment sent successfully and an email are sent to the parent ',
            data: appt
        });
      } catch (err) {
        return next(new AppError("There was an error sending the email, please try again later!", 500));
      }}
  
});

export const getparentappt = catchAsync(async (req, res, next) => {
    const parent = req.user;
    const parentid = req.user.id.toString();

    const psycoAppt = await Appt.find({ parentId: parentid, doctorId: parent.psychologueId })
        .populate("doctorId", "name");

    const orthoAppt = await Appt.find({ parentId: parentid, doctorId: parent.orthophonisteId })
        .populate("doctorId", "name");

    res.status(200).json({
        success: true,
        psycoAppt, orthoAppt
    });
});

export const getdoctorappt = catchAsync(async (req, res, next) => {
    const doctoreid = req.user.id.toString();
    const appt = await Appt.find({ doctorId: doctoreid })
        .populate("parentId", "name city childName dateOfBirth");

    res.status(200).json({
        success: true,
        appt
    });
});

export const deleteAppt = catchAsync(async (req, res, next) => {
    const { apptid } = req.params;

    if (!mongoose.isValidObjectId(apptid)) {
        return next(new AppError('Invalid appointment ID', 400));
    }

    const doctoreid = req.user.id.toString();
    const deletedTask = await Appt.findOneAndDelete({ _id: apptid, doctorId: doctoreid }).select('parentId');

    if (!deletedTask) {
        return next(new AppError('Appointment not found', 404));
    }
    const parent = await User.findById(deletedTask.parentId).select("email");
    if (!parent) {
        return next(new AppError('Parent not found', 404));
    }
    const setting = await Setting.findOne({ userId: parent.id  });
    if (!setting){setting = await Setting.create({ userId: parent.id  })}
    if (!setting.cancelapptNotification){
        res.status(200).json({
        success: true,
       message: 'Appointment deleted successfully'});}
       else{
    const templatePath = path.join(__dirname, "..", "utils", "cancelAppt.html");
     let emailTemplate = fs.readFileSync(templatePath, "utf8");
    try {
        await sendEmail(parent.email, "your Appointment are canceled", "your Appointment are canceled", emailTemplate);
        res.status(200).json({
          success: true,
        message: 'Appointment deleted successfully, and an email are sent to the parent'
        });
      } catch (err) {   
        return next(new AppError("There was an error sending the email, please try again later!", 500));
      }
    }});
