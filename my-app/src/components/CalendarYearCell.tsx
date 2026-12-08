import React from 'react';
import { Calendar, Clock, Star } from 'lucide-react';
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
    <span className="yvc-micro-stars" title={`${rating} / 5`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const fill = Math.max(0, Math.min(1, rating - star + 1));

        if (fill >= 1) {
          return <Star key={star} size={10} fill="currentColor" className="yvc-star-full" />;
        }

        if (fill > 0) {
          return (
            <span key={star} className="yvc-star-half-wrapper">
              <Star size={10} className="yvc-star-empty" />
              <span className="yvc-star-half-overlay" style={{ width: `${fill * 100}%` }}>
                <Star size={10} fill="currentColor" className="yvc-star-full" />
              </span>
            </span>
          );
        }

        return <Star key={star} size={10} className="yvc-star-empty" />;
      })}
    </span>
  );
};

export const CalendarYearCell: React.FC<CalendarYearCellProps> = ({ month, currentYear }) => {
  return (
    <div className="yvc-cell">
      <div className="yvc-header">
        {month.month_name} {currentYear}
      </div>

      <div className="yvc-summary">
        <div className="yvc-summary-row">
          <Clock size={13} className="yvc-row-icon" />
          <span className="yvc-summary-value">{month.total_hours} hrs total</span>
        </div>

        <div className="yvc-summary-row">
          <Calendar size={13} className="yvc-row-icon" />
          <span className="yvc-summary-value">{month.avg_hours_per_day} hrs / day</span>
        </div>

        <div className="yvc-summary-row yvc-summary-difficulty">
          <Star size={13} fill="currentColor" className="yvc-row-icon yvc-star-full" />
          <span className="yvc-summary-rating">{month.avg_difficulty}</span>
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
            <span className="yvc-week-stars">
              {renderMicroStars(week.avg_difficulty)}
            </span>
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