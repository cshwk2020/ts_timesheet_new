import React, { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../reducers';
import { logoutAsync } from '../actions/authThunks';
import { setViewMode } from '../actions/calendarActions'; // 👈 Import action
import { TOGGLE_TASK_TYPE_MANAGER } from '../types'; 
import './AppHeader.css';

export const AppHeader = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  
  // 👈 Read viewMode from Redux
  const viewMode = useSelector((state: RootState) => state.calendar.viewMode); 
  
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      dispatch(logoutAsync() as any);
    }
  };

  const handleManageTaskTypes = () => {
    dispatch({ type: TOGGLE_TASK_TYPE_MANAGER, payload: true });
    setIsMenuOpen(false);
  };

  return (
    <header className="app-header">
      <div className="header-left">
        <button className="header-icon-btn">☰</button>
        <span className="header-logo">my-app</span>
      </div>

      <div className="header-center">
        <div className="header-view-toggles">
          {/* 👈 Dispatch setViewMode instead of local state */}
          <button 
            className={`view-toggle ${viewMode === 'day' ? 'active' : ''}`}
            onClick={() => dispatch(setViewMode('day'))}
          >
            Day
          </button>
          <button 
            className={`view-toggle ${viewMode === 'week' ? 'active' : ''}`}
            onClick={() => dispatch(setViewMode('week'))}
          >
            Week
          </button>
          <button 
            className={`view-toggle ${viewMode === 'month' ? 'active' : ''}`}
            onClick={() => dispatch(setViewMode('month'))}
          >
            Month
          </button>
        </div>
      </div>

      <div className="header-right">
        <button className="header-icon-btn">⚙</button>
        
        <div className="user-menu-container" ref={menuRef}>
          <button 
            className="user-avatar-btn" 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {user?.username?.charAt(0).toUpperCase() || 'U'}
          </button>

          {isMenuOpen && (
            <div className="user-dropdown">
              <div className="dropdown-header">
                <span className="dropdown-username">{user?.username || 'User'}</span>
                <span className="dropdown-user-id">ID: {user?.user_id}</span>
              </div>
              <div className="dropdown-divider" />
              <button className="dropdown-item" onClick={handleManageTaskTypes}>
                Manage Task Types
              </button>
              <div className="dropdown-divider" />
              <button className="dropdown-logout" onClick={handleLogout}>
                Log Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};