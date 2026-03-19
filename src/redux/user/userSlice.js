import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  currentUser: null,
  error: null,
  loading: false,
}

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    SignInStart: (state) => {
      state.loading = true;
    },
    SignInSuccess: (state, action) => {
      state.currentUser = action.payload;
      state.error = false
      state.error = null;
    },
    SignInFailure: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },

    UpdateUser: (state, action) => {
      state.currentUser = { ...state.currentUser, ...action.payload };
      state.error = null;
    },
  }
});

export const { SignInStart, SignInSuccess, SignInFailure, UpdateUser } = userSlice.actions;

export default userSlice.reducer;