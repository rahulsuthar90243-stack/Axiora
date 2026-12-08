import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import cookie from "cookie";
import {message} from "../models/message.model.js";
import authMiddleware from "../authenticatio.Middleware/auth.middle.js"

let io; //Keep this outside so that other files can also use it.

export const initSocket = (httpServer) => {
  // ---------- PART 1: Socket server----------
  io = new Server(httpServer, {
    cors: {
      origin: ["http://localhost:5173"],
      credentials: true,
    },
  });

//   ---------- PART 2: Login check (middleware) ----------
  io.use((socket, next) => {
    try {

        authMiddleware(); // <-- middleware use
         socket.user = req.user; // <-- middleware se user ko socket me daal do
        } catch (err) {
      next(new Error("Token galat hai"));
    }
  });

 // <-- middleware use

  // ---------- PART 3: When a user connects ----------
  io.on("connection", (socket) => {
    const myId = socket.user?.id || socket.user?.userid || socket.user?._id;
    console.log("User connected:", myId);

    // User ko uske apne private room me daalo
    socket.join(`user:${myId}`);

    // ---------- PART 4: Message bhejne wala event ----------
    socket.on("send_dm", async ({ receiverId, text }) => {
      const conversationId = [myId, receiverId].sort().join("_");

      // 1. Database me save karo
      const message = await message.create({
        conversationId,
        sender: myId,
        receiver: receiverId,
        text,
      });

      // 2. Receiver ko live bhejo
      io.to(`user:${receiverId}`).emit("receive_dm", message);

      // 3. Sender ko bhi bhejo (taaki uski screen par bhi dikhe)
      io.to(`user:${myId}`).emit("receive_dm", message);
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", myId);
    });
  });

  return io;
};