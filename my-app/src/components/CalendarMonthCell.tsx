import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { CalendarCell } from './CalendarCell';
import type { Task } from '../types';

interface Props {
  date: Date;
  isCurrentMonth: boolean;
  dayTasks: Task[];
  onCellClick: (date: Date, hour: number) => void;
  onTaskClick: (task: Task) => void;
}

export const CalendarMonthCell: React.FC<Props> = ({
  date,
  isCurrentMonth,
  dayTasks,
  onCellClick,
  onTaskClick,
}) => {
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);
  const [hoverPercent, setHoverPercent] = useState<number>(0);
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const calcHourFromEvent = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const ratio = rect.width > 0 ? x / rect.width : 0;
    let hour = Math.floor(ratio * 24);
    if (hour >= 24) hour = 23;
    return { hour, percent: ratio * 100 };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isCurrentMonth) return;
    const { hour, percent } = calcHourFromEvent(e);
    setHoveredHour(hour);
    setHoverPercent(percent);
    setMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isCurrentMonth) return;
    setIsDragging(true);
    const { hour, percent } = calcHourFromEvent(e);
    setHoveredHour(hour);
    setHoverPercent(percent);
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isCurrentMonth) return;
    const { hour } = calcHourFromEvent(e);
    setIsDragging(false);
    onCellClick(date, hour);
  };

  const handleMouseLeave = () => {
    setHoveredHour(null);
    setIsDragging(false);
  };


  // 👈 MOBILE: Smart Default Hour Logic
  // 👈 Add this new handler
  /*
  const handleTouchStart = (_: React.TouchEvent<HTMLDivElement>) => {
    if (!isCurrentMonth) return;
    
    setIsDragging(true);
    console.log(`DEBUG...handleTouchStart...`);
  };

  // Keep your existing touch end
  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isCurrentMonth) return;

    // 👈 Stop the browser from firing a "ghost" click after the touch
    e.preventDefault(); 
    e.stopPropagation();

    console.log(`DEBUG...handleTouchEnd...`);

    let defaultHour = 10; 
    if (dayTasks.length > 0) {
      const latestEndMs = Math.max(...dayTasks.map(t => t.to_timestamp));
      const latestEndHour = new Date(latestEndMs).getHours();
      defaultHour = Math.min(latestEndHour, 23); 
    }

    setIsDragging(false); // 👈 Reset dragging state here
    console.log(`DEBUG...handleTouchEnd...`, date, defaultHour, onCellClick);
    onCellClick(date, defaultHour);
    console.log(`DEBUG...handleTouchEnd...onCellClick==`, onCellClick);
  };
  */


  const timeRangeLabel =
    hoveredHour !== null && isCurrentMonth
      ? `${String(hoveredHour).padStart(2, '0')}:00 - ${String(
          (hoveredHour + 1) % 24
        ).padStart(2, '0')}:00`
      : null;

  return (
    <div className={`month-cell ${!isCurrentMonth ? 'disabled' : ''}`}>
      
      <div className="month-cell-top">
        <div
          className={`month-time-bar ${isDragging ? 'is-dragging' : ''}`}
          onMouseMove={handleMouseMove}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          /*onTouchStart={handleTouchStart}  
          onTouchEnd={handleTouchEnd}*/
        >
          {hoveredHour !== null && isCurrentMonth && (
            <div
              className="month-time-bar-indicator"
              style={{ left: `${hoverPercent}%` }}
            />
          )}
          
          {/* 👈 The new dynamic hint structure */}
          <span className={`drag-hint ${hoveredHour !== null ? 'is-hidden' : ''}`}>
            <span className="hint-plus">+</span>
         
          </span>

        </div>

        <div className="month-date-number">
          <span>{date.getDate()}</span>
          {date.getDate() === 1 && (
            <span className="month-name-label">
              {date.toLocaleDateString(undefined, { month: 'short' })}
            </span>
          )}
        </div>
      </div>


      <div
          className={`month-time-bar ${isDragging ? 'is-dragging' : ''}`}
          /*onTouchEnd={handleTouchEnd}*/
        >

        </div>

      <div className="month-cell-tasks">
        {dayTasks.map((t) => (
          <CalendarCell
          calendarMode="month"
            key={t.id}
            task={t}
            cellDate={date}
            hour={new Date(t.from_datetime).getHours()}
            onTaskClick={onTaskClick}
          />
        ))}
      </div>

      {timeRangeLabel && (
        <div
          className="month-time-hint"
          style={{ left: mousePos.x, top: mousePos.y - 12 }}
        >
          <Plus size={12} strokeWidth={3} className="hint-icon" />
          <span>{timeRangeLabel}</span>
        </div>
      )}
    </div>
  );
};