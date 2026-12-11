import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useSelector } from "react-redux";

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { authUser } = useSelector((state) => state.auth);

  useEffect(() => {
    // Only connect if logged in
    if (!authUser) {
      if (socket) socket.disconnect();
      setSocket(null);
      return;
    }

    const newSocket = io(import.meta.env.VITE_API_URL.replace("/api/v1", ""), {
      withCredentials: true,
      transports: ["websocket"],
    });

    newSocket.on("connect", () => {
      console.log("✅ Connected to socket server");
      newSocket.emit("addUser", authUser._id);
    });

    setSocket(newSocket);

    return () => newSocket.disconnect();
  }, [authUser]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);