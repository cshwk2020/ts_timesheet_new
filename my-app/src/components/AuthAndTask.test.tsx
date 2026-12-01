import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { describe, beforeEach, it, expect } from 'vitest';
import rootReducer from '../reducers';
import { AuthGate } from './AuthGate';
import CalendarMain from './CalendarMain';
import { overlayMiddleware } from '../middleware/overlayMiddleware'; // adjust path if needed

describe('CalendarMain Auth Integration Flow', () => {
  let store: any;

  beforeEach(() => {
    store = configureStore({
      reducer: rootReducer,
      preloadedState: {
        auth: {
          user: null,
          token: null,
          isLoading: false,
          error: null,
        },
      } as any,
      middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
          serializableCheck: {
            ignoredActions: ['SHOW_DIALOG'],
            ignoredPaths: ['dialog.onConfirm'],
          },
        }).concat(overlayMiddleware),
    });
    localStorage.clear();
  });

  it(
    'gates CalendarMain behind Login, submits credentials to real prod URL, and renders CalendarMain',
    async () => {
      const username = import.meta.env.VITE_TEST_USERNAME ?? 'testuser';
      const password = import.meta.env.VITE_TEST_PASSWORD ?? 'password123';

      const { container } = render(
        <Provider store={store}>
          <AuthGate>
            <div className="App">
              <CalendarMain />
            </div>
          </AuthGate>
        </Provider>
      );

      // 1. Before login: Login form shows and CalendarMain is not in the DOM
      expect(screen.getByText(/time sheet login/i)).toBeInTheDocument();
      expect(screen.queryByTestId('calendar-main')).not.toBeInTheDocument();

      // 2. Fill username & password, then click the login submit button
      const usernameInput = container.querySelector('input[type="text"]') as HTMLInputElement;
      const passwordInput = container.querySelector('input[type="password"]') as HTMLInputElement;
      const submitButton = screen.getByRole('button', { name: /log in/i });
      const user = userEvent.setup();

      console.log(`DEBUG...test...0...`);
      await user.type(usernameInput, username);
      console.log(`DEBUG...test...1...`, usernameInput.value);
      await user.type(passwordInput, password);
      console.log(`DEBUG...test...2...`, passwordInput.value);
      await user.click(submitButton);
      console.log(`DEBUG...test...3...`, submitButton.textContent);

      // 3. Wait for CalendarMain after login succeeds (or fail fast if login shows an error)
      await waitFor(
        () => {
          const errorEl = container.querySelector('.login-error');
          if (errorEl?.textContent) {
            throw new Error(`Login failed in UI: ${errorEl.textContent}`);
          }
          expect(screen.getByTestId('calendar-main')).toBeInTheDocument();
        },
        { timeout: 12000 }
      );
    },
    15000
  );
});