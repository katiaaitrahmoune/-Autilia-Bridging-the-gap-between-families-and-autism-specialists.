import express from 'express'
import { parentupdateProfile ,emailnotification,doctorupdateProfile,updatePassword,sendVerifieEmail,updateEmail,verifyPhoneCodeAndUpdate,sendPhoneVerificationCode, updateProfilePicture , changeTeam , deleteAccount,getinfo,userinfo,notificationState,doctorinfo , upload} from '../controllers/settingController.js'
import {protectDoctor , protectParent, restrictTo} from '../Utils/Auth.js'
const router = express.Router() 
router.route('/parent/setting/updateProfile').patch(protectParent, restrictTo( "parent"),parentupdateProfile);
router.route('/doctor/setting/updateProfile').patch(protectDoctor, restrictTo( "psychologue" , "orthophoniste"),doctorupdateProfile);
router.route('/parent/setting/notification/email').patch(protectParent, restrictTo( "parent"),emailnotification);
router.route('/doctor/setting/updatePassword').patch(protectDoctor, restrictTo( "psychologue" , "orthophoniste"),updatePassword);
router.route('/parent/setting/updatePassword').patch(protectParent, restrictTo( "parent"),updatePassword);
router.route('/parent/setting/Verification/sendEmail').patch(protectParent, restrictTo( "parent"),sendVerifieEmail);
router.route('/doctor/setting/Verification/sendEmail').patch(protectDoctor, restrictTo("psychologue" , "orthophoniste"),sendVerifieEmail);
router.route('/parent/setting/updateEmail').patch(protectParent, restrictTo( "parent"),updateEmail);
router.route('/doctor/setting/updateEmail').patch(protectDoctor, restrictTo("psychologue" , "orthophoniste"),updateEmail);
router.route('/doctor/settings/profilePicture').patch(protectDoctor, restrictTo("psychologue" , "orthophoniste"),upload.single('profilePicture'), updateProfilePicture)
router.route('/parent/settings/team').patch(protectParent, restrictTo("parent"), changeTeam)
router.route('/parent/settings/deleteAccount').delete(protectParent, restrictTo("parent"), deleteAccount)
router.route('/parent/setting/doctorInfo').get(protectParent, restrictTo("parent"), getinfo)
router.route('/parent/setting/userInfo').get(protectParent, restrictTo("parent"), userinfo)
router.route('/parent/setting/notificationState').get(protectParent, restrictTo("parent"), notificationState)
router.route('/parent/setting/sendPhoneCode').post(protectParent, restrictTo("parent"), sendPhoneVerificationCode);
router.route('/parent/setting/verifyPhoneCode').post(protectParent, restrictTo("parent"), verifyPhoneCodeAndUpdate);
router.route('/doctor/setting/sendPhoneCode').post(protectDoctor, restrictTo("psychologue" , "orthophoniste"), sendPhoneVerificationCode);
router.route('/doctor/setting/verifyPhoneCode').post(protectDoctor, restrictTo("psychologue" , "orthophoniste"), verifyPhoneCodeAndUpdate);
router.route('/doctor/setting/doctorinfo').get(protectDoctor, restrictTo("psychologue" , "orthophoniste"),doctorinfo )
export default router