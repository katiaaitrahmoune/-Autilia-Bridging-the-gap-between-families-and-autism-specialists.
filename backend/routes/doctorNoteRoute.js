import express from 'express'
import { writeNote , getNotes ,deleteNote } from '../controllers/doctorNoteController.js'
import {protectDoctor , restrictTo} from '../Utils/Auth.js'
const router  = express.Router()
router.route('/:parentId/notes').post(protectDoctor , restrictTo("psychologue" , "orthophoniste") , writeNote)
router.route('/:parentId/notes').get(protectDoctor , restrictTo("psychologue" , "orthophoniste") ,getNotes)
router.route('/:parentId/notes/:noteId').delete(protectDoctor , restrictTo("psychologue" , "orthophoniste") ,deleteNote)
export default router