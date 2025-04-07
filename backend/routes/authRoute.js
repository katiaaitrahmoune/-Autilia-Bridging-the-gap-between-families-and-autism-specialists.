import express from 'express'
import { signup , doctorLogin , parentLogin,forgotPassword,resetPassword  } from '../controllers/authController.js'
const router = express.Router()
router.route('/signup').post(signup)
router.route('/doctorLogin').post(doctorLogin)
router.route('/parentLogin').post(parentLogin)
router.route('/forgotPassword').post(forgotPassword)
router.route('/resetPassword/:token').post(resetPassword)
export default router 