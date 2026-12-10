
import { createSlice, nanoid } from '@reduxjs/toolkit';

const initialState = {
  vehicles: [],
  serviceLogs: [],
  fuelLogs: [],
  reminders: [],
};

const vehicleSlice = createSlice({
  name: 'vehicles',
  initialState,

  reducers: {
    // Vehicle actions
    addVehicle: {
      reducer: (state, action) => {
        state.vehicles.push(action.payload);
      },
      prepare: (vehicle) => ({
        payload: { ...vehicle, id: nanoid() },
      }),
    },

    updateVehicle: (state, action) => {
      const index = state.vehicles.findIndex(
        (vehicle) => vehicle.id === action.payload.id
      );

      if (index !== -1) {
        state.vehicles[index] = action.payload;
      }
    },

    deleteVehicle: (state, action) => {
      state.vehicles = state.vehicles.filter(
        (vehicle) => vehicle.id !== action.payload
      );
    },

    // Maintenance actions
    addServiceLog: {
      reducer: (state, action) => {
        state.serviceLogs.push(action.payload);
      },
      prepare: (log) => ({
        payload: { ...log, id: nanoid() },
      }),
    },

    updateServiceLog: (state, action) => {
      const index = state.serviceLogs.findIndex(
        (log) => log.id === action.payload.id
      );

      if (index !== -1) {
        state.serviceLogs[index] = action.payload;
      }
    },

    deleteServiceLog: (state, action) => {
      state.serviceLogs = state.serviceLogs.filter(
        (log) => log.id !== action.payload
      );
    },

    // Fuel actions
    addFuelLog: {
      reducer: (state, action) => {
        state.fuelLogs.push(action.payload);
      },
      prepare: (log) => ({
        payload: { ...log, id: nanoid() },
      }),
    },

    updateFuelLog: (state, action) => {
      const index = state.fuelLogs.findIndex(
        (log) => log.id === action.payload.id
      );

      if (index !== -1) {
        state.fuelLogs[index] = action.payload;
      }
    },

    deleteFuelLog: (state, action) => {
      state.fuelLogs = state.fuelLogs.filter(
        (log) => log.id !== action.payload
      );
    },

    // Reminder actions
    addReminder: {
      reducer: (state, action) => {
        state.reminders.push(action.payload);
      },
      prepare: (reminder) => ({
        payload: {
          ...reminder,
          id: nanoid(),
          completed: false,
        },
      }),
    },

    updateReminder: (state, action) => {
      const index = state.reminders.findIndex(
        (reminder) => reminder.id === action.payload.id
      );

      if (index !== -1) {
        state.reminders[index] = action.payload;
      }
    },

    deleteReminder: (state, action) => {
      state.reminders = state.reminders.filter(
        (reminder) => reminder.id !== action.payload
      );
    },

    toggleReminder: (state, action) => {
      const reminder = state.reminders.find(
        (item) => item.id === action.payload
      );

      if (reminder) {
        reminder.completed = !reminder.completed;
      }
    },
  },
});

export const {
  addVehicle,
  updateVehicle,
  deleteVehicle,
  addServiceLog,
  updateServiceLog,
  deleteServiceLog,
  addFuelLog,
  updateFuelLog,
  deleteFuelLog,
  addReminder,
  updateReminder,
  deleteReminder,
  toggleReminder,
} = vehicleSlice.actions;

export default vehicleSlice.reducer;
