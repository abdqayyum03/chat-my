/* eslint-disable */
import { useState, useEffect, useContext, useRef } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';

function DirectChat({ selectedUser }) {
  const { user, token } = useContext(AuthContext);
  const { socket, onlineUsers } = useContext(SocketContext);
  const [conversation, setConversation] = useState(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  const emojis = ['😀', '😂', '❤️', '👍', '🔥', '🎉', '😍', '🤔', '👋', '✨'];

  useEffect(() => {
    if (!selectedUser) return;

    const fetchConversation = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `http://localhost:5000/api/direct/${selectedUser._id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setConversation(res.data);
      } catch {
        console.log('Failed to fetch conversation');
      } finally {
        setLoading(false);
      }
    };

    fetchConversation();
  }, [selectedUser]);

  useEffect(() => {
    if (!socket) return;

    socket.on('receive_direct_message', (data) => {
      if (data.conversationId === conversation?._id) {
        setConversation(prev => ({
          ...prev,
          messages: [...prev.messages, data.message]
        }));
      }
    });

    return () => {
      socket.off('receive_direct_message');
    };
  }, [socket, conversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation?.messages]);

  const handleSend = () => {
    if (!input.trim() || !socket || !conversation) return;
    socket.emit('send_direct_message', {
      conversationId: conversation._id,
      recipientId: selectedUser._id,
      content: input.trim()
    });
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleEmojiClick = (emoji) => {
    setInput(prev => prev + emoji);
  };

  const isOnline = onlineUsers.includes(selectedUser._id);

  if (loading) return (
    <div className='flex items-center justify-center h-full'>
      <p className='text-gray-400'>Loading conversation...</p>
    </div>
  );

  return (
    <div className='flex flex-col h-full'>
      {/* Header */}
      <div className='bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-3'>
        <div className='relative'>
          <div className='w-10 h-10 bg-indigo-400 rounded-full flex items-center justify-center text-white font-bold'>
            {selectedUser.name.charAt(0)}
          </div>
          <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
            isOnline ? 'bg-green-400' : 'bg-gray-300'
          }`}></div>
        </div>
        <div>
          <h2 className='font-bold text-gray-800'>{selectedUser.name}</h2>
          <p className={`text-xs ${isOnline ? 'text-green-500' : 'text-gray-400'}`}>
            {isOnline ? '🟢 Online' : '⚫ Offline'}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className='flex-1 overflow-y-auto p-4 space-y-3'>
        {conversation?.messages?.length === 0 && (
          <div className='text-center py-10 text-gray-400'>
            <p className='text-4xl mb-2'>👋</p>
            <p>Say hello to {selectedUser.name}!</p>
          </div>
        )}
        {conversation?.messages?.map((msg, index) => {
          const isOwn = msg.sender?._id === user.id ||
                        msg.sender === user.id ||
                        msg.sender?.toString() === user.id;
          return (
            <div
              key={index}
              className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-xs lg:max-w-md flex flex-col ${
                isOwn ? 'items-end' : 'items-start'
              }`}>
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
          placeholder={`Message ${selectedUser.name}...`}
          value={input}
          onChange={(e) => setInput(e.target.value)}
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

export default DirectChat;