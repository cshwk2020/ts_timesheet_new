import React from 'react';
import { Star } from 'lucide-react';
import './CalendarYearCell.css';

export interface WeekStatItem {
  week_number: number;
  days_active: number;
  total_hours: number;
  avg_difficulty: number;
}

export interface MonthStatItem {
  month_name: string;
  month_number: number;
  total_hours: number;
  avg_hours_per_day: number;
  avg_difficulty: number;
  weeks: WeekStatItem[];
}

interface CalendarYearCellProps {
  month: MonthStatItem;
  currentYear: number;
}

export const renderMicroStars = (rating: number) => {
  if (!rating) return null;

  return (
    <div className="yvc-micro-stars" title={`${rating} / 5`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const fill = Math.max(0, Math.min(1, rating - star + 1));

        if (fill >= 1) {
          return <Star key={star} size={10} fill="currentColor" className="yvc-star-full" />;
        }

        if (fill > 0) {
          return (
            <div key={star} className="yvc-star-half-wrapper">
              <Star size={10} className="yvc-star-empty" />
              <div className="yvc-star-half-overlay" style={{ width: `${fill * 100}%` }}>
                <Star size={10} fill="currentColor" className="yvc-star-full" />
              </div>
            </div>
          );
        }

        return <Star key={star} size={10} className="yvc-star-empty" />;
      })}
    </div>
  );
};

export const CalendarYearCell: React.FC<CalendarYearCellProps> = ({ month, currentYear }) => {
  return (
    <div className="yvc-cell">
      <div className="yvc-header">
        {month.month_name} {currentYear}
      </div>

      <div className="yvc-summary">
        <div className="yvc-summary-item">⏱ {month.total_hours} hrs total</div>
        <div className="yvc-summary-item">📅 {month.avg_hours_per_day} hrs / day</div>
        <div className="yvc-summary-difficulty">
          <span>⭐ {month.avg_difficulty}</span>
          {renderMicroStars(month.avg_difficulty)}
        </div>
      </div>

      <div className="yvc-weeks">
        {month.weeks.map((week) => (
          <div key={week.week_number} className="yvc-week-row">
            <span className="yvc-week-label">
              W{week.week_number} <span className="yvc-week-days">({week.days_active}d)</span>
            </span>
            <span className="yvc-week-hours">{week.total_hours}h</span>
            <div className="yvc-week-stars">
              {renderMicroStars(week.avg_difficulty)}
            </div>
          </div>
        ))}

        {month.weeks.length === 0 && (
          <div className="yvc-week-empty">No data</div>
        )}
      </div>
    </div>
  );
};

export default CalendarYearCell;