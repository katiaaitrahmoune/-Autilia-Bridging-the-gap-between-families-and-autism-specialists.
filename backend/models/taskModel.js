import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'a task must have a title']
    },
    description: {
        type: String,
        required: [true, 'a task must have a description'],
        maxlength: [100, "description should be less than 100 characters"], 
    },
    state: { 
        type: Boolean,
        required: [true, 'a task must have a state'],
        default: false
    },
    doctoreId: {
        type : mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true,'task must have a sender ']
    },
    parentId : {
        type : mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true,'task must have a reciver ']
    }
});





export default mongoose.model('task', taskSchema);
