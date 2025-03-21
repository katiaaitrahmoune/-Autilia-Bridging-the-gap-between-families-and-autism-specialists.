import express from 'express'
import {uploadArticle,getAllArticls ,getArticl,parentfilter,doctorefilter } from '../controllers/articalesController.js'
import {protectDoctor , protectParent, restrictTo} from '../Utils/Auth.js'
const router = express.Router() 
router.route('/newArtical').post(protectDoctor , restrictTo("psychologue" , "orthophoniste") ,uploadArticle);
router.route('/doctor/articals').get(protectDoctor , restrictTo("psychologue" , "orthophoniste") ,getAllArticls);
router.route('/doctor/viewArticle/:articalid').get(protectDoctor , restrictTo("psychologue" , "orthophoniste") ,getArticl);
router.route('/parent/articals').get(protectParent , restrictTo("parent") ,getAllArticls);
router.route('/parent/viewArticle/:articalid').get(protectParent , restrictTo("parent") ,getArticl);
router.route('/parent/articals/:filterType').get(protectParent , restrictTo("parent") ,parentfilter);
router.route('/doctor/articals/:filterType').get(protectDoctor , restrictTo("psychologue" , "orthophoniste") ,doctorefilter);
export default router