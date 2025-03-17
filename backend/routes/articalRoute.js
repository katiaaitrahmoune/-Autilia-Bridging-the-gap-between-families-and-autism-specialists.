import express from 'express'
import {uploadArticle,getAllArticls ,getArticl} from '../controllers/articalesController.js'
import {protectDoctor , protectParent, restrictTo} from '../Utils/Auth.js'
const router = express.Router() 
router.route('/newArtical').post(protectDoctor , restrictTo("psychologue" , "orthophoniste") ,uploadArticle);
router.route('/articals').get(protectDoctor,protectParent , restrictTo("parent","psychologue" , "orthophoniste") ,getAllArticls);
router.route('/viewArticle/:articalid').get(protectDoctor ,protectParent , restrictTo("parent","psychologue" , "orthophoniste") ,getArticl);
export default router