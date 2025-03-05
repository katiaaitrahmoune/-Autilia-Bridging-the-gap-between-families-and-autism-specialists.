import mongoose from 'mongoose'
const invitation_schema = new mongoose.Schema({
    sender: {type : mongoose.Schema.Types.ObjectId , ref : 'User' , required : true},
    receiver : {type : mongoose.Schema.Types.ObjectId , ref : 'User' , required : true},
    accepted : {type : Boolean , default : false},// bach doctor ki ydir get inv , f request list ybenolh ghi li 3ndhom receiver id te3 doctor hada a accepted === false , w fl patient list ykon 3ndh receiver 3ndh id t3h w accepted true 
})
export const Invitation = mongoose.model("Invitation" , invitation_schema)
export default Invitation