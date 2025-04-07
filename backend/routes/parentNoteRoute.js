import express from 'express'
import { writeNote , getNotes ,deleteNote } from '../controllers/parentNoteController.js'
import {protectParent , restrictTo} from '../Utils/Auth.js'
const router  = express.Router()
router.route('/:parentId/notes').post(protectParent , restrictTo("parent") , writeNote)
router.route('/:parentId/notes').get(protectParent, restrictTo( "parent") ,getNotes)
router.route('/:parentId/notes/:noteId').delete(protectParent , restrictTo( "parent") ,deleteNote)
export default router