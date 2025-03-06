import mongoose from 'mongoose'
const invitation_schema = new mongoose.Schema({
    
        parentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true 
        },
        psychologueId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true 
        },
        orthophonisteId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
            },
            
        status: {
            type: Boolean,
            default: false
             
        },
})
export const Invitation = mongoose.model("Invitation" , invitation_schema)
export default Invitation