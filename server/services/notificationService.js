import { Notification } from "../models/notification.js";
import { io, onlineUsers } from "../server.js";

export const createNotification = async (data) => {
  const n = new Notification(data);
  return await n.save();
};

export const notifyUser = async (
  userId,
  message,
  type = "general",
  link = null,
  priority = "low"
) => {
  try {
    const notification = await Notification.create({
      user: userId,
      message,
      type,
      link,
      priority,
    });

    const socketId = onlineUsers.get(userId.toString());
    if (socketId) {
      io.to(socketId).emit("newNotification", notification);
    }

    return notification;

  } catch (err) {
    // Never let a failed notification break the caller's flow
    console.error("notifyUser failed:", err.message);
    return null;
  }
};

export const markAsRead = async (id, userId) =>
  Notification.findOneAndUpdate({ _id: id, user: userId }, { isRead: true }, { new: true });

export const markAllAsRead = async (userId) =>
  Notification.updateMany({ user: userId, isRead: false }, { isRead: true });

export const deleteNotification = async (id, userId) =>
  Notification.findOneAndDelete({ _id: id, user: userId });