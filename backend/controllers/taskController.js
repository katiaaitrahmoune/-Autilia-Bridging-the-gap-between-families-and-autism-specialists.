import mongoose from 'mongoose';
import Task from './../models/TaskModel.js';
import User from './../models/userModel.js';

export const GetParentTasks = async (req, res) => {
    try {
        const tasks = await Task.find({ parentId: req.user.id })
            .populate('doctoreId', 'name role')
            .select('title description state');

        if (!tasks.length) {
            return res.status(404).json({ message: 'No tasks assigned to this parent' });
        }

        res.status(200).json({
            status: 'success',
            results: tasks.length,
            data: tasks
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


export const GetDoctorTasks = async (req, res) => {
    try {
        const tasks = await Task.find({ doctoreId: req.user.id })
            .populate('parentId', 'name')
            .select('title description state');

        if (!tasks.length) {
            return res.status(404).json({ message: 'No tasks assigned by this doctor' });
        }

        res.status(200).json({
            status: 'success',
            results: tasks.length,
            data: tasks
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


export const deleteTask = async (req, res) => {
        try {
            const { taskid } = req.params;  
    
            if (!mongoose.isValidObjectId(taskid)) {
                return res.status(400).json({ message: 'Invalid task ID' });
            }
        const task = await Task.findByIdAndDelete(taskid);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        res.status(200).json({
            message: 'Task deleted successfully'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


export const TaskStatus = async (req, res) => {
    try {
        const { taskid } = req.params;  

        if (!mongoose.isValidObjectId(taskid)) {
            return res.status(400).json({ message: 'Invalid task ID' });
        }

        const task = await Task.findById(taskid);  
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        task.state = !task.state;
        await task.save();

        res.status(200).json({
            message: `Task marked as ${task.state ? 'completed' : 'not completed'}`,
            data: task
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};



export const sendNewTask = async (req, res) => {
    try {
        const parent = await User.findById(req.params.parentid).select('psychologueId orthophonisteId');
        
        if (!parent) {
            return res.status(404).json({ message: 'Parent not found' });
        }


        const isAuthorized = parent.psychologueId?.equals(req.user.id) || parent.orthophonisteId?.equals(req.user.id);
        if (!isAuthorized) {
            return res.status(403).json({ message: 'Unauthorized to assign tasks to this parent' });
        }  

        let task = await Task.create({
            title: req.body.title,
            description: req.body.description,
            doctoreId: req.user.id,
            parentId: req.params.parentid
        });

        task = await task.populate([
            { path: 'doctoreId', select: 'name' },  
            { path: 'parentId', select: 'name' }   
        ]);

        res.status(201).json({
            status: 'success',
            message: 'Task created successfully',
            data: task
        });
    } catch (error) {
        res.status(500).json({ message: error.message || 'Internal server error' });
    }
};
