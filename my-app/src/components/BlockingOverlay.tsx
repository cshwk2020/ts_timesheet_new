import React from 'react';
import loadingCoffeeCupImg from '../assets/loading-coffee-cup.png';
//import coffeeCupIcon from '../assets/coffee_cup_icon.png';
import './BlockingOverlay.css';

interface Props {
  isLoading: boolean;
  text?: string;
}

export const BlockingOverlay: React.FC<Props> = ({ isLoading, text = 'Saving...' }) => {
  if (!isLoading) return null;

  return (
    <div
      className="blocking-overlay-backdrop"
      role="status"
      aria-live="polite"
      aria-label={text}
    >
      <div className="blocking-overlay-content">
        <div className="coffee-steam-stage">
          <div className="coffee-steam-streams" aria-hidden="true">
            <span className="coffee-steam-wisp coffee-steam-wisp-1" />
            <span className="coffee-steam-wisp coffee-steam-wisp-2" />
            <span className="coffee-steam-wisp coffee-steam-wisp-3" />
          </div>
          <img
            src={loadingCoffeeCupImg}
            alt=""
            aria-hidden="true"
            className="coffee-steam-cup"
          />
        </div>
        <span className="blocking-text">{text}</span>
      </div>
    </div>
  );
};