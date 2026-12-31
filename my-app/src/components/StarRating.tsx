import React, { useState } from 'react';
import './StarRating.css';

interface StarRatingProps {
  value: number | null | undefined;
  onChange?: (value: number) => void;
  readonly?: boolean;
}

const STAR_COUNT = 5;

export const StarRating: React.FC<StarRatingProps> = ({
  value = 0,
  onChange,
  readonly = false,
}) => {
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const committed = Math.max(0, Math.min(STAR_COUNT, value ?? 0));
  const displayValue = hoverValue !== null ? hoverValue : committed;

  /** Compute 0.5-stepped star value from a pointer X coordinate within a star element. */
  const valueFromPointer = (e: React.PointerEvent<HTMLDivElement>, index: number): number => {
    const { left, width } = e.currentTarget.getBoundingClientRect();
    if (width <= 0) return index + 1;

    const ratio = Math.max(0, Math.min(1, (e.clientX - left) / width));
    // Snap to nearest 0.5: left half -> X.5, right half -> X + 1.0
    const snapped = Math.round(ratio * 2) / 2;
    // ratio 0 -> 0.5, ratio 0.5 -> 1.0, ratio 1 -> 1.0
    const starValue = index + (snapped <= 0.5 ? 0.5 : 1.0);
    return Math.max(0.5, Math.min(STAR_COUNT, starValue));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>, index: number) => {
    if (readonly) return;
    setHoverValue(valueFromPointer(e, index));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>, index: number) => {
    if (readonly || !onChange) return;
    // Compute directly from the pointer event so touch works even without prior mousemove
    const next = valueFromPointer(e, index);
    setHoverValue(next);
    onChange(next);
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>, index: number) => {
    if (readonly || !onChange) return;
    // Fallback for mouse click if pointer events didn't already commit
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const snapped = Math.round(ratio * 2) / 2;
    const next = Math.max(0.5, Math.min(STAR_COUNT, index + (snapped <= 0.5 ? 0.5 : 1.0)));
    setHoverValue(next);
    onChange(next);
  };

  const handlePointerLeave = () => {
    if (readonly) return;
    setHoverValue(null);
  };

  return (
    <div
      className={`star-rating ${readonly ? 'readonly' : ''}`}
      onPointerLeave={handlePointerLeave}
      onMouseLeave={handlePointerLeave}
    >
      {Array.from({ length: STAR_COUNT }, (_, index) => {
        const fillPercentage = Math.max(0, Math.min(100, (displayValue - index) * 100));

        return (
          <div
            key={index}
            className="star-container"
            onPointerMove={(e) => handlePointerMove(e, index)}
            onPointerDown={(e) => handlePointerDown(e, index)}
            onClick={(e) => handleClick(e, index)}
          >
            {/* Background Empty Star */}
            <span className="star empty">★</span>

            {/* Foreground Filled Star (clipped by width) */}
            <div className="star-fill-wrapper" style={{ width: `${fillPercentage}%` }}>
              <span className="star filled">★</span>
            </div>
          </div>
        );
      })}
      {!readonly && (
        <span className="star-value">
          {displayValue > 0 ? displayValue.toFixed(1) : ''}
        </span>
      )}
    </div>
  );
};