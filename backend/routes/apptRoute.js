import express from 'express'
import {sendappt,getparentappt,getdoctorappt,deleteAppt } from '../controllers/apptController.js'
import {protect, restrictTo} from '../Utils/Auth.js'
import deleteExpiredAppt from "./../Utils/deleteExpierdappt.js"
const router = express.Router() 
router.use(async (req, res, next) => {
    await deleteExpiredAppt();
    next();
});
router.route('/newappt/:parentid').post(protect , restrictTo("psychologue" , "orthophoniste") ,sendappt);
router.route('/parent/appt').get(protect , restrictTo("parent") ,getparentappt);
router.route('/doctor/appt').get(protect , restrictTo("psychologue" , "orthophoniste") ,getdoctorappt );
router.route('/doctor/deleteAppt/:apptid').delete(protect , restrictTo("psychologue" , "orthophoniste") ,deleteAppt);
export default router