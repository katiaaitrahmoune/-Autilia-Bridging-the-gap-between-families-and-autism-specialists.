import express from 'express'
import { sendInvitation , acceptInvitation , getInvitations , getDoctors ,getDoctorsDetails, getPatientsList , getPatient} from '../controllers/invController.js'
import {protect, restrictTo} from '../Utils/Auth.js'
const router = express.Router() 
router.route('/doctors').post(protect , restrictTo("parent") , sendInvitation) //work
router.route('/doctors').get(protect ,restrictTo("parent"),  getDoctors) // work
router.route('/doctors/details').get(protect ,restrictTo("parent"),  getDoctorsDetails) // work
router.route('/invitations').get(protect , restrictTo("psychologue" , "orthophoniste"),getInvitations) // work
router.route('/patientsList').get(protect , restrictTo("psychologue" , "orthophoniste"),getPatientsList) //work
router.route('/patientLists/:patientId').get(protect , restrictTo("psychologue" , "orthophoniste"),getPatient) //work
router.route('/invitations/:invitationId').post(protect , restrictTo("psychologue"),protect,acceptInvitation) // for psychologue
export default router