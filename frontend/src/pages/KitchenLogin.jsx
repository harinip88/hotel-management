import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

function KitchenLogin() {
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
        body: JSON.stringify({ role: 'kitchen', identifier, password })
      });
      const data = await response.json();
      
      if (data.success && data.user?.role === 'kitchen') {
        toast.success('Kitchen Staff Sign-In Successful!');
        localStorage.setItem('userRole', data.user.role);
        localStorage.setItem('userToken', data.token);
        navigate('/kitchen');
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

            <p className="subtitle">Kitchen Staff Login</p>

            <form onSubmit={handleSubmit}>
                <div className="input-group">
                    <label>Kitchen ID</label>
                    <input 
                      type="text" 
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="Enter Kitchen ID" 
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

export default KitchenLogin;
