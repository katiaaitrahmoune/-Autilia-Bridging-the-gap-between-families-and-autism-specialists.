import express from 'express'
import {sendappt,getparentappt,getdoctorappt,deleteAppt } from '../controllers/apptController.js'
import {protect, restrictTo} from '../Utils/Auth.js'
const router = express.Router() 

router.route('/newappt/:parentid').post(protect , restrictTo("psychologue" , "orthophoniste") ,sendappt);
router.route('/parent/appt').get(protect , restrictTo("parent") ,getparentappt);
router.route('/doctor/appt/:parentid').get(protect , restrictTo("psychologue" , "orthophoniste") ,getdoctorappt );
router.route('/doctor/deleteAppt/:apptid').delete(protect , restrictTo("psychologue" , "orthophoniste") ,deleteAppt);
export default router