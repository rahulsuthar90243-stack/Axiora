import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import cookie from "cookie";
import { message } from "../models/message.model.js";
import { canMessageUser } from "../Utils/messagingAccess.js";
import { logNotification } from "../Utils/logNotification.js";

let io; //Keep this outside so that other files can also use it.

export const initSocket = (httpServer) => {
  const allowedOrigins = (process.env.CLIENT_URL || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  // ---------- PART 1: Socket server----------
  io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins.length
        ? allowedOrigins
        : ["http://localhost:5173"],
      credentials: true,
    },
  });

  // ---------- PART 2: Login check (middleware) ----------
  io.use((socket, next) => {
    try {
      if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not defined");
      }

      const cookieHeader = socket.handshake.headers.cookie;
      const cookies = cookieHeader ? cookie.parse(cookieHeader) : {};
      const token =
        socket.handshake.auth?.token ||
        cookies.token ||
        socket.handshake.headers.authorization?.replace(/^Bearer\s+/i, "");

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (typeof decoded === "string" || !decoded.id) {
        return next(new Error("Invalid token"));
      }

      socket.user = decoded;
      return next();
    } catch (error) {
      return next(new Error("Invalid token"));
    }
  });

  // ---------- PART 3: When a user connects ----------
  io.on("connection", (socket) => {
    const myId = socket.user.id;
    if (!myId) {
      socket.disconnect(true);
      return;
    }

    console.log("User connected:", myId);

    // Put the user in their own private room.
    socket.join(`user:${myId}`);

    // ---------- PART 4: Message-sending event ----------
    socket.on("send_dm", async ({ receiverId, text }) => {
      try {
        if (!receiverId || typeof text !== "string" || !text.trim()) {
          socket.emit("dm_error", { message: "Receiver and message text are required." });
          return;
        }

        if (!(await canMessageUser(socket.user, receiverId))) {
          socket.emit("dm_error", { message: "You are not allowed to message this user." });
          return;
        }

        const conversationId = [String(myId), String(receiverId)].sort().join("_");

        // 1. Save in database
        const savedMessage = await message.create({
          conversationId,
          sender: myId,
          receiver: receiverId,
          text: text.trim(),
        });

        // Log the notification for the receiver
        // const savedNotification = await logNotification({
        //   recipient: receiverId,
        //   sender: myId,
        //   companyId: socket.user.companyId,
        //   title: "New Direct Message",
        //   message: `You have received a new message from user ${myId}.`,
        //   type: "user",
        //   entityType: "user",
        //   entityId: myId,
        // });
        // if (savedNotification) {
        //   io.to(`user:${receiverId}`).emit("notification_received");
        // }

        // 2. Send the receiver live
        io.to(`user:${receiverId}`).emit("receive_dm", savedMessage);

        // 3. Send it to the sender as well (so that it also appears on their screen)
        io.to(`user:${myId}`).emit("receive_dm", savedMessage);
      } catch (error) {
        socket.emit("dm_error", { message: "Unable to send message." });
      }
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", myId);
    });
  });

  return io;
};

export const getIO = () => io;