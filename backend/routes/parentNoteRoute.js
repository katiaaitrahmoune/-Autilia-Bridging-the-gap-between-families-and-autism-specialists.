import express from 'express'
import {  getNote, updateNote } from '../controllers/parentNoteController.js'
import {protectParent , restrictTo} from '../Utils/Auth.js'
const router  = express.Router()

router.route('/:parentId/notes').get(protectParent, restrictTo( "parent") ,getNote)

router.route('/:parentId/notes/').patch(protectParent , restrictTo( "parent") ,updateNote)

export default router