// eslint-disable 
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

function Navbar({ activeTab, setActiveTab }) {
  const { user, logout } = useContext(AuthContext);

  return (
    <div className='bg-indigo-600 text-white w-full flex items-center justify-between px-6 py-4'>
      <div className='flex items-center gap-3'>
        <span className='text-2xl'>💬</span>
        <h1 className='text-xl font-bold'>ChatMY</h1>
      </div>

      <div className='flex items-center gap-2'>
        <button
          onClick={() => setActiveTab('rooms')}
          className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
            activeTab === 'rooms'
              ? 'bg-white text-indigo-600'
              : 'text-indigo-200 hover:bg-indigo-500'
          }`}
        >
          🏠 Rooms
        </button>
        <button
          onClick={() => setActiveTab('direct')}
          className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
            activeTab === 'direct'
              ? 'bg-white text-indigo-600'
              : 'text-indigo-200 hover:bg-indigo-500'
          }`}
        >
          💬 Direct
        </button>
      </div>

      <div className='flex items-center gap-3'>
        <div className='flex items-center gap-2'>
          <div className='w-8 h-8 bg-indigo-400 rounded-full flex items-center justify-center font-bold text-sm'>
            {user?.name?.charAt(0)}
          </div>
          <span className='text-sm font-medium'>{user?.name}</span>
        </div>
        <button
          onClick={logout}
          className='bg-indigo-500 hover:bg-indigo-400 px-3 py-2 rounded-lg text-sm font-medium transition-colors'
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default Navbar;