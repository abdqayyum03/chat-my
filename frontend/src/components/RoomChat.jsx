/* eslint-disable */
import { useState, useEffect, useContext, useRef } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';

function RoomChat({ room }) {
  const { user, token } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState('');
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const emojis = ['😀', '😂', '❤️', '👍', '🔥', '🎉', '😍', '🤔', '👋', '✨'];

  useEffect(() => {
    if (!room || !socket) return;

    // Fetch existing messages
    const fetchMessages = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/rooms/${room._id}/messages`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setMessages(res.data);
      } catch {
        console.log('Failed to fetch messages');
      }
    };

    fetchMessages();
    socket.emit('join_room', room._id);

    // Listen for new messages
    socket.on('receive_room_message', (message) => {
      setMessages(prev => [...prev, message]);
    });

    // Listen for typing
    socket.on('user_typing', (data) => {
      if (data.userId !== user.id) {
        setTyping(`${data.userName} is typing...`);
      }
    });

    socket.on('user_stop_typing', () => {
      setTyping('');
    });

    return () => {
      socket.emit('leave_room', room._id);
      socket.off('receive_room_message');
      socket.off('user_typing');
      socket.off('user_stop_typing');
    };
  }, [room, socket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim() || !socket) return;
    socket.emit('send_room_message', {
      roomId: room._id,
      content: input.trim()
    });
    setInput('');
    socket.emit('stop_typing', { roomId: room._id });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleTyping = (e) => {
    setInput(e.target.value);
    if (!socket) return;
    socket.emit('typing', { roomId: room._id });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stop_typing', { roomId: room._id });
    }, 1000);
  };

  const handleEmojiClick = (emoji) => {
    setInput(prev => prev + emoji);
  };

  return (
    <div className='flex flex-col h-full'>
      {/* Room Header */}
      <div className='bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-3'>
        <span className='text-xl text-indigo-500 font-bold'>#</span>
        <div>
          <h2 className='font-bold text-gray-800'>{room.name}</h2>
          {room.description && (
            <p className='text-xs text-gray-400'>{room.description}</p>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className='flex-1 overflow-y-auto p-4 space-y-3'>
        {messages.length === 0 && (
          <div className='text-center py-10 text-gray-400'>
            <p className='text-4xl mb-2'>💬</p>
            <p>No messages yet. Start the conversation!</p>
          </div>
        )}
        {messages.map((msg, index) => {
          const isOwn = msg.sender?._id === user.id ||
                        msg.sender?.id === user.id;
          return (
            <div
              key={msg._id || index}
              className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-xs lg:max-w-md ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
                {!isOwn && (
                  <span className='text-xs text-gray-400 mb-1 ml-1'>
                    {msg.sender?.name}
                  </span>
                )}
                <div className={`px-4 py-2 rounded-2xl text-sm ${
                  isOwn
                    ? 'bg-indigo-500 text-white rounded-br-none'
                    : 'bg-white text-gray-800 rounded-bl-none shadow-sm'
                }`}>
                  {msg.content}
                </div>
                <span className='text-xs text-gray-300 mt-1'>
                  {new Date(msg.createdAt).toLocaleTimeString('en-MY', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
            </div>
          );
        })}
        {typing && (
          <div className='text-xs text-gray-400 italic'>{typing}</div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Emoji Bar */}
      <div className='bg-white border-t border-gray-100 px-4 py-2 flex gap-2'>
        {emojis.map(emoji => (
          <button
            key={emoji}
            onClick={() => handleEmojiClick(emoji)}
            className='text-xl hover:scale-125 transition-transform'
          >
            {emoji}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className='bg-white border-t border-gray-200 px-4 py-3 flex gap-3'>
        <input
          className='flex-1 px-4 py-3 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm'
          type='text'
          placeholder={`Message #${room.name}...`}
          value={input}
          onChange={handleTyping}
          onKeyDown={handleKeyDown}
        />
        <button
          onClick={handleSend}
          disabled={!input.trim()}
          className='bg-indigo-500 text-white px-5 py-3 rounded-xl font-bold hover:bg-indigo-600 transition-colors disabled:opacity-50'
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default RoomChat;