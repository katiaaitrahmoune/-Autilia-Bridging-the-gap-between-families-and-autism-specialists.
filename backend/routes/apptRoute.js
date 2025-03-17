import express from 'express'
import {sendappt,getparentappt,getdoctorappt,deleteAppt } from '../controllers/apptController.js'
import {protectDoctor , protectParent, restrictTo} from '../Utils/Auth.js'
import deleteExpiredAppt from "./../Utils/deleteExpierdappt.js"
const router = express.Router() 
router.use(async (req, res, next) => {
    await deleteExpiredAppt();
    next();
});

router.route('/newappt/:parentid').post(protectDoctor , restrictTo("psychologue" , "orthophoniste") ,sendappt);
router.route('/parent/appt').get(protectParent , restrictTo("parent") ,getparentappt);
router.route('/doctor/appt').get(protectDoctor , restrictTo("psychologue" , "orthophoniste") ,getdoctorappt );
router.route('/doctor/deleteAppt/:apptid').delete(protectDoctor , restrictTo("psychologue" , "orthophoniste") ,deleteAppt);
export default router