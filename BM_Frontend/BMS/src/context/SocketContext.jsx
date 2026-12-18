import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext.jsx";
import { API_ORIGIN } from "../config/api.js";

const SocketContext = createContext(null);
const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL || API_ORIGIN || "http://localhost:4000";

export function SocketProvider({ children }) {
  const { user, loading } = useAuth();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (loading || !user) {
      setSocket(null);
      return undefined;
    }

    const nextSocket = io(SOCKET_URL, {
      withCredentials: true,
      transports: ["websocket", "polling"],
      auth: { userId: user.id },
    });

    setSocket(nextSocket);

    return () => {
      nextSocket.disconnect();
    };
  }, [loading, user]);

  const value = useMemo(() => socket, [socket]);

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
