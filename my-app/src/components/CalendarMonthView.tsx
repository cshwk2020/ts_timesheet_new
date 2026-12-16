import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { type RootState } from '../reducers';
import { CalendarMonthCell } from './CalendarMonthCell';
import type { Task } from '../types';
import './CalendarMonthView.css';
import './CalendarMonthCell.css';
import './CalendarNavHeader.css';

interface Props {
  onCellClick: (date: Date, hour: number) => void;
  onTaskClick: (task: Task) => void;
}

const CalendarMonthView: React.FC<Props> = ({ onCellClick, onTaskClick }) => {
  const tasks = useSelector((state: RootState) => state.tasks.tasks);
  const currentDateStr = useSelector((state: RootState) => state.calendar.currentDate);
  const currentDate = new Date(currentDateStr);

  // Group days into exactly 6 weeks (rows)
  const weeks = useMemo(() => {

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    const leadingDays = firstDayOfMonth.getDay();
    const daysInMonth = lastDayOfMonth.getDate();
    const trailingDays = 6 - lastDayOfMonth.getDay();

    const totalDays = leadingDays + daysInMonth + trailingDays;
    const gridStartDate = new Date(year, month, 1 - leadingDays);

    const result = [];
    for (let weekIdx = 0; weekIdx < totalDays / 7; weekIdx++) {
      const week = [];
      for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
        const offset = weekIdx * 7 + dayIdx;
        const date = new Date(
          gridStartDate.getFullYear(),
          gridStartDate.getMonth(),
          gridStartDate.getDate() + offset
        );
        week.push({
          date,
          isCurrentMonth: date.getMonth() === month,
        });
      }
      result.push(week);
    }

  return result;
  
}, [currentDate.getFullYear(), currentDate.getMonth()]);


  const getTasksForDay = (day: Date) => {
    const dayStart = new Date(day);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(day);
    dayEnd.setHours(23, 59, 59, 999);

    return tasks.filter((t) => {
      return t.from_timestamp <= dayEnd.getTime() && t.to_timestamp >= dayStart.getTime();
    });
  };

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="month-view">
      <div className="month-scroll-wrapper">
        <div className="month-grid">
          
          {/* Header Row */}
          <div className="month-header-row">
            {/* Header Row  
            <div className="month-corner-cell" />
            */}
            {weekDays.map((day) => (
              <div key={day} className="month-day-header">{day}</div>
            ))}
          </div>

          {/* Body Rows (One for each week) */}
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="month-week-row">
              {/* Empty left column for sticky alignment  
              
              <div className="month-left-spacer" />
              */}
              
              {week.map((item, dayIndex) => {
                const dayTasks = getTasksForDay(item.date);
                return (
               
                   <CalendarMonthCell 
                    key={dayIndex}
                    date={item.date}
                    isCurrentMonth={item.isCurrentMonth}
                    dayTasks={dayTasks}
                    onCellClick={onCellClick}
                    onTaskClick={onTaskClick}
                  />
         
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CalendarMonthView;