import mongoose from 'mongoose'
const parentNoteSchema = new mongoose.Schema({
    content :{
        type : String ,
       default:"",
    },
    parentId:{
        type : mongoose.Schema.Types.ObjectId,
        required : [true , "note must have an owner id"]

    }
})
export const parentNote = mongoose.model("parentNote" ,parentNoteSchema )
export default parentNote