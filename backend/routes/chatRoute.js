import express from 'express'
import {  getDoctors , getChat , getChatList , getChatDoctor} from '../controllers/chatController.js'
import { protectDoctor , protectParent ,restrictTo } from '../Utils/Auth.js'
import {sendMessage , getMessages } from '../controllers/messageController.js'
const router = express.Router()

router.route('/dashboard').get(protectParent ,restrictTo("parent") , getDoctors)
 router.route('/dashboard/:chatId').get(protectParent ,restrictTo("parent") , getChat)
 router.route('/dashboard/messages/:chatId').post(protectParent , restrictTo("parent") , sendMessage)
 router.route('/dashboard/messages/:chatId').get(protectParent , restrictTo("parent") , getMessages)

 //doctor
 router.route('/doctor').get(protectDoctor ,restrictTo("orthophoniste" , "psychologue") ,  getChatList)
 router.route('/doctor/:chatId').get(protectDoctor  ,restrictTo("orthophoniste" , "psychologue") ,  getChatDoctor) 
 router.route('/doctor/messages/:chatId').get(protectDoctor ,restrictTo("orthophoniste" , "psychologue") ,  getMessages)
 router.route('/doctor/messages/:chatId').post(protectDoctor ,restrictTo("orthophoniste" , "psychologue") ,  sendMessage)


export default router