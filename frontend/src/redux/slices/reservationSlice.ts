import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { message } from 'antd';
import api from '../../utils/axios';
import { Reservation, ReservationState, ApiResponse } from '../../types';

// Initial state
const initialState: ReservationState = {
  reservations: [],
  currentReservation: null,
  todayArrivals: [],
  todayDepartures: [],
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  },
};

// Async thunks
export const fetchReservations = createAsyncThunk(
  'reservations/fetchReservations',
  async (params: {
    page?: number;
    limit?: number;
    hotel?: string;
    status?: string;
    source?: string;
    checkInDate?: string;
    checkOutDate?: string;
    guest?: string;
    sortBy?: string;
    sortOrder?: string;
  } = {}, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<Reservation[]>>('/reservations', { params });
      return {
        reservations: response.data.data || [],
        pagination: response.data.pagination || initialState.pagination,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch reservations');
    }
  }
);

export const fetchReservationById = createAsyncThunk(
  'reservations/fetchReservationById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<Reservation>>(`/reservations/${id}`);
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch reservation');
    }
  }
);

export const createReservation = createAsyncThunk(
  'reservations/createReservation',
  async (reservationData: Partial<Reservation>, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiResponse<Reservation>>('/reservations', reservationData);
      message.success('Reservation created successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create reservation');
    }
  }
);

export const updateReservation = createAsyncThunk(
  'reservations/updateReservation',
  async ({ id, data }: { id: string; data: Partial<Reservation> }, { rejectWithValue }) => {
    try {
      const response = await api.put<ApiResponse<Reservation>>(`/reservations/${id}`, data);
      message.success('Reservation updated successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update reservation');
    }
  }
);

export const cancelReservation = createAsyncThunk(
  'reservations/cancelReservation',
  async ({ id, reason }: { id: string; reason: string }, { rejectWithValue }) => {
    try {
      const response = await api.patch<ApiResponse<Reservation>>(`/reservations/${id}/cancel`, { reason });
      message.success('Reservation cancelled successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to cancel reservation');
    }
  }
);

export const checkInGuest = createAsyncThunk(
  'reservations/checkInGuest',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.patch<ApiResponse<Reservation>>(`/reservations/${id}/checkin`);
      message.success('Guest checked in successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to check in guest');
    }
  }
);

export const checkOutGuest = createAsyncThunk(
  'reservations/checkOutGuest',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.patch<ApiResponse<Reservation>>(`/reservations/${id}/checkout`);
      message.success('Guest checked out successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to check out guest');
    }
  }
);

export const addReservationService = createAsyncThunk(
  'reservations/addReservationService',
  async ({ id, service }: { id: string; service: any }, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiResponse<Reservation>>(`/reservations/${id}/services`, service);
      message.success('Service added successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add service');
    }
  }
);

export const fetchTodayArrivals = createAsyncThunk(
  'reservations/fetchTodayArrivals',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<Reservation[]>>('/reservations/arrivals/today');
      return response.data.data || [];
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch today arrivals');
    }
  }
);

export const fetchTodayDepartures = createAsyncThunk(
  'reservations/fetchTodayDepartures',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<Reservation[]>>('/reservations/departures/today');
      return response.data.data || [];
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch today departures');
    }
  }
);

export const getOccupancyRate = createAsyncThunk(
  'reservations/getOccupancyRate',
  async (params: { hotel: string; startDate: string; endDate: string }, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<any>>('/reservations/occupancy', { params });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch occupancy rate');
    }
  }
);

// Reservation slice
const reservationSlice = createSlice({
  name: 'reservations',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentReservation: (state, action: PayloadAction<Reservation | null>) => {
      state.currentReservation = action.payload;
    },
    clearCurrentReservation: (state) => {
      state.currentReservation = null;
    },
    updateReservationInList: (state, action: PayloadAction<Reservation>) => {
      const index = state.reservations.findIndex(reservation => reservation.id === action.payload.id);
      if (index !== -1) {
        state.reservations[index] = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch reservations
    builder
      .addCase(fetchReservations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReservations.fulfilled, (state, action) => {
        state.loading = false;
        state.reservations = action.payload.reservations;
        state.pagination = action.payload.pagination;
        state.error = null;
      })
      .addCase(fetchReservations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch reservation by ID
    builder
      .addCase(fetchReservationById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReservationById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentReservation = action.payload;
        state.error = null;
      })
      .addCase(fetchReservationById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create reservation
    builder
      .addCase(createReservation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createReservation.fulfilled, (state, action) => {
        state.loading = false;
        state.reservations.unshift(action.payload);
        state.error = null;
      })
      .addCase(createReservation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update reservation
    builder
      .addCase(updateReservation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateReservation.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.reservations.findIndex(reservation => reservation.id === action.payload.id);
        if (index !== -1) {
          state.reservations[index] = action.payload;
        }
        if (state.currentReservation?.id === action.payload.id) {
          state.currentReservation = action.payload;
        }
        state.error = null;
      })
      .addCase(updateReservation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Cancel reservation
    builder
      .addCase(cancelReservation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(cancelReservation.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.reservations.findIndex(reservation => reservation.id === action.payload.id);
        if (index !== -1) {
          state.reservations[index] = action.payload;
        }
        if (state.currentReservation?.id === action.payload.id) {
          state.currentReservation = action.payload;
        }
        state.error = null;
      })
      .addCase(cancelReservation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Check in guest
    builder
      .addCase(checkInGuest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(checkInGuest.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.reservations.findIndex(reservation => reservation.id === action.payload.id);
        if (index !== -1) {
          state.reservations[index] = action.payload;
        }
        if (state.currentReservation?.id === action.payload.id) {
          state.currentReservation = action.payload;
        }
        // Remove from today arrivals
        state.todayArrivals = state.todayArrivals.filter(arrival => arrival.id !== action.payload.id);
        state.error = null;
      })
      .addCase(checkInGuest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Check out guest
    builder
      .addCase(checkOutGuest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(checkOutGuest.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.reservations.findIndex(reservation => reservation.id === action.payload.id);
        if (index !== -1) {
          state.reservations[index] = action.payload;
        }
        if (state.currentReservation?.id === action.payload.id) {
          state.currentReservation = action.payload;
        }
        // Remove from today departures
        state.todayDepartures = state.todayDepartures.filter(departure => departure.id !== action.payload.id);
        state.error = null;
      })
      .addCase(checkOutGuest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Add reservation service
    builder
      .addCase(addReservationService.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addReservationService.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.reservations.findIndex(reservation => reservation.id === action.payload.id);
        if (index !== -1) {
          state.reservations[index] = action.payload;
        }
        if (state.currentReservation?.id === action.payload.id) {
          state.currentReservation = action.payload;
        }
        state.error = null;
      })
      .addCase(addReservationService.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch today arrivals
    builder
      .addCase(fetchTodayArrivals.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTodayArrivals.fulfilled, (state, action) => {
        state.loading = false;
        state.todayArrivals = action.payload;
        state.error = null;
      })
      .addCase(fetchTodayArrivals.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch today departures
    builder
      .addCase(fetchTodayDepartures.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTodayDepartures.fulfilled, (state, action) => {
        state.loading = false;
        state.todayDepartures = action.payload;
        state.error = null;
      })
      .addCase(fetchTodayDepartures.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { 
  clearError, 
  setCurrentReservation, 
  clearCurrentReservation, 
  updateReservationInList 
} = reservationSlice.actions;

export default reservationSlice.reducer;