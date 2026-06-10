/* eslint-disable */
import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from './AuthContext';

export const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { token } = useContext(AuthContext);
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    if (token) {
      const newSocket = io('http://localhost:5000');
      setSocket(newSocket);

      newSocket.emit('user_connected', token);

      newSocket.on('online_users', (users) => {
        setOnlineUsers(users);
      });

      return () => newSocket.close();
    }
  }, [token]);

  return (
    <SocketContext.Provider value={{ socket, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
};