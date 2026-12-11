import { connectDB } from "./config/db.js";
import app from "./app.js";
import { Server } from "socket.io";
import http from "http";  

await connectDB();

const PORT = process.env.PORT || 5000

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: [process.env.FRONTEND_URL || "http://localhost:5173"],
    credentials: true,
  },
});

const onlineUsers = new Map();

process.on('unhandledRejection', (err) => {
    console.error(`Unhandled Rejection: ${err.message}`);
    server.close(() => process.exit(1))
})

process.on('uncaughtException', (err) => {
    console.error(`Unhandled Exception: ${err.message}`);
    process.exit(1)
})

io.on("connection", (socket) => {
  console.log("🟢 A user connected:", socket.id);

  // When a user logs in, the frontend sends their userId to join a private room
  socket.on("addUser", (userId) => {
    onlineUsers.set(userId, socket.id);
  });

  socket.on("disconnect", () => {
    console.log("🔴 User disconnected:", socket.id);
    // Remove user from map
    for (const [userId, socketId] of onlineUsers.entries()) {
      if (socketId === socket.id) {
        onlineUsers.delete(userId);
        break;
      }
    }
  });
});

// Export io and onlineUsers so our controllers can use them
export { io, onlineUsers };

server.listen(PORT, () => {
  console.log(`SERVER IS RUNNING ON ${PORT}`);
});

export default server