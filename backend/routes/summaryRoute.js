import express from 'express'
import {Updatesummary,getsummary} from '../controllers/summaryController.js'
import {protectDoctor , protectParent, restrictTo} from '../Utils/Auth.js'
const router = express.Router() 
router.route('/summary/:parentId').post(protectDoctor , restrictTo("psychologue" , "orthophoniste") ,Updatesummary);
router.route('/getsummary/:parentId').get(protectDoctor , restrictTo("psychologue" , "orthophoniste") ,getsummary);
export default router