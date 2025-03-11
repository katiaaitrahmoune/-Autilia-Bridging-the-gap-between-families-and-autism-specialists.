import Appt from './../models/apptModel.js';
import User from './../models/userModel.js';
import mongoose from 'mongoose';
import catchAsync from './../Utils/CatchAsync.js';
import AppError from './../Utils/AppError.js';

export const sendappt = catchAsync(async (req, res, next) => {
    const { date, startsAt, endsAt } = req.body;
    const parentid = req.params.parentid;

    if (!mongoose.isValidObjectId(parentid)) {
        return next(new AppError('Invalid parent ID', 400));
    }

    const parent = await User.findById(parentid).select("psychologueId orthophonisteId");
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

    res.status(201).json({
        success: true,
        message: 'Appointment sent successfully',
        data: appt,
    });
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
    const deletedTask = await Appt.findOneAndDelete({ _id: apptid, doctorId: doctoreid });

    if (!deletedTask) {
        return next(new AppError('Appointment not found', 404));
    }

    res.status(200).json({
        success: true,
        message: 'Appointment deleted successfully'
    });
});
