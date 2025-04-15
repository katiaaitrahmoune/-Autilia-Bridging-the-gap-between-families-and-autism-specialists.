import express from 'express'
import { parentupdateProfile ,emailnotification,doctorupdateProfile,updatePassword,sendVerifieEmail,updateEmail } from '../controllers/settingController.js'
import {protectDoctor , protectParent, restrictTo} from '../Utils/Auth.js'
const router = express.Router() 
router.route('/parent/setting/updateProfile').patch(protectParent, restrictTo( "parent"),parentupdateProfile);
router.route('/doctor/setting/updateProfile').patch(protectDoctor, restrictTo( "psychologue" , "orthophoniste"),doctorupdateProfile);
router.route('/parent/setting/notification/email').patch(protectParent, restrictTo( "parent"),emailnotification);
router.route('/doctor/setting/updatePassword').patch(protectDoctor, restrictTo( "psychologue" , "orthophoniste"),updatePassword);
router.route('/parent/setting/updatePassword').patch(protectParent, restrictTo( "parent"),updatePassword);
router.route('/parent/setting/Verification/sendEmail').patch(protectParent, restrictTo( "parent"),sendVerifieEmail);
router.route('/parent/setting/updateEmail').patch(protectParent, restrictTo( "parent"),updateEmail);
export default router