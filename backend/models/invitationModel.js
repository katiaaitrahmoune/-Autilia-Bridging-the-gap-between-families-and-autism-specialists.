import mongoose from 'mongoose'
const invitation_schema = new mongoose.Schema({
    
        parentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true,'invitation must have a parentId']
        },
        psychologueId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true,'invitation must have a psychologueId']
        },
        orthophonisteId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true,'invitation must have a orthophonisteId']
            },
            
        status: {
            type: Boolean,
            default: false
             
        },
})
export const Invitation = mongoose.model("Invitation" , invitation_schema)
export default Invitation