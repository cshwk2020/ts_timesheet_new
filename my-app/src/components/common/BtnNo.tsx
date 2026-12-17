import React from 'react';
import './BtnNo.css';

export interface BtnNoProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
}

export const BtnNo: React.FC<BtnNoProps> = ({
  label = 'No',
  className = '',
  type = 'button',
  children,
  ...rest
}) => {
  const classes = ['confirm-modal-btn', 'confirm-modal-btn--no', className]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} {...rest}>
      {children ?? label}
    </button>
  );
};