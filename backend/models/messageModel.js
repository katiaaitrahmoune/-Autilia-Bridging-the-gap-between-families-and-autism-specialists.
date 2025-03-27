import mongoose from 'mongoose'
const message_schema = new mongoose.Schema({
    sender : {type : mongoose.Schema.Types.ObjectId , ref : 'User', required : true},
    content : {type : String , required : [true , "content cannot be empty"]},
    chat : {type : mongoose.Schema.Types.ObjectId , ref : 'chat' , required : true},
    sentTime : {type : Date , default : Date.now()}
},{timestamps : true})
export const Message = mongoose.model("Message" , message_schema)
export default Message