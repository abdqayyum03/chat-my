/* eslint-disable */
import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import RoomChat from '../components/RoomChat';
import DirectChat from '../components/DirectChat';

function Chat() {
  const { token } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('rooms');
  const [rooms, setRooms] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);

  const config = { headers: { Authorization: `Bearer ${token}` } };

  const fetchRooms = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/rooms', config);
      setRooms(res.data);
      if (res.data.length > 0 && !selectedRoom) {
        setSelectedRoom(res.data[0]);
      }
    } catch {
      console.log('Failed to fetch rooms');
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/auth/users', config);
      setUsers(res.data);
    } catch {
      console.log('Failed to fetch users');
    }
  };

  useEffect(() => {
    fetchRooms();
    fetchUsers();
  }, []);

  const handleRoomCreated = (newRoom) => {
    setRooms(prev => [newRoom, ...prev]);
    setSelectedRoom(newRoom);
  };

  const handleSelectRoom = (room) => {
    setSelectedRoom(room);
    setSelectedUser(null);
  };

  const handleSelectUser = (user) => {
    setSelectedUser(user);
    setSelectedRoom(null);
  };

  return (
    <div className='flex flex-col h-screen bg-gray-100'>
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className='flex flex-1 overflow-hidden'>
        <Sidebar
          activeTab={activeTab}
          rooms={rooms}
          users={users}
          selectedRoom={selectedRoom}
          selectedUser={selectedUser}
          onSelectRoom={handleSelectRoom}
          onSelectUser={handleSelectUser}
          onRoomCreated={handleRoomCreated}
        />

        {/* Main Chat Area */}
        <div className='flex-1 flex flex-col overflow-hidden'>
          {activeTab === 'rooms' && selectedRoom && (
            <RoomChat key={selectedRoom._id} room={selectedRoom} />
          )}
          {activeTab === 'rooms' && !selectedRoom && (
            <div className='flex flex-col items-center justify-center h-full text-gray-400'>
              <span className='text-6xl mb-4'>💬</span>
              <p className='text-xl font-medium'>Select a room to start chatting</p>
              <p className='text-sm mt-2'>Or create a new room!</p>
            </div>
          )}
          {activeTab === 'direct' && selectedUser && (
            <DirectChat key={selectedUser._id} selectedUser={selectedUser} />
          )}
          {activeTab === 'direct' && !selectedUser && (
            <div className='flex flex-col items-center justify-center h-full text-gray-400'>
              <span className='text-6xl mb-4'>👋</span>
              <p className='text-xl font-medium'>Select a user to start chatting</p>
              <p className='text-sm mt-2'>Send a direct message to anyone!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Chat;