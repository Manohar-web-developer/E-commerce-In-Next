import { createSlice } from '@reduxjs/toolkit';
import Cookies from 'js-cookie';

// Logged-in customer is kept in cookies so a refresh doesn't log them out
const getSavedUser = () => {
  try {
    return Cookies.get('customer_token') ? JSON.parse(Cookies.get('customer_user')) : null;
  } catch {
    return null;
  }
};

// Starts logged-out on server and client (no hydration mismatch); MainLayout calls restoreAuth() after mount
const initialState = {
  isAuthOpen: false,
  authMode: 'login', // 'login' | 'register' | 'forgot'
  user: null,
  isAuthenticated: false,
  authChecked: false, // true once cookies were read on the client
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    openAuthModal: (state, action) => {
      state.isAuthOpen = true;
      state.authMode = action.payload || 'login';
    },
    restoreAuth: (state) => {
      const user = getSavedUser();
      state.user = user;
      state.isAuthenticated = Boolean(user);
      state.authChecked = true;
    },
    closeAuthModal: (state) => {
      state.isAuthOpen = false;
    },
    setAuthMode: (state, action) => {
      state.authMode = action.payload;
    },
    // payload: { user, token }
    setAuthUser: (state, action) => {
      const { user, token } = action.payload || {};
      state.user = user || null;
      state.isAuthenticated = Boolean(user);
      state.isAuthOpen = false;
      if (token) Cookies.set('customer_token', token, { expires: 7 });
      if (user) Cookies.set('customer_user', JSON.stringify(user), { expires: 7 });
    },
    logoutUser: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      Cookies.remove('customer_token');
      Cookies.remove('customer_user');
    },
  },
});

export const {
  openAuthModal,
  restoreAuth,
  closeAuthModal,
  setAuthMode,
  setAuthUser,
  logoutUser,
} = authSlice.actions;

export default authSlice.reducer;
