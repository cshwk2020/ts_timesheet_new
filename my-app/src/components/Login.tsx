import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../reducers'; // Ensure this path is correct
import { loginAsync } from '../actions/authThunks';
import './Login.css';
// import { Pencil } from 'lucide-react';
import { Paperclip } from 'lucide-react';

export const Login = () => {
  const [username, setUsername] = useState(import.meta.env.VITE_DEFAULT_USERNAME || '');
  const [password, setPassword] = useState(import.meta.env.VITE_DEFAULT_PASSWORD || '');

  const dispatch = useDispatch();
  const { isLoading, error } = useSelector((state: RootState) => state.auth);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(loginAsync(username, password) as any);
  };

  return (
    <div className="login-wrapper">
      <form className="login-form" onSubmit={handleSubmit}>
        <h1 className="login-title">Time Sheet Login</h1>

        {error && <div className="login-error">{error}</div>}

        <div className="login-field">
          <label>Username</label>
          <input
            type="text"
            className="login-input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            disabled={isLoading}
          />
        </div>

        <div className="login-field">
          <label>Password</label>
          <input
            type="password"
            className="login-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={isLoading}
          />
        </div>

        <button type="submit" className="login-button" disabled={isLoading}>
          {isLoading ? 'Logging in...' : 'Log In'}
        </button>

        {/* Anchored to the bottom-right corner of the login card */}
        <button
          type="button"
          className="floating-pen-btn"
          title="Quick Entry"
          onClick={() => {
            console.log('Pen clicked!');
          }}
        >
          <Paperclip size={32} strokeWidth={1} />
        </button>
      </form>
    </div>
  );
};