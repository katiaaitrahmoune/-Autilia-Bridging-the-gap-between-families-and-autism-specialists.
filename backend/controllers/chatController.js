import User from "../models/userModel.js"
import Chat from "../models/chatModel.js"
import mongoose from 'mongoose'

export const getChatDoctor = async (req, res) => {
    try {
        const chatId = req.params.chatId;

        if (!mongoose.isValidObjectId(chatId)) {
            return res.status(400).json({ success: false, error: "Invalid chat ID" });
        }

        let chat = await Chat.findById(chatId);
        const doctor = req.user;

        if (!chat) {
            let parent = await User.findOne({_id : chatId , role:"parent"  });
            if (parent) {
                chat = await getChatByUserId(doctor._id, parent._id);
            }
        }

        if (!chat) {
            return res.status(403).json({ success: false, error: "Chat doesn't exist or you don't have permission to see it" });
        }

        return res.status(200).json({ success: true, chat });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({ success: false, error: error.message });
    }
};

export const getDoctors  =async(req , res)=>{
    try{
        const parent = req.user;
        let psychChat;
        let orthChat;
        [psychChat, orthChat] = await Promise.all([
            Chat.findOne({ users: { $all: [parent._id, parent.psychologueId] } }).populate({
                path: "users",
                select: "name",
                match: { _id: parent.psychologueId }
            }).lean(),
            Chat.findOne({ users: { $all: [parent._id, parent.orthophonisteId] } }).populate({
                path: "users",
                select: " name",
                match: { _id: parent.orthophonisteId }
            }).lean()
        ]);

        if (psychChat && psychChat.users) {
            psychChat.users = psychChat.users.filter(user => user._id.toString() !== parent._id.toString());
            psychChat = { _id: psychChat._id, name: psychChat.users[0].name };
        } else {
            psychChat = await User.findById(parent.psychologueId).select("name _id").lean();
        }
        
        if (orthChat && orthChat.users) {
            orthChat.users = orthChat.users.filter(user => user._id.toString() !== parent._id.toString());
            orthChat = { _id: orthChat._id, name: orthChat.users[0].name };
        } else {
            orthChat = await User.findById(parent.orthophonisteId).select("name _id").lean();
        }

        res.status(200).json({success : true , psychChat , orthChat});
    } catch(error){
        console.log(error.message);
        res.status(500).json({success : false , error : error.message});
    }
};

export const getChat = async (req, res) => {
    try {
        const chatId = req.params.chatId;
        
        if (!mongoose.isValidObjectId(chatId)) { 
            return res.status(400).json({ success: false, error: "Invalid chat ID" });
        }

        let chat = await Chat.findById(chatId);

        if (!chat) {
            const parent = req.user;
            let doctor = await User.findById(chatId);
            if (doctor) {
                chat = await getChatByUserId(parent._id, doctor._id);
            }

            if (!chat) {
                return res.status(403).json({ success: false, error: "Chat doesn't exist or you don't have permission to see it" });
            }
        }

        return res.status(200).json({ success: true, chat });
    } catch (error) {
        console.error("Error in getChat:", error.message);
        res.status(500).json({ success: false, error: "Server error" });
    }
};

const getChatByUserId = async(userLoggedIn,otherUser)=>{
    try{
        let chat = await Chat.findOne({users : {$all :[userLoggedIn , otherUser]}});
        if(!chat){
            chat = new Chat({
                users : [userLoggedIn , otherUser]
            });
            await chat.save();
        }
        return chat;
    } catch(error){
        console.log(error);
        throw error;
    }
};

export const getChatList = async (req, res) => {
    try {
        const doctor = req.user;
        const patients = await User.find(
            { role: "parent", $or: [{ psychologueId: doctor._id }, { orthophonisteId: doctor._id }] },
            "name _id"
        ).lean();

        let patientsChat = await Promise.all(
            patients.map(async (parent) => {
                let patientChat = await Chat.findOne({ users: { $all: [doctor._id, parent._id] } });
                return patientChat
                    ? { _id: patientChat._id, name: parent.name }
                    : { _id: parent._id, name: parent.name };
            })
        );

        res.status(200).json({ success: true, patientsChat });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ success: false, error: error.message });
    }
};
