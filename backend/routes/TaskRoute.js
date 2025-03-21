import express from 'express'
import { sendNewTask,GetParentTasks,GetDoctorTasks,TaskStatus,deleteTask } from '../controllers/taskController.js'
import {protectDoctor , protectParent, restrictTo} from '../Utils/Auth.js'
const router = express.Router() 
router.route('/newtask/:parentid').post(protectDoctor , restrictTo("psychologue" , "orthophoniste") ,sendNewTask);
router.route('/parent/tasks').get(protectParent , restrictTo("parent") ,GetParentTasks);
router.route('/parent/tasks/:taskid').patch(protectParent , restrictTo("parent") ,TaskStatus);
router.route('/doctor/deleteTasks/:taskid').delete(protectDoctor , restrictTo("psychologue" , "orthophoniste") ,deleteTask);
router.route('/doctor/tasks/:parentid').get(protectDoctor , restrictTo("psychologue" , "orthophoniste") ,GetDoctorTasks);
export default router