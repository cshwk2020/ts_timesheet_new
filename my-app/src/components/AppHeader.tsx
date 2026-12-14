import { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../reducers';
import { logoutAsync } from '../actions/authThunks';
import { setViewMode, toggleTaskTypeManager } from '../actions/calendarActions';
import { fetchTasksForRangeAsync } from '../actions/taskThunks';
import { getDateRange } from '../utils/dateUtils';
import { ConfirmModal, type ConfirmDecision } from './ConfirmModal';
import './AppHeader.css';
import { Menu, Settings, X, RefreshCw } from 'lucide-react';
import { fetchYearStatsAsync } from '../actions/statsThunks';

export const AppHeader = () => {
  const dispatch = useDispatch();
  const viewMode = useSelector((state: RootState) => state.calendar.viewMode);
  const { currentDate } = useSelector((state: RootState) => state.calendar);
  const { isLoading } = useSelector((state: RootState) => state.ui);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isLogoutConfirmOpen) return;
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isLogoutConfirmOpen]);

  const handleLogoutClick = () => {
    setIsMenuOpen(false);
    setIsLogoutConfirmOpen(true);
  };

  const handleLogoutDecision = (decision: ConfirmDecision) => {
    setIsLogoutConfirmOpen(false);
    if (decision === 'yes') {
      dispatch(logoutAsync() as any);
    }
  };

  const handleOpenTaskTypes = () => {
    dispatch(toggleTaskTypeManager(true));
    setIsMenuOpen(false);
  };

  const handleRefresh = () => {
    if (viewMode === 'year') {
      const year = new Date(currentDate).getFullYear();
      dispatch(fetchYearStatsAsync(year) as any);
    } else {
      const range = getDateRange(currentDate, viewMode);
      dispatch(fetchTasksForRangeAsync(range.start, range.end) as any);
    }
  };

  return (
    <>
      <header className="app-header">
        <div className="header-left" ref={menuRef}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <h1 className="app-title">My Timesheet</h1>

          {isMenuOpen && (
            <div className="nav-dropdown">
              <button type="button" className="nav-item" onClick={handleOpenTaskTypes}>
                <Settings size={16} />
                Manage Task Types
              </button>
              <button type="button" className="dropdown-logout" onClick={handleLogoutClick}>
                Log Out
              </button>
            </div>
          )}
        </div>

        <div className="header-center">
          <div className="header-view-toggles">
            <button
              type="button"
              className={`switch-toggle-btn ${viewMode === 'day' ? 'active' : ''}`}
              onClick={() => dispatch(setViewMode('day'))}
            >
              Day
            </button>
            <button
              type="button"
              className={`switch-toggle-btn ${viewMode === 'week' ? 'active' : ''}`}
              onClick={() => dispatch(setViewMode('week'))}
            >
              Week
            </button>
            <button
              type="button"
              className={`switch-toggle-btn ${viewMode === 'month' ? 'active' : ''}`}
              onClick={() => dispatch(setViewMode('month'))}
            >
              Month
            </button>
            <button
              type="button"
              className={`switch-toggle-btn ${viewMode === 'year' ? 'active' : ''}`}
              onClick={() => dispatch(setViewMode('year'))}
            >
              Year
            </button>
          </div>
        </div>

        <div className="header-right">
          <button
            type="button"
            className="icon-btn"
            onClick={handleRefresh}
            disabled={isLoading}
            title="Refresh Data"
          >
            <RefreshCw size={18} className={isLoading ? 'spin-animation' : ''} />
          </button>
        </div>
      </header>

      <ConfirmModal
        isOpen={isLogoutConfirmOpen}
        title="Log Out"
        message="Are you sure you want to log out?"
        yesLabel="Yes"
        noLabel="No"
        variant="danger"
        onDecision={handleLogoutDecision}
      />
    </>
  );
};