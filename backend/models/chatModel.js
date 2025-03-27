import mongoose from 'mongoose'
const chat_schema = new mongoose.Schema({
    users : [{type : mongoose.Schema.Types.ObjectId , ref : 'User'}]
})
export const Chat = mongoose.model("Chat" , chat_schema)
export default Chat 






