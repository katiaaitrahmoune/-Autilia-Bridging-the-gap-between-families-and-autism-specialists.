import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import { connectDB } from './config/db.js'
import authRoute from './routes/authRoute.js'
import invRoute from './routes/invRoute.js'
import taskRoute from './routes/taskRoute.js'
import apptRoute from './routes/apptRoute.js'
import deleteExpiredAppointments from "./utils/deleteExpierdappt.js";
dotenv.config()
const app = express() 
app.use(express.json())
app.use(cookieParser())
app.use(cors({ credentials: true,origin: ["http://127.0.0.1:5175", "http://127.0.0.1:5173"], }));
app.use('/' , authRoute)
app.use('/user' , invRoute )
app.use('/user',taskRoute)
app.use('/user',apptRoute)
deleteExpiredAppointments();
setInterval(deleteExpiredAppointments, 5 * 60 * 1000);

app.listen(process.env.PORT , ()=>{
    connectDB()
}
)

