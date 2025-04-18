import mongoose from 'mongoose';
import Task from './../models/taskModel.js';
import User from './../models/userModel.js';
import catchAsync from './../Utils/CatchAsync.js';
import AppError from './../Utils/AppError.js';
import sendEmail from './../Utils/email.js'
import Setting from '../models/settingModel.js';
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const GetParentTasks = catchAsync(async (req, res, next) => {
    const parent = req.user;
    const parentid = parent._id.toString();

    const psychTasks = await Task.find({ 
        parentId: parentid, 
        doctoreId: parent.psychologueId 
    }).populate("doctoreId", "name");

    const orthTasks = await Task.find({ 
        parentId: parentid, 
        doctoreId: parent.orthophonisteId
    }).populate("doctoreId", "name");

    res.status(200).json({ succes: true, psychTasks, orthTasks });
});

export const GetDoctorTasks = catchAsync(async (req, res, next) => {
    let parentid = req.params.parentid.toString();

    if (!mongoose.isValidObjectId(parentid)) {
        return next(new AppError('Invalid task ID', 400));
    }

    const tasks = await Task.find({ doctoreId: req.user.id, parentId: parentid })
        .select('title description state');

    if (!tasks.length) {
        return next(new AppError('No tasks assigned by this doctor to this parent', 404));
    }

    res.status(200).json({ succes: true, data: tasks });
});

export const deleteTask = catchAsync(async (req, res, next) => {
    const { taskid } = req.params;

    if (!mongoose.isValidObjectId(taskid)) {
        return next(new AppError('Invalid task ID', 400));
    }

    const task = await Task.findByIdAndDelete(taskid);

    if (!task) {
        return next(new AppError('Task not found', 404));
    }

    res.status(200).json({ succes: true, message: 'Task deleted successfully' });
});

export const TaskStatus = catchAsync(async (req, res, next) => {
    const { taskid } = req.params;

    if (!mongoose.isValidObjectId(taskid)) {
        return next(new AppError('Invalid task ID', 400));
    }

    const task = await Task.findById(taskid);
    if (!task) {
        return next(new AppError('Task not found', 404));
    }

    task.state = !task.state;
    await task.save();

    res.status(200).json({
        succes: true,
        message: `Task marked as ${task.state ? 'completed' : 'not completed'}`,
    });
});

export const sendNewTask = catchAsync(async (req, res, next) => {
    const parentid = req.params.parentid;

    if (!mongoose.isValidObjectId(parentid)) {
        return next(new AppError('Invalid parent ID', 400));
    }

    const parent = await User.findById(parentid).select('psychologueId orthophonisteId email');
    
    if (!parent) {
        return next(new AppError('Parent not found', 404));
    }

    const isAuthorized = parent.psychologueId?.equals(req.user.id) || parent.orthophonisteId?.equals(req.user.id);
    if (!isAuthorized) {
        return next(new AppError('Unauthorized to assign tasks to this parent', 403));
    }

    let task = await Task.create({
        title: req.body.title,
        description: req.body.description,
        doctoreId: req.user.id,
        parentId: parentid
    });

    task = await task.populate([
        { path: 'doctoreId', select: 'name' },  
        { path: 'parentId', select: 'name' }   
    ]);
    const setting = await Setting.findOne({userId:parentid});
        if (!setting){setting = await Setting.create({parentid})}
        if (!setting.TaskNotification){
            res.status(200).json({
            succes: true, message: 'Task created successfully ', data: task
          });}
          else{
    const templatePath = path.join(__dirname, "..", "utils", "newTask.html");
    let emailTemplate = fs.readFileSync(templatePath, "utf8");
   
    try {
        await sendEmail(parent.email, "new task added to you", "check your new task", emailTemplate);
        res.status(200).json({
          succes: true, message: 'Task created successfully and an email are sent to the parent', data: task
        });
      } catch (err) {
       
    
        return next(new AppError("There was an error sending the email, please try again later!", 500));
      }

}});
