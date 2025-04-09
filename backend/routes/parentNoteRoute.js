import express from 'express'
import { writeNote , getNotes ,deleteNote, updateNote } from '../controllers/parentNoteController.js'
import {protectParent , restrictTo} from '../Utils/Auth.js'
const router  = express.Router()
router.route('/:parentId/notes').post(protectParent , restrictTo("parent") , writeNote)
router.route('/:parentId/notes').get(protectParent, restrictTo( "parent") ,getNotes)
router.route('/:parentId/notes/:noteId').delete(protectParent , restrictTo( "parent") ,deleteNote)
router.route('/:parentId/notes/:noteId').patch(protectParent , restrictTo( "parent") ,updateNote)

export default router