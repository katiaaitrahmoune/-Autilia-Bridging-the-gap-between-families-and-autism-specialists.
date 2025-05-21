import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import {Server} from 'socket.io'
import {createServer} from 'http'
import { connectDB } from './config/db.js'
import authRoute from './routes/authRoute.js'
import invRoute from './routes/invRoute.js'
import taskRoute from './routes/taskRoute.js'
import apptRoute from './routes/apptRoute.js'
import articalRoute from './routes/articalRoute.js'
import chatRoute from './routes/chatRoute.js'
import doctorNote from './routes/doctorNoteRoute.js'
import parentNote from './routes/parentNoteRoute.js'
import errorHandler from './controllers/errorController.js'
import AppError from './Utils/AppError.js'
import summary from './routes/summaryRoute.js'
import setting from './routes/settingRoute.js'
import gemini from './routes/geminiRoute.js'
dotenv.config()
// like console.log (x) and x does not exist
process.on('uncaughtException', err => {
  console.log('UNCAUGHT EXCEPTION!  Shutting down...');
  console.log(err.name, err.message);
  process.exit(1);
});
if (!process.env.NODE_ENV) {
    process.env.NODE_ENV = 'development';
  }
const app = express() 
app.use(express.json())
app.use(cookieParser())

app.use(cors({ credentials: true,origin: ["http://localhsot:5175", "http://localhost:5174" , "http://localhost:5173" ,"http://127.0.0.1:5501" ,"http://127.0.0.1:5500"], }));
const server = createServer(app) //This means both HTTP requests (Express) and WebSocket connections (Socket.IO) run on the same server.
const io = new Server(server , {
  cors : {
      origin: ["http://localhost:5175", "http://localhost:5173", "http://localhost:5174" ,"http://127.0.0.1:5501" ,"http://127.0.0.1:5500" ],
      credentials: true
  }
})
app.use('/' , authRoute)
app.use('/user' , invRoute )
app.use('/user',taskRoute)
app.use('/user',apptRoute)
app.use('/user',articalRoute)
app.use('/user',chatRoute)
app.use('/doctor' , doctorNote)
app.use('/parent' , parentNote)
app.use('/user',summary)
app.use('/user',setting)
app.use('/user',gemini)

app.use('/uploads', express.static('uploads'));
app.all('*', (req, res, next) => {
    next(new AppError(`Cannot find ${req.originalUrl} on this server!`, 404));
  }); 
  app.use(errorHandler);
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on('joinChat', (chatId) => {
        socket.join(chatId);
        console.log(`User joined chat: ${chatId}`);
    });

    socket.on("sendMessage", (message) => {
        const { chatId, content , role , timeString } = message;
        if (!chatId || !content) return;
    
        console.log(`Message received for chat ${chatId}:`, content);
    
        // Emit message correctly
        io.to(chatId).emit("receiveMessage", {content , role , timeString });
    });
    

    socket.on('disconnect', () => {
        console.log('User disconnected');
    });
});

server.listen(process.env.PORT, ()=>{
    connectDB()
})