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

export const getDoctors = async (req, res) => {
    try {
        const parent = req.user;
        let psychChat;
        let orthChat;
        
        [psychChat, orthChat] = await Promise.all([
            Chat.findOne({ users: { $all: [parent._id, parent.psychologueId] } }).populate({
                path: "users",
                select: "name profilePicture",
                match: { _id: parent.psychologueId }
            }).lean(),
            Chat.findOne({ users: { $all: [parent._id, parent.orthophonisteId] } }).populate({
                path: "users",
                select: "name profilePicture",
                match: { _id: parent.orthophonisteId }
            }).lean()
        ]);

        // Process psychologist data
        if (psychChat && psychChat.users && psychChat.users.length > 0) {
            const psychUser = psychChat.users.find(user => user._id.toString() !== parent._id.toString());
            psychChat = { 
                _id: psychChat._id, 
                name: psychUser.name, 
                profilePicture: psychUser.profilePicture 
            };
        } else {
            const psychDoc = await User.findById(parent.psychologueId).select("name _id profilePicture").lean();
            psychChat = { 
                _id: psychDoc._id, 
                name: psychDoc.name, 
                profilePicture: psychDoc.profilePicture 
            };
        }
        
        // Process orthophonist data
        if (orthChat && orthChat.users && orthChat.users.length > 0) {
            const orthUser = orthChat.users.find(user => user._id.toString() !== parent._id.toString());
            orthChat = { 
                _id: orthChat._id, 
                name: orthUser.name, 
                profilePicture: orthUser.profilePicture 
            };
        } else {
            const orthDoc = await User.findById(parent.orthophonisteId).select("name _id profilePicture").lean();
            orthChat = { 
                _id: orthDoc._id, 
                name: orthDoc.name, 
                profilePicture: orthDoc.profilePicture 
            };
        }

        res.status(200).json({ success: true, psychChat, orthChat });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ success: false, error: error.message });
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
                users : [  otherUser , userLoggedIn]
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
