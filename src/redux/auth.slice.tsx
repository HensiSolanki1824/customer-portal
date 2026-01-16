import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import { getUser } from '../services/AuthService';

import { setAppearance } from './basic.slice';

interface AuthState {
  isAuthenticated: boolean;
  isUpdateProfile: boolean;
  currentUser: any;
  isMainUser: boolean;
  loader: boolean;
  timezone: string;
  shouldRedirectToLogin: boolean;
}

const initialState: AuthState = {
  isAuthenticated: false,
  isUpdateProfile: false,
  currentUser: null,
  isMainUser: false,
  loader: true,
  timezone: 'UTC',
  shouldRedirectToLogin: false,
};

// Async thunk for getting user data
export const fetchUserData = createAsyncThunk(
  'auth/fetchUser',
  async (_, { dispatch }) => {
    const response = await getUser();

    // Dispatch appearance data if available
    if (response?.data?.organization?.appearance) {
      dispatch(setAppearance(response.data.organization.appearance));
    }

    return response;
  }
);

// Async thunk for reloading user data
export const reloadUserData = createAsyncThunk(
  'auth/reloadUser',
  async (_, { dispatch }) => {
    const response = await getUser();

    // Dispatch appearance data if available
    if (response?.data?.organization?.appearance) {
      dispatch(setAppearance(response.data.organization.appearance));
    }

    return response;
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setIsAuthenticated: (state, action) => {
      state.isAuthenticated = action.payload;
    },
    setIsUpdateProfile: (state, action) => {
      state.isUpdateProfile = action.payload;
    },
    setCurrentUser: (state, action) => {
      state.currentUser = action.payload;
    },
    setLoader: (state, action) => {
      state.loader = action.payload;
    },
    setTimezone: (state, action) => {
      state.timezone = action.payload;
    },
    resetAuth: (state) => {
      state.loader = false;
      state.isAuthenticated = false;
      state.isUpdateProfile = false;
      state.currentUser = null;
      state.timezone = 'UTC';
      state.shouldRedirectToLogin = false;
      state.isMainUser = false;
    },
    clearRedirectToLogin: (state) => {
      state.shouldRedirectToLogin = false;
    },
    setUpdateOrganizationInfo: (state, action) => {
      state.currentUser = {
        ...state.currentUser,
        organization: { ...state.currentUser?.organization, ...action.payload },
      };
    },
  },
  extraReducers: (builder) => {
    builder
      // Handle fetchUserData
      .addCase(fetchUserData.fulfilled, (state, action) => {
        if (action.payload?.data) {
          if (!action.payload.data.isActive) {
            localStorage.removeItem('token');
            localStorage.removeItem('code');
            localStorage.removeItem('user');
            localStorage.removeItem('isMainUser');
            localStorage.removeItem('isUpdateProfile');
            localStorage.removeItem('timezone');
            state.isAuthenticated = false;
            state.shouldRedirectToLogin = true;
          } else {
            state.currentUser = action.payload.data;

            state.isAuthenticated = true;
            state.timezone =
              action.payload.data?.organization?.timezone || 'UTC';
          }
        }
        state.isUpdateProfile = false;
        state.loader = false;
      })
      .addCase(fetchUserData.rejected, (state) => {
        state.loader = false;
        state.isAuthenticated = false;
        state.isUpdateProfile = false;
      })
      // Handle reloadUserData
      .addCase(reloadUserData.fulfilled, (state, action) => {
        if (action.payload?.data) {
          state.currentUser = action.payload.data;
          state.isAuthenticated = true;
        }
        state.isUpdateProfile = false;
      });
  },
});

export const {
  setIsAuthenticated,
  setIsUpdateProfile,
  setCurrentUser,
  setLoader,
  resetAuth,
  setTimezone,
  clearRedirectToLogin,
  setUpdateOrganizationInfo,
} = authSlice.actions;

export default authSlice.reducer;
