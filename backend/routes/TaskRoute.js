import express from 'express'
import { sendNewTask,GetParentTasks,GetDoctorTasks,TaskStatus,deleteTask } from '../controllers/taskController.js'
import {protect, restrictTo} from '../Utils/Auth.js'
const router = express.Router() 
router.route('/newtask/:parentid').post(protect , restrictTo("psychologue" , "orthophoniste") ,sendNewTask);
router.route('/parent/tasks').get(protect , restrictTo("parent") ,GetParentTasks);
router.route('/parent/tasks/:taskid').patch(protect , restrictTo("parent") ,TaskStatus);
router.route('/doctor/deleteTasks/:taskid').delete(protect , restrictTo("psychologue" , "orthophoniste") ,deleteTask);
router.route('/doctor/tasks/:parentid').get(protect , restrictTo("psychologue" , "orthophoniste") ,GetDoctorTasks);
export default router