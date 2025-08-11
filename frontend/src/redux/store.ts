import { configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';

// Import all slices
import authSlice from './slices/authSlice';
import hotelSlice from './slices/hotelSlice';
import roomSlice from './slices/roomSlice';
import guestSlice from './slices/guestSlice';
import reservationSlice from './slices/reservationSlice';
import userSlice from './slices/userSlice';
import billingSlice from './slices/billingSlice';
import housekeepingSlice from './slices/housekeepingSlice';
import inventorySlice from './slices/inventorySlice';
import dashboardSlice from './slices/dashboardSlice';

// Configure store
export const store = configureStore({
  reducer: {
    auth: authSlice,
    hotels: hotelSlice,
    rooms: roomSlice,
    guests: guestSlice,
    reservations: reservationSlice,
    users: userSlice,
    billing: billingSlice,
    housekeeping: housekeepingSlice,
    inventory: inventorySlice,
    dashboard: dashboardSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
  devTools: import.meta.env.NODE_ENV !== 'production',
});

// Export types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Export typed hooks
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export default store;