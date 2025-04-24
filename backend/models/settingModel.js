import mongoose from 'mongoose'
const settingSchema = new mongoose.Schema({
    userId: {
        type : mongoose.Schema.Types.ObjectId , 
        ref : 'User', 
        required : true 
     },
    EditName:{
        type : Boolean,
        default: false
    } ,
    EditChildName:{
        type : Boolean,
        default: false
    } ,
    EditDateOfBirth:{
        type : Boolean,
        default: false
    } ,
    TaskNotification :{
        type : Boolean,
        default: true
    } ,
    invNotification:{
        type : Boolean,
        default: true
    } ,
    newapptNotification:{
        type : Boolean,
        default: true
    } ,
    cancelapptNotification:{
        type : Boolean,
        default: true
    } ,
    otp:{
        type:String
    },
    otpExpires:
        { type: Date },
        phoneVerification: {
            code: String,
        newNumber: { 
            type: Number, 
             max: 999999999 },
            expiresAt: Date
          }
    
})
export const setting = mongoose.model("setting" ,settingSchema )
export default setting
