import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  deleteNotification,
  getNotifications,
  markAllAsRead,
  markAsRead,
} from "../../store/slices/notificationSlice";
import {
  AlertCircle,
  BadgeCheck,
  BellOff,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Clock5,
  MessageCircle,
  Settings,
  User,
} from "lucide-react";

const NotificationsPage = () => {
  const dispatch = useDispatch();
  const notifications = useSelector((state) => state.notification.list || []);
  const unreadCount = useSelector(
    (state) => state.notification.unreadCount || 0,
  );

  useEffect(() => {
    dispatch(getNotifications());
  }, [dispatch]);

  // ✅ FIX: call dispatch, don't index it
  const markAsReadHandler = (id) => dispatch(markAsRead(id));
  const markAllAsReadHandler = () => dispatch(markAllAsRead());
  const deleteNotificationsHandler = (id) => dispatch(deleteNotification(id));

  const getNotificationIcon = (type) => {
    switch (type) {
      case "feedback":
        return <MessageCircle className="w-6 h-6 text-blue-500" />;
      case "deadline":
        return <Clock5 className="w-6 h-6 text-red-500" />;
      case "approval":
        return <BadgeCheck className="w-6 h-6 text-green-500" />;
      case "meeting":
        return <Calendar className="w-6 h-6 text-purple-500" />;
      case "system":
        return <Settings className="w-6 h-6 text-gray-500" />;
      default:
        return (
          <div className="relative w-6 h-6 text-slate-500 flex items-center justify-center">
            <User className="w-5 h-5 absolute" />
            <ChevronDown className="w-4 h-4 absolute top-4" />
          </div>
        );
    }
  };

  // ✅ FIX: real Tailwind border classes
  const getPriorityBorder = (priority) => {
    switch (priority) {
      case "high":
        return "border-l-4 border-l-red-500";
      case "medium":
        return "border-l-4 border-l-yellow-500";
      case "low":
        return "border-l-4 border-l-green-500";
      default:
        return "border-l-4 border-l-slate-300";
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMinutes < 1) return "Just now";
    if (diffMinutes < 60) return `${diffMinutes} min ago`;
    if (diffHours < 24) return `${diffHours} hrs ago`;
    if (diffDays === 1) return "Yesterday";
    if (diffDays <= 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  // ✅ FIX: use createdAt, not date
  const stats = [
    {
      title: "Total",
      value: notifications.length,
      bg: "bg-blue-50",
      iconBg: "bg-blue-100",
      textColor: "text-blue-600",
      titleColor: "text-blue-800",
      valueColor: "text-blue-900",
      Icon: User,
    },
    {
      title: "Unread",
      value: unreadCount,
      bg: "bg-red-50",
      iconBg: "bg-red-100",
      textColor: "text-red-600",
      titleColor: "text-red-800",
      valueColor: "text-red-900",
      Icon: AlertCircle,
    },
    {
      title: "High Priority",
      value: notifications.filter((n) => n.priority === "high").length,
      bg: "bg-yellow-50",
      iconBg: "bg-yellow-100",
      textColor: "text-yellow-600",
      titleColor: "text-yellow-800",
      valueColor: "text-yellow-900",
      Icon: Clock,
    },
    {
      title: "This Week",
      value: notifications.filter((n) => {
        const notifyDate = new Date(n.createdAt); // ✅ createdAt
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return notifyDate >= weekAgo;
      }).length,
      bg: "bg-green-50",
      iconBg: "bg-green-100",
      textColor: "text-green-600",
      titleColor: "text-green-800",
      valueColor: "text-green-900",
      Icon: CheckCircle2,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="card-header">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="card-title">Notifications</h1>
              <p className="card-subtitle">
                Stay updated with your project progress and deadlines
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                className="btn-outline btn-small"
                onClick={markAllAsReadHandler}
              >
                Mark all as read ({unreadCount})
              </button>
            )}
            {notifications.length > 0 && (
              <button
                className="btn-danger btn-small"
                onClick={() => {
                  if (window.confirm("Clear all notifications?"))
                    dispatch(deleteAllNotifications());
                }}
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {stats.map((it) => (
            <div key={it.title} className={`${it.bg} rounded-lg p-4`}>
              <div className="flex items-center">
                <div className={`p-2 ${it.iconBg} rounded-lg`}>
                  <it.Icon className={`w-5 h-5 ${it.textColor}`} />
                </div>
                <div className="ml-3">
                  <p className={`text-sm font-medium ${it.titleColor}`}>
                    {it.title}
                  </p>
                  <p className={`text-lg font-semibold ${it.valueColor}`}>
                    {it.value}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          {notifications.map((notification) => (
            <div
              key={notification._id}
              className={`border border-slate-200 rounded-lg p-4 transition-all duration-200 ${getPriorityBorder(
                notification.priority,
              )} ${
                !notification.isRead
                  ? "bg-blue-50/40 border-blue-200"
                  : "bg-white hover:bg-slate-50"
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="shrink-0 mt-0.5">
                  {getNotificationIcon(notification.type)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      {/* ✅ FIX: removed notification.title (doesn't exist) */}
                      <p className="font-medium text-slate-800 truncate">
                        {notification.message}
                      </p>
                      {/* ✅ FIX: visible blue dot */}
                      {!notification.isRead && (
                        <span className="shrink-0 w-2 h-2 bg-blue-500 rounded-full" />
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-slate-500 whitespace-nowrap">
                        {formatDate(notification.createdAt)}
                      </span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                          notification.priority === "high"
                            ? "bg-red-100 text-red-800"
                            : notification.priority === "medium"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-green-100 text-green-800"
                        }`}
                      >
                        {notification.priority}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed mb-3">
                    {notification.message}
                  </p>

                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                        notification.type === "feedback"
                          ? "bg-blue-100 text-blue-800"
                          : notification.type === "deadline"
                            ? "bg-red-100 text-red-800"
                            : notification.type === "approval"
                              ? "bg-green-100 text-green-800"
                              : notification.type === "meeting"
                                ? "bg-purple-100 text-purple-800"
                                : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {notification.type}
                    </span>

                    <div className="flex items-center gap-3">
                      {!notification.isRead && (
                        <button
                          className="text-xs font-medium text-blue-600 hover:text-blue-700"
                          onClick={() => markAsReadHandler(notification._id)}
                        >
                          Mark as read
                        </button>
                      )}
                      <button
                        className="text-xs font-medium text-red-600 hover:text-red-700"
                        onClick={() =>
                          deleteNotificationsHandler(notification._id)
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {notifications.length === 0 && (
          <div className="text-center py-12">
            <BellOff className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No notifications yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
