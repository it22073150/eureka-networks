import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { userApi } from './features/userSlice.js';
import { ticketApi } from './features/ticketSlice.js';
import { uploadApi } from './features/uploadSlice.js';
import { feedbackApi } from './features/feedbackSlice.js';
import { analyticsApi } from './features/analyticsSlice.js';
import authReducer from './features/authSlice.js';
import notificationReducer from './features/notificationSlice.js';

const store = configureStore({
  reducer: {
    // RTK Query reducers
    [userApi.reducerPath]: userApi.reducer,
    [ticketApi.reducerPath]: ticketApi.reducer,
    [uploadApi.reducerPath]: uploadApi.reducer,
    [feedbackApi.reducerPath]: feedbackApi.reducer,
    [analyticsApi.reducerPath]: analyticsApi.reducer,

    // Regular reducers
    auth: authReducer,
    notification: notificationReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(userApi.middleware)
      .concat(ticketApi.middleware)
      .concat(uploadApi.middleware)
      .concat(feedbackApi.middleware)
      .concat(analyticsApi.middleware)
});

// Enable refetchOnFocus and refetchOnReconnect behaviors
setupListeners(store.dispatch);

export default store;