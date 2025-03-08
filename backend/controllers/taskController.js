import mongoose from 'mongoose';
import Task from './../models/taskModel.js';
import User from './../models/userModel.js';

export const GetParentTasks = async (req, res) => {  
    try {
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

        res.status(200).json(
            { succes: true,
            psychTasks, orthTasks
            });

    } catch (error) {
        console.error("Error fetching tasks:", error.message);
        res.status(500).json({ succes: false, error: error.message });
    }
};





export const GetDoctorTasks = async (req, res) => {
    try {
        let parentid = req.params.parentid
         parentid = parentid.toString(); 

        if (!mongoose.isValidObjectId(parentid)) {
            return res.status(400).json({succes : false ,message: 'Invalid task ID' });
        }

        const tasks = await Task.find({ doctoreId: req.user.id, parentId :parentid })
            .select('title description state');

        if (!tasks.length) {
            return res.status(404).json({succes : false, message: 'No tasks assigned by this doctor to this parent' }); }

        res.status(200).json({
            succes: true,
            data: tasks
        });
    } catch (error) {
        res.status(500).json({succes:false, message: error.message });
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
            succes:true,
            message: 'Task deleted successfully'
        });
    } catch (error) {
        res.status(500).json({ succes:false, message: error.message });
    }
};


export const TaskStatus = async (req, res) => {
    try {
        const { taskid } = req.params;  

        if (!mongoose.isValidObjectId(taskid)) {
            return res.status(400).json({ succes : false ,message: 'Invalid task ID' });
        }

        const task = await Task.findById(taskid);  
        if (!task) {
            return res.status(404).json({ succes : false ,message: 'Task not found' });
        }

        task.state = !task.state;
        await task.save();

        res.status(200).json({
            succes: true,
            message: `Task marked as ${task.state ? 'completed' : 'not completed'}`,
        });

    } catch (error) {
        res.status(500).json({succes:false, message: error.message });
    }
};



export const sendNewTask = async (req, res) => {
    try {
        const parentid = req.params.parentid

        if (!mongoose.isValidObjectId(parentid)) {
            return res.status(400).json({succes : false , message: 'Invalid task ID' });
        }


       const parent = await User.findById(parentid).select('psychologueId orthophonisteId');
        
        if (!parent) {
            return res.status(404).json({succes : false ,  message: 'Parent not found' });
        }


        const isAuthorized = parent.psychologueId?.equals(req.user.id) || parent.orthophonisteId?.equals(req.user.id);
        if (!isAuthorized) {
            return res.status(403).json({succes : false , message: 'Unauthorized to assign tasks to this parent' });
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
            succes: true,
            message: 'Task created successfully',
            data: task
        });
    } catch (error) {
        res.status(500).json({ succes:false ,message: error.message  });
    }
};
