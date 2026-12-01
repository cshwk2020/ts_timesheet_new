import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { type RootState } from '../reducers';
import { CalendarWeekCell } from './CalendarWeekCell';
import type { Task } from '../types';
import './CalendarNavHeader.css';
import './CalendarWeekView.css';

interface Props {
  onCellClick: (date: Date, hour: number) => void;
  onTaskClick: (task: Task) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);

const CalendarWeekView: React.FC<Props> = ({ onCellClick, onTaskClick }) => {
  const tasks = useSelector((state: RootState) => state.tasks.tasks);
  const currentDateStr = useSelector((state: RootState) => state.calendar.currentDate);
  const currentDate = new Date(currentDateStr);
 
  const weekDays = useMemo(() => {
    const days = [];
    const startOfWeek = new Date(currentDate);
    const dayOfWeek = startOfWeek.getDay();
    startOfWeek.setDate(startOfWeek.getDate() - dayOfWeek);

    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(day.getDate() + i);
      days.push(day);
    }
    return days;
  }, [currentDate]);

  const getTasksForCell = (day: Date, hour: number) => {
    const cellStart = new Date(day);
    cellStart.setHours(hour, 0, 0, 0);
    const cellEnd = new Date(day);
    cellEnd.setHours(hour + 1, 0, 0, 0); 

    return tasks.filter((t) => {
      return t.from_timestamp < cellEnd.getTime() && t.to_timestamp > cellStart.getTime();
    });
  };

  return (
    <div className="week-view">
      <div className="week-scroll-wrapper">
        <div className="week-grid-body">
          
          {/* 👈 ADDED BACK: Top Header Row */}
          <div className="week-row week-header-row">
            <div className="week-header-corner" />
            {weekDays.map((day, i) => (
              <div key={i} className="week-day-header">
                <span className="week-day-name">
                  {day.toLocaleDateString(undefined, { weekday: 'short' })}
                </span>
                <span className="week-day-number">
                  {day.getDate()}
                </span>
              </div>
            ))}
          </div>

          {/* Time Grid Rows */}
          {HOURS.map((hour) => (
            <div key={hour} className="week-row">
              <div className="week-hour-label">
                {String(hour).padStart(2, '0')}:00 - {String((hour + 1) % 24).padStart(2, '0')}:00
              </div>

              {weekDays.map((day, dayIndex) => {
                const cellTasks = getTasksForCell(day, hour);
                
                const cellDate = new Date(day);
                cellDate.setHours(hour, 0, 0, 0);

                return (
                  <div 
                    key={dayIndex} 
                    className="week-cell"
                    onClick={() => onCellClick(cellDate, hour)}
                  >
                    {cellTasks.map((t) => (
                      <CalendarWeekCell 
                        key={t.id} 
                        task={t} 
                        cellDate={cellDate} 
                        hour={hour} 
                        onTaskClick={onTaskClick} 
                      />
                    ))}
                    
                    <div className="empty-cell-target">
                       
                        
                          <span className="empty-placeholder">
                            +
                          </span>
                      
                        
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