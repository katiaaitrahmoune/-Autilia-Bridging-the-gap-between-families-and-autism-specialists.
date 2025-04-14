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
    EditAutiliaTestResult:{
        type : Boolean,
        default: false
    } ,
    TaskNotification :{
        type : Boolean,
        default: false
    } ,
    invNotification:{
        type : Boolean,
        default: false
    } ,
    newapptNotification:{
        type : Boolean,
        default: false
    } ,
    cancelapptNotification:{
        type : Boolean,
        default: false
    } 
})
export const setting = mongoose.model("setting" ,settingSchema )
export default setting
