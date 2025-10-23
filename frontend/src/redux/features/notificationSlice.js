import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    notifications: [],
    unreadCount: 0
};

const notificationSlice = createSlice({
    name: 'notification',
    initialState,
    reducers: {
        addNotification: (state, action) => {
            state.notifications.unshift({
                id: Date.now(),
                ...action.payload,
                read: false,
                timestamp: new Date().toISOString()
            });
            state.unreadCount += 1;
        },
        markAsRead: (state, action) => {
            const notification = state.notifications.find(n => n.id === action.payload);
            if (notification && !notification.read) {
                notification.read = true;
                state.unreadCount -= 1;
            }
        },
        markAllAsRead: (state) => {
            state.notifications.forEach(n => n.read = true);
            state.unreadCount = 0;
        },
        removeNotification: (state, action) => {
            const index = state.notifications.findIndex(n => n.id === action.payload);
            if (index !== -1) {
                if (!state.notifications[index].read) {
                    state.unreadCount -= 1;
                }
                state.notifications.splice(index, 1);
            }
        },
        clearNotifications: (state) => {
            state.notifications = [];
            state.unreadCount = 0;
        }
    }
});

export const {
    addNotification,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearNotifications
} = notificationSlice.actions;

export default notificationSlice.reducer;

// Selectors
export const selectNotifications = (state) => state.notification.notifications;
export const selectUnreadCount = (state) => state.notification.unreadCount;
export const selectUnreadNotifications = (state) =>
    state.notification.notifications.filter(n => !n.read);