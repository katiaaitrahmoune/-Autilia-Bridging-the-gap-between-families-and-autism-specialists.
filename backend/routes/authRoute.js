import express from 'express'
import { signup , doctorLogin , parentLogin  } from '../controllers/authController.js'
const router = express.Router()
router.route('/signup').post(signup)
router.route('/doctorLogin').post(doctorLogin)
router.route('/parentLogin').post(parentLogin)
export default router 