import { Notification } from "../models/notification.js";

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
    return await createNotification({
      user: userId,          // ← was userId (wrong field name)
      message,
      type,
      link,
      priority,
    });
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