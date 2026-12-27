import React, { useState } from 'react';
import axios from 'axios';

const API = 'http://localhost:5000';

function App() {
  const [username, setUser] = useState('');
  const [password, setPass] = useState('');
  const [token, setToken] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  // Run a request and show what the server answered
  const call = async (request) => {
    try {
      await request();
    } catch (err) {
      setMessage(err.response?.data || 'Server not reachable');
    }
  };
  const auth = () => ({ headers: { Authorization: `Bearer ${token}` } });

  const register = () => call(async () => {
    const res = await axios.post(`${API}/register`, { username, password });
    setMessage(res.data);
  });
  const login = () => call(async () => {
    const res = await axios.post(`${API}/login`, { username, password });
    setToken(res.data.token);
    setMessage('Logged in');
  });
  const getProtected = () => call(async () => {
    const res = await axios.get(`${API}/protected`, auth());
    setMessage(res.data);
  });
  const updateProfile = () => call(async () => {
    const res = await axios.put(`${API}/update-profile`, { name, email }, auth());
    setMessage(res.data);
  });

  return (
    <div>
      <h2>JWT Authentication</h2>
      <input placeholder="Username" onChange={(e) => setUser(e.target.value)} />
      <input placeholder="Password" type="password" onChange={(e) => setPass(e.target.value)} />
      <button onClick={register}>Register</button>
      <button onClick={login}>Login</button>
      <button onClick={getProtected}>Access Protected</button>
      <h3>Update Profile</h3>
      <input placeholder="Name" onChange={(e) => setName(e.target.value)} />
      <input placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
      <button onClick={updateProfile}>Update Profile</button>
      <p><b>{message}</b></p>
      {token && <p style={{ wordBreak: 'break-all', color: '#666' }}>Token: {token}</p>}
    </div>
  );
}

export default App;
