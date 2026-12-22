import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { type RootState } from '../reducers';
import type { Task } from '../types';
import { isTodayDate } from '../utils/dateUtils';
import coffeeCupIcon from '../assets/coffee_cup_icon.png';
import './CalendarNavHeader.css';
import './CalendarWeekView.css';
import { CalendarCell } from './CalendarCell';

interface Props {
  onCellClick: (date: Date, hour: number) => void;
  onTaskClick: (task: Task) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);

const CalendarWeekView: React.FC<Props> = ({ onCellClick, onTaskClick }) => {
  const tasks = useSelector((state: RootState) => state.tasks.tasks);
  const currentDateStr = useSelector((state: RootState) => state.calendar.currentDate);
  const currentDate = new Date(currentDateStr);

  // Sunday (0) through Saturday (6)
  const weekDays = useMemo(() => {
    const days: Date[] = [];
    const startOfWeek = new Date(currentDate);
    startOfWeek.setHours(0, 0, 0, 0);
    const dayOfWeek = startOfWeek.getDay();
    startOfWeek.setDate(startOfWeek.getDate() - dayOfWeek);

    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      days.push(day);
    }
    return days;
  }, [currentDate]);

  const getTasksForCell = (day: Date, hour: number) => {
    const cellStart = new Date(day);
    cellStart.setHours(hour, 0, 0, 0);
    const cellEnd = new Date(day);
    cellEnd.setHours(hour + 1, 0, 0, 0);

    return tasks.filter(
      (t) => t.from_timestamp < cellEnd.getTime() && t.to_timestamp > cellStart.getTime()
    );
  };

  return (
    <div className="wv-container">
      <div className="wv-scroll">
        <div className="wv-grid">
          {/* Header Row: Time Corner + Sun..Sat (7 columns) */}
          <div className="wv-row wv-header-row">
            <div className="wv-corner" />
            {weekDays.map((day) => {
              const isToday = isTodayDate(day);
              return (
                <div
                  key={day.toISOString()}
                  className={`wv-day-header ${isToday ? 'is-today' : ''}`}
                >
                  <span className="wv-day-name">
                    {day.toLocaleDateString(undefined, { weekday: 'short' })}
                  </span>
                  {isToday ? (
                    <span
                      className="wv-today-cup-group"
                      aria-label={`Today, ${day.getDate()}`}
                    >
                      <img
                        src={coffeeCupIcon}
                        alt=""
                        aria-hidden="true"
                        className="wv-today-cup-img"
                      />
                      <span className="wv-day-num">{day.getDate()}</span>
                    </span>
                  ) : (
                    <span className="wv-day-num">{day.getDate()}</span>
                  )}
                </div>
              );
            })}
          </div>

          {/* 24 Hour Rows */}
          {HOURS.map((hour) => (
            <div key={hour} className="wv-row">
              <div className="wv-time-col">
                {String(hour).padStart(2, '0')}:00 - {String((hour + 1) % 24).padStart(2, '0')}:00
              </div>

              {weekDays.map((day) => {
                const cellTasks = getTasksForCell(day, hour);
                const cellDate = new Date(day);
                cellDate.setHours(hour, 0, 0, 0);

                return (
                  <div
                    key={`${day.toISOString()}-${hour}`}
                    className="wv-cell"
                    onClick={() => onCellClick(cellDate, hour)}
                  >
                    <div className="wv-cell-tasks">
                      {cellTasks.map((t) => (
                        <CalendarCell
                          calendarMode="week"
                          key={t.id}
                          task={t}
                          cellDate={cellDate}
                          hour={hour}
                          onTaskClick={onTaskClick}
                        />
                      ))}
                    </div>

                    <div className="wv-add-hint" aria-hidden="true">
                      <span>+</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CalendarWeekView;