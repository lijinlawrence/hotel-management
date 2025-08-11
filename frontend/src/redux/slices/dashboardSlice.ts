import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/axios';
import { DashboardStats, DashboardState, ApiResponse } from '../../types';

// Initial state
const initialState: DashboardState = {
  stats: null,
  loading: false,
  error: null,
};

// Async thunks
export const fetchDashboardStats = createAsyncThunk(
  'dashboard/fetchDashboardStats',
  async (hotel?: string, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<DashboardStats>>('/reports/dashboard', { 
        params: { hotel } 
      });
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch dashboard stats');
    }
  }
);

export const fetchOccupancyReport = createAsyncThunk(
  'dashboard/fetchOccupancyReport',
  async (params: {
    hotel?: string;
    startDate: string;
    endDate: string;
    groupBy?: string;
  }, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<any>>('/reports/occupancy', { params });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch occupancy report');
    }
  }
);

export const fetchRevenueReport = createAsyncThunk(
  'dashboard/fetchRevenueReport',
  async (params: {
    hotel?: string;
    startDate: string;
    endDate: string;
    groupBy?: string;
  }, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<any>>('/reports/revenue', { params });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch revenue report');
    }
  }
);

export const fetchGuestReport = createAsyncThunk(
  'dashboard/fetchGuestReport',
  async (params: {
    startDate?: string;
    endDate?: string;
  } = {}, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<any>>('/reports/guests', { params });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch guest report');
    }
  }
);

export const fetchRoomStatusReport = createAsyncThunk(
  'dashboard/fetchRoomStatusReport',
  async (hotel?: string, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<any>>('/reports/room-status', { 
        params: { hotel } 
      });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch room status report');
    }
  }
);

export const fetchHousekeepingReport = createAsyncThunk(
  'dashboard/fetchHousekeepingReport',
  async (params: {
    hotel?: string;
    startDate: string;
    endDate: string;
  }, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<any>>('/reports/housekeeping', { params });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch housekeeping report');
    }
  }
);

export const fetchInventoryReport = createAsyncThunk(
  'dashboard/fetchInventoryReport',
  async (hotel?: string, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<any>>('/reports/inventory', { 
        params: { hotel } 
      });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch inventory report');
    }
  }
);

export const fetchStaffPerformanceReport = createAsyncThunk(
  'dashboard/fetchStaffPerformanceReport',
  async (params: {
    hotel?: string;
    startDate: string;
    endDate: string;
  }, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<any>>('/reports/staff-performance', { params });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch staff performance report');
    }
  }
);

export const exportReport = createAsyncThunk(
  'dashboard/exportReport',
  async (params: {
    reportType: string;
    format?: string;
    [key: string]: any;
  }, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiResponse<any>>('/reports/export', params);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to export report');
    }
  }
);

// Dashboard slice
const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearStats: (state) => {
      state.stats = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch dashboard stats
    builder
      .addCase(fetchDashboardStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
        state.error = null;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Other report actions can be handled similarly
    // For now, they don't update the main dashboard state
    // but could be used to update specific report data if needed
  },
});

export const { clearError, clearStats } = dashboardSlice.actions;
export default dashboardSlice.reducer;