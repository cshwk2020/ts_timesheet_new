import type { UIState } from '../types';
import { SHOW_GLOBAL_OVERLAY, HIDE_GLOBAL_OVERLAY } from '../types';

const initialState: UIState = {  
                      isLoading: false, 
                      message: '', 
                      loadingContext: 'none',
                    };

export const uiReducer = (state = initialState, action: any): UIState => {
  switch (action.type) {
    case SHOW_GLOBAL_OVERLAY:
      return { 
        ...state,
        isLoading: true, 
        message: action.payload.message || '',
        loadingContext: action.payload.context || 'app-load',
      };
    case HIDE_GLOBAL_OVERLAY:
      return {  
                ...state,
                isLoading: false, 
                message: '',
                loadingContext: 'none', };
    default:
      return state;
  }
};