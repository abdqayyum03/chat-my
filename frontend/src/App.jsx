import { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyOTP from './pages/VerifyOTP';
import Chat from './pages/Chat';

function App() {
  const { user, loading } = useContext(AuthContext);

  if (loading) return (
    <div className='flex items-center justify-center min-h-screen bg-indigo-50'>
      <div className='text-xl text-indigo-400'>Loading...</div>
    </div>
  );

  return (
    <Router>
      <Routes>
        <Route path='/' element={user ? <Chat /> : <Navigate to='/login' />} />
        <Route path='/login' element={!user ? <Login /> : <Navigate to='/' />} />
        <Route path='/register' element={!user ? <Register /> : <Navigate to='/' />} />
        <Route path='/verify-otp' element={<VerifyOTP />} />
      </Routes>
    </Router>
  );
}

export default App;