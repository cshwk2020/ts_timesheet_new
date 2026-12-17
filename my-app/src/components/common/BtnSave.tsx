import React from 'react';
import './BtnSave.css';
import '../../index.css';
import '../../common.css';
import { Check, Loader2 } from 'lucide-react';

export interface BtnSaveProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isSaving?: boolean;
  savingLabel?: string;
}

export const BtnSave: React.FC<BtnSaveProps> = ({
  isSaving = false,
  savingLabel = 'Saving...',
  disabled,
  className = '',
  type = 'submit',
  children,
  ...rest
}) => {
  const classes = ['btn-save', className].filter(Boolean).join(' ');

  return (
    <button
      type={type}
      className={classes}
      disabled={isSaving || disabled}
      aria-busy={isSaving}
      {...rest}
    >


        <p className='util-vertical-center '> 
            {isSaving ? (
                <Loader2 size={16} className="nav-spinner-icon" /> 
            )
            : (<Check size={16} /> )
            }

            { children }
        </p>


      
 
       
    </button>
  );
};