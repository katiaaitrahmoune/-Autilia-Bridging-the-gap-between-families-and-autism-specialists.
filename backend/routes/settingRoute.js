import express from 'express'
import { parentupdateProfile ,emailnotification,doctorupdateProfile} from '../controllers/settingController.js'
import {protectDoctor , protectParent, restrictTo} from '../Utils/Auth.js'
const router = express.Router() 
router.route('/parent/setting/updateProfile').patch(protectParent, restrictTo( "parent"),parentupdateProfile);
router.route('/doctor/setting/updateProfile').patch(protectDoctor, restrictTo( "psychologue" , "orthophoniste"),doctorupdateProfile);
router.route('/parent/setting/notification/email').patch(protectParent, restrictTo( "parent"),emailnotification);
export default router