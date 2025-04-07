import mongoose from 'mongoose'
const doctorNoteSchema = new mongoose.Schema({
    content : {
        type : String ,
        required : [true , "Note must have a content"]
    },
    date : {
        type : Date ,
        default : Date.now
    } , 
    parentId:{
        type : mongoose.Schema.Types.ObjectId,
        required : [true , "you must provide the parent id"]
    },
    doctorId:{
        type : mongoose.Schema.Types.ObjectId,
        required : [true , "you must provide the sender id"]
    }
})
export const doctorNote = mongoose.model("doctorNote" , doctorNoteSchema)
export default doctorNote