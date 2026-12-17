import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Coffee, User, Lock } from 'lucide-react';
import type { RootState } from '../reducers'; // Ensure this path is correct
import { loginAsync } from '../actions/authThunks';
import { BtnYes } from './common/BtnYes';
import '../index.css';
import '../common.css';
import './Login.css';

import espressoCupImg from '../assets/espresso-cup.png';
import coffeeBeansImg from '../assets/coffee-beans.png';
import botanicalSprigImg from '../assets/botanical-sprig.png';

export const Login = () => {
  const [username, setUsername] = useState(import.meta.env.VITE_DEFAULT_USERNAME || '');
  const [password, setPassword] = useState(import.meta.env.VITE_DEFAULT_PASSWORD || '');

  const submitBtnRef = useRef<HTMLButtonElement | null>(null);
  const focusTimerRef = useRef<number | null>(null);

  const dispatch = useDispatch();
  const { isLoading, error } = useSelector((state: RootState) => state.auth);

  const revealSubmitButton = () => {
    if (focusTimerRef.current !== null) {
      window.clearTimeout(focusTimerRef.current);
    }
    focusTimerRef.current = window.setTimeout(() => {
      submitBtnRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }, 250);
  };

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    const handleViewportResize = () => {
      const active = document.activeElement;
      if (active instanceof HTMLInputElement && active.closest('.login-form')) {
        submitBtnRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }
    };

    vv.addEventListener('resize', handleViewportResize);
    return () => {
      vv.removeEventListener('resize', handleViewportResize);
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
      }
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(loginAsync(username, password) as any);
  };

  return (
    <div className="login-wrapper">
      <div className="login-stage">
        {/* Decorative Add-on Images */}
        <img
          src={botanicalSprigImg}
          alt=""
          aria-hidden="true"
          className="addon-img addon-sprig"
        />
        <img
          src={espressoCupImg}
          alt=""
          aria-hidden="true"
          className="addon-img addon-cup"
        />
        <img
          src={coffeeBeansImg}
          alt=""
          aria-hidden="true"
          className="addon-img addon-beans"
        />

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="login-brand">
            <div className="login-brand-row">
              <Coffee className="login-brand-icon" size={28} strokeWidth={2.2} />
              <h1 className="login-title">TIMELOG</h1>
            </div>
            <p className="login-subtitle">Log your hours, savor your time</p>
          </div>

          {error && <div className="login-error">{error}</div>}

          <div className="login-field">
            <label htmlFor="login-username">Username</label>
            <div className="login-input-wrap">
              <User className="login-input-icon" size={16} strokeWidth={1.8} />
              <input
                id="login-username"
                type="text"
                className="login-input"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onFocus={revealSubmitButton}
                enterKeyHint="next"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="login-field">
            <label htmlFor="login-password">Password</label>
            <div className="login-input-wrap">
              <Lock className="login-input-icon" size={16} strokeWidth={1.8} />
              <input
                id="login-password"
                type="password"
                className="login-input"
                placeholder="••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={revealSubmitButton}
                enterKeyHint="go"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <BtnYes
            ref={submitBtnRef}
            type="submit"
            isLoading={isLoading}
            className="login-button"
            disabled={isLoading}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </BtnYes>
        </form>
      </div>
    </div>
  );
};