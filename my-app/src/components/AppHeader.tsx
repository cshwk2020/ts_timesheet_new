import React, { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../reducers';
import { logoutAsync } from '../actions/authThunks';
import { setViewMode, toggleTaskTypeManager } from '../actions/calendarActions'; // 👈 Import action
import { TOGGLE_TASK_TYPE_MANAGER } from '../types'; 
import './AppHeader.css';
import { List, Menu, Settings, X } from 'lucide-react';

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

  const handleOpenTaskTypes = () => {
    dispatch(toggleTaskTypeManager(true));
    setIsMenuOpen(false); // Close menu after clicking
  };

  return (
    <header className="app-header">
      <div className="header-left" ref={menuRef}>
        {/* 👇 Toggle Menu Button */}
        <button className="icon-btn" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <h1 className="app-title">my-app</h1>

        {/* 👇 The Dropdown Menu */}
        {isMenuOpen && (
          <div className="nav-dropdown">
            <button className="nav-item" onClick={handleOpenTaskTypes}>
              <List size={16} />
              Manage Task Types
            </button>
            <button className="dropdown-logout" onClick={handleLogout}>
                Log Out
              </button>
            <button className="nav-item" onClick={() => { setIsMenuOpen(false); alert('Settings coming soon!'); }}>
              <Settings size={16} />
              Settings
            </button>
          </div>
        )}
      </div>

      <div className="header-center">
        <div className="header-view-toggles">
          {/* 👈 Dispatch setViewMode instead of local state */}
          <button 
            className={`switch-toggle-btn ${viewMode === 'day' ? 'active' : ''}`}
            onClick={() => dispatch(setViewMode('day'))}
          >
            Day
          </button>
          <button 
            className={`switch-toggle-btn ${viewMode === 'week' ? 'active' : ''}`}
            onClick={() => dispatch(setViewMode('week'))}
          >
            Week
          </button>
          <button 
            className={`switch-toggle-btn ${viewMode === 'month' ? 'active' : ''}`}
            onClick={() => dispatch(setViewMode('month'))} >
            Month
          </button>
          <button 
            className={`switch-toggle-btn ${viewMode === 'year' ? 'active' : ''}`}
            onClick={() => dispatch(setViewMode('year'))} >
            Year
          </button>
        </div>
      </div>

      <div className="header-right">

      </div>
    </header>
  );
};