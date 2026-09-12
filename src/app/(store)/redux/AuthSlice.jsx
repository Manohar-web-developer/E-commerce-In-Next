import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isAuthOpen: false,
  authMode: 'login', // 'login' | 'register' | 'forgot'
  user: null,
  isAuthenticated: false,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    openAuthModal: (state, action) => {
      state.isAuthOpen = true;
      state.authMode = action.payload || 'login';
    },
    closeAuthModal: (state) => {
      state.isAuthOpen = false;
    },
    setAuthMode: (state, action) => {
      state.authMode = action.payload;
    },
    setAuthUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.isAuthOpen = false;
    },
    logoutUser: (state) => {
      state.user = null;
      state.isAuthenticated = false;
    },
  },
});

export const {
  openAuthModal,
  closeAuthModal,
  setAuthMode,
  setAuthUser,
  logoutUser,
} = authSlice.actions;

export default authSlice.reducer;
