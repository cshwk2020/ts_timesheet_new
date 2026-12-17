import React, { forwardRef } from 'react';
import './BtnYes.css';
import '../../index.css';
import '../../common.css';
 

export interface BtnYesProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
  isLoading: boolean;
}

/*
    no animation during loading, 
    external provide spinner
*/

export const BtnYes = forwardRef<HTMLButtonElement, BtnYesProps>(
  ({ label = 'Yes', isLoading = false, className = '', type = 'button', children, ...rest }, ref) => {
    const classes = ['confirm-modal-btn', 'confirm-modal-btn--yes', className]
      .filter(Boolean)
      .join(' ');
 
    return (
      <button ref={ref} type={type} className={classes} {...rest}>
        <p className='util-center '> 
        
        {/* (isLoading == true) && (<Loader2 size={16} className="nav-spinner-icon" />) */}
        
        {children ?? label}
        </p>
      </button>
    );
  }
);

BtnYes.displayName = 'BtnYes';