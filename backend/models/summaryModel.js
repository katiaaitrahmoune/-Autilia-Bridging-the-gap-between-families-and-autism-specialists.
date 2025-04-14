import mongoose from "mongoose"
const summarySchema = new mongoose.Schema({
parentId:{
   type : mongoose.Schema.Types.ObjectId , 
   ref : 'User', 
   required : true 
},
doctoreId: {
    type : mongoose.Schema.Types.ObjectId , 
    ref : 'User', 
    required : true 
 },
 content : {
    type : String ,
    require: true ,
    default : ""
 }
})
const Summary = new mongoose.model("Summary", summarySchema);
export default Summary;