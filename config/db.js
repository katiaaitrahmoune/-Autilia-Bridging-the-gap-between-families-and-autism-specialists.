import mongoose from 'mongoose'
import dotenv from'dotenv'
dotenv.config() 
export const connectDB = async()=>{
    try { 
        const connected = await mongoose.connect(process.env.MONGO_URI)
        console.log(`connected to the db http://localhost${process.env.port}`)
    } catch(error){
        console.log(`fail to connected to DB and this is the error : ${error.message}`)
        
    }
}
