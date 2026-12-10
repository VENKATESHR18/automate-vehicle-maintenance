
import { configureStore } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
} from 'redux-persist';

import vehicleReducer from './tempSlice';

// Custom localStorage adapter
const storage = {
  getItem: (key) => {
    return Promise.resolve(localStorage.getItem(key));
  },

  setItem: (key, value) => {
    localStorage.setItem(key, value);
    return Promise.resolve(value);
  },

  removeItem: (key) => {
    localStorage.removeItem(key);
    return Promise.resolve();
  },
};

const persistConfig = {
  key: 'automate-root',
  storage,
};

const persistedVehicleReducer = persistReducer(
  persistConfig,
  vehicleReducer
);

export const store = configureStore({
  reducer: {
    vehicles: persistedVehicleReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          'persist/PERSIST',
          'persist/REHYDRATE',
          'persist/REGISTER',
          'persist/FLUSH',
          'persist/PAUSE',
          'persist/PURGE',
          'persist/UPDATE',
        ],
      },
    }),
});

export const persistor = persistStore(store);
