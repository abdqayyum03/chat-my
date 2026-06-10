// eslint-disable */
import { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

function CreateRoom({ onRoomCreated }) {
  const { token } = useContext(AuthContext);
  const [show, setShow] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post(
        'http://localhost:5000/api/rooms',
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      onRoomCreated(res.data);
      setShow(false);
      setFormData({ name: '', description: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create room');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        onClick={() => setShow(!show)}
        className='w-full bg-indigo-500 text-white py-2 rounded-lg font-bold text-sm hover:bg-indigo-600 transition-colors mb-3'
      >
        {show ? 'Cancel' : '+ Create Room'}
      </button>

      {show && (
        <div className='bg-white rounded-xl p-4 mb-3 shadow-sm'>
          {error && (
            <div className='bg-red-50 text-red-600 p-2 rounded-lg mb-3 text-xs'>
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <input
              className='w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 mb-2'
              type='text'
              placeholder='Room name'
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <input
              className='w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 mb-3'
              type='text'
              placeholder='Description (optional)'
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <button
              className='w-full bg-indigo-500 text-white py-2 rounded-lg font-bold text-sm hover:bg-indigo-600 transition-colors disabled:opacity-50'
              type='submit'
              disabled={loading}
            >
              {loading ? 'Creating...' : 'Create Room'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default CreateRoom;