/* eslint-disable */
import { useState, useEffect, useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

function VerifyOTP() {
  const { login } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email;

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(300);

  useEffect(() => {
    if (!email) navigate('/register');
  }, [email]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) { clearInterval(timer); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`).focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`).focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6);
    if (!/^\d+$/.test(pastedData)) return;
    const newOtp = [...otp];
    pastedData.split('').forEach((char, i) => { newOtp[i] = char; });
    setOtp(newOtp);
  };

  const handleVerify = async () => {
    const otpString = otp.join('');
    if (otpString.length !== 6) {
      setError('Please enter the complete 6-digit OTP');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await axios.post('http://localhost:5000/api/auth/verify-otp', {
        email, otp: otpString
      });
      login(res.data.user, res.data.token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError('');
    setMessage('');
    try {
      await axios.post('http://localhost:5000/api/auth/resend-otp', { email });
      setMessage('New OTP sent!');
      setCountdown(300);
      setOtp(['', '', '', '', '', '']);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className='min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center px-4'>
      <div className='bg-white rounded-2xl shadow-xl p-8 w-full max-w-md text-center'>
        <div className='w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4'>
          <span className='text-4xl'>📧</span>
        </div>
        <h2 className='text-3xl font-bold text-gray-800 mb-2'>Verify Email</h2>
        <p className='text-gray-500 mb-1'>We sent a 6-digit OTP to</p>
        <p className='text-indigo-500 font-bold mb-4'>{email}</p>

        <div className={`p-3 rounded-lg mb-4 text-sm font-medium ${
          countdown > 0 ? 'bg-indigo-50 text-indigo-600' : 'bg-red-50 text-red-600'
        }`}>
          {countdown > 0
            ? `⏱️ OTP expires in ${formatTime(countdown)}`
            : '⚠️ OTP has expired. Please resend.'
          }
        </div>

        {error && (
          <div className='bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm'>{error}</div>
        )}
        {message && (
          <div className='bg-green-50 text-green-600 p-3 rounded-lg mb-4 text-sm'>{message}</div>
        )}

        <div className='flex gap-3 justify-center mb-6' onPaste={handlePaste}>
          {otp.map((digit, index) => (
            <input
              key={index}
              id={`otp-${index}`}
              className='w-12 h-14 text-center text-2xl font-bold border-2 border-gray-300 rounded-xl focus:outline-none focus:border-indigo-400'
              type='text'
              maxLength={1}
              value={digit}
              onChange={(e) => handleOtpChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
            />
          ))}
        </div>

        <button
          className='w-full bg-indigo-500 text-white py-3 rounded-lg font-bold text-lg hover:bg-indigo-600 transition-colors disabled:opacity-50 mb-4'
          onClick={handleVerify}
          disabled={loading || countdown === 0}
        >
          {loading ? 'Verifying...' : 'Verify OTP'}
        </button>

        <div className='flex items-center justify-center gap-2'>
          <span className='text-sm text-gray-500'>Didn't receive it?</span>
          <button
            className='text-indigo-500 font-bold text-sm hover:underline disabled:opacity-50'
            onClick={handleResend}
            disabled={resending}
          >
            {resending ? 'Sending...' : 'Resend OTP'}
          </button>
        </div>

        <p className='mt-4'>
          <a href='/register' className='text-gray-400 text-sm hover:underline'>
            ← Back to Register
          </a>
        </p>
      </div>
    </div>
  );
}

export default VerifyOTP;