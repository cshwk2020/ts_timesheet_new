import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { CalendarCell } from './CalendarCell';
import coffeeCupIcon from '../assets/coffee_cup_icon.png';
import type { Task } from '../types';
import { isTodayDate } from '../utils/dateUtils';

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

  const isToday = isTodayDate(date);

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

  const timeRangeLabel =
    hoveredHour !== null && isCurrentMonth
      ? `${String(hoveredHour).padStart(2, '0')}:00 - ${String(
          (hoveredHour + 1) % 24
        ).padStart(2, '0')}:00`
      : null;

  return (
    <div
      className={`month-cell ${!isCurrentMonth ? 'disabled' : ''} ${
        isToday ? 'is-today' : ''
      }`}
    >
      <div className="month-cell-top">
        <div
          className={`month-time-bar ${isDragging ? 'is-dragging' : ''}`}
          onMouseMove={handleMouseMove}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
        >
          {hoveredHour !== null && isCurrentMonth && (
            <div
              className="month-time-bar-indicator"
              style={{ left: `${hoverPercent}%` }}
            />
          )}

          <span className={`drag-hint ${hoveredHour !== null ? 'is-hidden' : ''}`}>
            <span className="hint-plus">+</span>
          </span>
        </div>

        <div className={`month-date-number ${isToday ? 'is-today' : ''}`}>
          {isToday ? (
            <span className="month-today-cup-badge" aria-label={`Today, ${date.getDate()}`}>
              <img
                src={coffeeCupIcon}
                alt=""
                aria-hidden="true"
                className="month-today-cup-img"
              />
              <span className="month-today-cup-day">{date.getDate()}</span>
            </span>
          ) : (
            <span>{date.getDate()}</span>
          )}
          {date.getDate() === 1 && (
            <span className="month-name-label">
              {date.toLocaleDateString(undefined, { month: 'short' })}
            </span>
          )}
        </div>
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