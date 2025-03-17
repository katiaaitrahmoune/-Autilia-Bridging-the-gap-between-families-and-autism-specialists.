import express from 'express'
import {uploadArticle,getAllArticls ,getArticl} from '../controllers/articalesController.js'
import {protect, restrictTo} from '../Utils/Auth.js'
const router = express.Router() 

router.route('/newArtical').post(protect , restrictTo("psychologue" , "orthophoniste") ,uploadArticle);
router.route('/articals').get(protect , restrictTo("parent","psychologue" , "orthophoniste") ,getAllArticls);
router.route('/readingArtical/:articalid').get(protect , restrictTo("parent","psychologue" , "orthophoniste") ,getArticl);
export default router