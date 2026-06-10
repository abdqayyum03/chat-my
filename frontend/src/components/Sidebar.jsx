// eslint-disable 
import { useContext } from 'react';
import { SocketContext } from '../context/SocketContext';
import CreateRoom from './CreateRoom';

function Sidebar({
  activeTab, rooms, users,
  selectedRoom, selectedUser,
  onSelectRoom, onSelectUser,
  onRoomCreated
}) {
  const { onlineUsers } = useContext(SocketContext);

  return (
    <div className='w-72 bg-gray-50 border-r border-gray-200 flex flex-col h-full'>
      <div className='p-4 flex-1 overflow-y-auto'>
        {activeTab === 'rooms' && (
          <div>
            <CreateRoom onRoomCreated={onRoomCreated} />
            <h3 className='text-xs font-bold text-gray-400 uppercase mb-2'>
              Public Rooms
            </h3>
            {rooms.length === 0 ? (
              <p className='text-gray-400 text-sm text-center py-4'>
                No rooms yet. Create one!
              </p>
            ) : (
              rooms.map(room => (
                <button
                  key={room._id}
                  onClick={() => onSelectRoom(room)}
                  className={`w-full text-left px-4 py-3 rounded-xl mb-1 transition-colors ${
                    selectedRoom?._id === room._id
                      ? 'bg-indigo-500 text-white'
                      : 'hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  <div className='flex items-center gap-2'>
                    <span className='text-lg'>#</span>
                    <div>
                      <p className='font-semibold text-sm'>{room.name}</p>
                      {room.description && (
                        <p className={`text-xs truncate ${
                          selectedRoom?._id === room._id
                            ? 'text-indigo-200'
                            : 'text-gray-400'
                        }`}>
                          {room.description}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        )}

        {activeTab === 'direct' && (
          <div>
            <h3 className='text-xs font-bold text-gray-400 uppercase mb-2'>
              All Users
            </h3>
            {users.length === 0 ? (
              <p className='text-gray-400 text-sm text-center py-4'>
                No other users yet!
              </p>
            ) : (
              users.map(user => (
                <button
                  key={user._id}
                  onClick={() => onSelectUser(user)}
                  className={`w-full text-left px-4 py-3 rounded-xl mb-1 transition-colors ${
                    selectedUser?._id === user._id
                      ? 'bg-indigo-500 text-white'
                      : 'hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  <div className='flex items-center gap-3'>
                    <div className='relative'>
                      <div className='w-9 h-9 bg-indigo-400 rounded-full flex items-center justify-center text-white font-bold text-sm'>
                        {user.name.charAt(0)}
                      </div>
                      <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                        onlineUsers.includes(user._id) ? 'bg-green-400' : 'bg-gray-300'
                      }`}></div>
                    </div>
                    <div>
                      <p className='font-semibold text-sm'>{user.name}</p>
                      <p className={`text-xs ${
                        selectedUser?._id === user._id
                          ? 'text-indigo-200'
                          : onlineUsers.includes(user._id)
                          ? 'text-green-500'
                          : 'text-gray-400'
                      }`}>
                        {onlineUsers.includes(user._id) ? '🟢 Online' : '⚫ Offline'}
                      </p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Sidebar;