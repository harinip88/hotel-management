import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

function AdminLogin() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/css/style.css';
    document.head.appendChild(link);
    return () => { document.head.removeChild(link); }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'admin', identifier, password })
      });
      const data = await response.json();
      
      if (data.success && data.user?.role === 'admin') {
        toast.success("Administrator Login Successful!");
        localStorage.setItem('userRole', data.user.role);
        localStorage.setItem('userToken', data.token);
        localStorage.setItem('userId', data.user._id);
        navigate('/admin');
      } else if (data.success && data.user?.role !== 'admin') {
        toast.error("Access denied. Not an admin account.");
      } else {
        toast.error(data.message || "Incorrect ID or Password.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error connecting to server.");
    }
  };

  return (
    <div className="login-container">
        <div className="login-card">
            <div className="logo-area">
                <img src="/image/logooo.png" alt="Nisri Suites Logo" className="main-logo" />
            </div>

            <p className="subtitle">Administrator Login</p>

            <form onSubmit={handleSubmit}>
                <div className="input-group">
                    <label>Admin ID</label>
                    <input 
                      type="text" 
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="Enter Admin ID" 
                      required 
                    />
                </div>

                <div className="input-group">
                    <label>Password</label>
                    <input 
                      type="password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••" 
                      required 
                    />
                </div>

                <button type="submit" className="login-btn">Sign In</button>
            </form>
            
            <p style={{textAlign: 'center', marginTop: '20px', cursor: 'pointer', color: '#1A2E44', textDecoration: 'underline'}} 
               onClick={() => navigate('/user')}>
               Return to Customer Login
            </p>
        </div>
    </div>
  );
}

export default AdminLogin;
