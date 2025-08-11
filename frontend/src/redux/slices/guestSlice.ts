import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { message } from 'antd';
import api from '../../utils/axios';
import { Guest, GuestState, ApiResponse } from '../../types';

// Initial state
const initialState: GuestState = {
  guests: [],
  currentGuest: null,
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
export const fetchGuests = createAsyncThunk(
  'guests/fetchGuests',
  async (params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    vipLevel?: string;
    nationality?: string;
    sortBy?: string;
    sortOrder?: string;
  } = {}, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<Guest[]>>('/guests', { params });
      return {
        guests: response.data.data || [],
        pagination: response.data.pagination || initialState.pagination,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch guests');
    }
  }
);

export const fetchGuestById = createAsyncThunk(
  'guests/fetchGuestById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<Guest>>(`/guests/${id}`);
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch guest');
    }
  }
);

export const createGuest = createAsyncThunk(
  'guests/createGuest',
  async (guestData: Partial<Guest>, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiResponse<Guest>>('/guests', guestData);
      message.success('Guest created successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create guest');
    }
  }
);

export const updateGuest = createAsyncThunk(
  'guests/updateGuest',
  async ({ id, data }: { id: string; data: Partial<Guest> }, { rejectWithValue }) => {
    try {
      const response = await api.put<ApiResponse<Guest>>(`/guests/${id}`, data);
      message.success('Guest updated successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update guest');
    }
  }
);

export const deleteGuest = createAsyncThunk(
  'guests/deleteGuest',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/guests/${id}`);
      message.success('Guest deleted successfully');
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete guest');
    }
  }
);

export const searchGuests = createAsyncThunk(
  'guests/searchGuests',
  async (query: string, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<Guest[]>>('/guests/search', { 
        params: { q: query, limit: 10 } 
      });
      return response.data.data || [];
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to search guests');
    }
  }
);

export const addGuestNote = createAsyncThunk(
  'guests/addGuestNote',
  async ({ id, note, isPrivate }: { id: string; note: string; isPrivate?: boolean }, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiResponse<Guest>>(`/guests/${id}/notes`, { note, isPrivate });
      message.success('Note added successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add note');
    }
  }
);

export const updateGuestPreferences = createAsyncThunk(
  'guests/updateGuestPreferences',
  async ({ id, preferences }: { id: string; preferences: any }, { rejectWithValue }) => {
    try {
      const response = await api.put<ApiResponse<Guest>>(`/guests/${id}/preferences`, preferences);
      message.success('Preferences updated successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update preferences');
    }
  }
);

export const getGuestStats = createAsyncThunk(
  'guests/getGuestStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<any>>('/guests/stats');
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch guest stats');
    }
  }
);

export const updateGuestStats = createAsyncThunk(
  'guests/updateGuestStats',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiResponse<Guest>>(`/guests/${id}/update-stats`);
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update guest stats');
    }
  }
);

// Guest slice
const guestSlice = createSlice({
  name: 'guests',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentGuest: (state, action: PayloadAction<Guest | null>) => {
      state.currentGuest = action.payload;
    },
    clearCurrentGuest: (state) => {
      state.currentGuest = null;
    },
    updateGuestInList: (state, action: PayloadAction<Guest>) => {
      const index = state.guests.findIndex(guest => guest.id === action.payload.id);
      if (index !== -1) {
        state.guests[index] = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch guests
    builder
      .addCase(fetchGuests.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchGuests.fulfilled, (state, action) => {
        state.loading = false;
        state.guests = action.payload.guests;
        state.pagination = action.payload.pagination;
        state.error = null;
      })
      .addCase(fetchGuests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch guest by ID
    builder
      .addCase(fetchGuestById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchGuestById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentGuest = action.payload;
        state.error = null;
      })
      .addCase(fetchGuestById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create guest
    builder
      .addCase(createGuest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createGuest.fulfilled, (state, action) => {
        state.loading = false;
        state.guests.unshift(action.payload);
        state.error = null;
      })
      .addCase(createGuest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update guest
    builder
      .addCase(updateGuest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateGuest.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.guests.findIndex(guest => guest.id === action.payload.id);
        if (index !== -1) {
          state.guests[index] = action.payload;
        }
        if (state.currentGuest?.id === action.payload.id) {
          state.currentGuest = action.payload;
        }
        state.error = null;
      })
      .addCase(updateGuest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete guest
    builder
      .addCase(deleteGuest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteGuest.fulfilled, (state, action) => {
        state.loading = false;
        state.guests = state.guests.filter(guest => guest.id !== action.payload);
        if (state.currentGuest?.id === action.payload) {
          state.currentGuest = null;
        }
        state.error = null;
      })
      .addCase(deleteGuest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Add guest note
    builder
      .addCase(addGuestNote.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addGuestNote.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.guests.findIndex(guest => guest.id === action.payload.id);
        if (index !== -1) {
          state.guests[index] = action.payload;
        }
        if (state.currentGuest?.id === action.payload.id) {
          state.currentGuest = action.payload;
        }
        state.error = null;
      })
      .addCase(addGuestNote.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update guest preferences
    builder
      .addCase(updateGuestPreferences.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateGuestPreferences.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.guests.findIndex(guest => guest.id === action.payload.id);
        if (index !== -1) {
          state.guests[index] = action.payload;
        }
        if (state.currentGuest?.id === action.payload.id) {
          state.currentGuest = action.payload;
        }
        state.error = null;
      })
      .addCase(updateGuestPreferences.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update guest stats
    builder
      .addCase(updateGuestStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateGuestStats.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.guests.findIndex(guest => guest.id === action.payload.id);
        if (index !== -1) {
          state.guests[index] = action.payload;
        }
        if (state.currentGuest?.id === action.payload.id) {
          state.currentGuest = action.payload;
        }
        state.error = null;
      })
      .addCase(updateGuestStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { 
  clearError, 
  setCurrentGuest, 
  clearCurrentGuest, 
  updateGuestInList 
} = guestSlice.actions;

export default guestSlice.reducer;