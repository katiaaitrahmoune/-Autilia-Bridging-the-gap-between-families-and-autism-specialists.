import Message from '../models/messageModel.js'
import Chat from '../models/chatModel.js'
import mongoose from 'mongoose'

export const sendMessage = async (req, res) => {
    try {
        const { content } = req.body;
        const senderId = req.user._id;
        const chatId = req.params.chatId;

        // Find chat
        const chat = await Chat.findById(chatId);
        if (!chat) {
            return res.status(400).json({ success: false, message: "Invalid chat" });
        }

        // Create and save new message
        const newMessage = await Message.create({
            content,
            sender: senderId,
            chat: chatId
        });

        return res.status(200).json({ success: true, message: newMessage  });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ success: false, error: error.message });
    }
};

export const getMessages = async(req , res)=>{
    try{
        const receiverId = req.user._id.toString()
       
        const chatId = req.params.chatId
      
        if (!mongoose.Types.ObjectId.isValid(chatId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid chat ID format"
            });
        }
        const chat = await Chat.findOne({_id: chatId})
       
        if(!chat){
            return res.status(400).json({
                success : false ,
                message:  "invalid chat"
            })
        }
        const [myMessages , otherMessages] = await Promise.all([
            Message.find({chat : chatId , sender : receiverId} , "content sender createdAt"),
            Message.find({chat  : chatId , sender : {$ne : receiverId}} , "content sender createdAt")
          
        ])
       
    res.status(200).json({success : true , myMessages , otherMessages})
    }catch(error){
        console.log(error.message)
        res.status(500).json({success : false , error : error.message})
    }
}
