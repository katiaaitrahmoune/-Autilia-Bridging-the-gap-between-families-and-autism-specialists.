import express from 'express'
import { sendInvitation , acceptInvitation , getInvitations , getDoctors} from '../controllers/invController.js'
import {protect, restrictTo} from '../Utils/Auth.js'
const router = express.Router() 
router.route('/doctors').post(protect , restrictTo("parent") , sendInvitation) 
router.route('/doctors').get(protect ,restrictTo("parent"),  getDoctors) 
router.route('/invitations').get(protect , restrictTo("psychologue" , "orthophoniste"),getInvitations) // for doctors
router.route('/invitations').post(protect , restrictTo("psychologue"),protect,acceptInvitation) // for psychologue
export default router