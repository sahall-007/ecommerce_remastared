import { createSlice } from '@reduxjs/toolkit';

const tokenFromStorage = localStorage.getItem('token');
const userFromStorage = (() => {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
})();

const isGuestFromStorage = userFromStorage?.isGuest === true;

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: userFromStorage || null,
    token: isGuestFromStorage ? null : (tokenFromStorage || null),
    isAuthenticated: !!tokenFromStorage && !isGuestFromStorage,
    isGuest: isGuestFromStorage,
  },
  reducers: {
    setCredentials: (state, action) => {
      const { user, token } = action.payload;
      state.user = user;
      state.token = token;
      state.isAuthenticated = !user?.isGuest;
      state.isGuest = user?.isGuest || false;
      if (token) {
        localStorage.setItem('token', token);
      } else {
        localStorage.removeItem('token');
      }
      localStorage.setItem('user', JSON.stringify(user));
    },
    setGuest: (state) => {
      state.user = { name: 'Guest', role: 'guest', isGuest: true };
      state.token = null;
      state.isAuthenticated = false;
      state.isGuest = true;
      localStorage.removeItem('token');
      localStorage.setItem('user', JSON.stringify(state.user));
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.isGuest = false;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      localStorage.setItem('user', JSON.stringify(state.user));
    },
  },
});

export const { setCredentials, setGuest, logout, updateUser } = authSlice.actions;
export default authSlice.reducer;

export const selectCurrentUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectIsGuest = (state) => state.auth.isGuest;
export const selectToken = (state) => state.auth.token;
