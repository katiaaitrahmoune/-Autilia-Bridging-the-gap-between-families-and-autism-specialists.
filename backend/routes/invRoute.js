import express from 'express'
import { sendInvitation , acceptInvitation , getInvitations , getDoctors ,getDoctorsDetails, getPatientsList , getPatient} from '../controllers/invController.js'
import {protectDoctor , protectParent, restrictTo} from '../Utils/Auth.js'
const router = express.Router() 
router.route('/doctors').post(protectParent , restrictTo("parent") , sendInvitation) // work
router.route('/doctors').get(protectParent ,restrictTo("parent"),  getDoctors) // work
router.route('/doctors/details/:psychologueId').get(protectParent ,restrictTo("parent"),  getDoctorsDetails) // work
router.route('/invitations').get(protectDoctor , restrictTo("psychologue" , "orthophoniste"),getInvitations) // work
router.route('/patientsList').get(protectDoctor , restrictTo("psychologue" , "orthophoniste"),getPatientsList) 
router.route('/patientLists/:patientId').get(protectDoctor , restrictTo("psychologue" , "orthophoniste"),getPatient) 
router.route('/invitations/:invitationId').post(protectDoctor , restrictTo("psychologue"),acceptInvitation) // for psychologue
export default router