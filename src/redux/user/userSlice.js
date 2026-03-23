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
    UpdateUserStart: (state) => {
      state.loading = true;
    },

    UpdateUserSuccess: (state, action) => {
      state.currentUser = action.payload
      state.loading = false;
      state.error = null;
    },
    UpdateUserFailure: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },

    deleteUserStart: (state) => {
      state.loading = true;
    },

    deleteUserSuccess: (state) => {
      state.currentUser = null;
      state.loading = false;
      state.error = null;
    },

    deleteUserFailure: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },

    signOutUserStart: (state) => {
      state.loading = true;
    },

     signOutUserSuccess: (state) => {
      state.currentUser = null;
      state.loading = false;
      state.error = null;
    },

     signOutUserFailure: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    }
  },
});

export const
  { SignInStart,
    SignInSuccess,
    SignInFailure,
    UpdateUser,
    UpdateUserFailure,
    UpdateUserStart,
    UpdateUserSuccess,
    deleteUserStart,
    deleteUserSuccess,
    deleteUserFailure,
    signOutUserStart,
    signOutUserSuccess,
    signOutUserFailure
  } = userSlice.actions;

export default userSlice.reducer;