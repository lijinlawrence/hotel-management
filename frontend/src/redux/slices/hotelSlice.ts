import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { message } from 'antd';
import api from '../../utils/axios';
import { Hotel, HotelState, ApiResponse } from '../../types';

// Initial state
const initialState: HotelState = {
  hotels: [],
  currentHotel: null,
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
export const fetchHotels = createAsyncThunk(
  'hotels/fetchHotels',
  async (params: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    starRating?: number;
    status?: string;
    sortBy?: string;
    sortOrder?: string;
  } = {}, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<Hotel[]>>('/hotels', { params });
      return {
        hotels: response.data.data || [],
        pagination: response.data.pagination || initialState.pagination,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch hotels');
    }
  }
);

export const fetchHotelById = createAsyncThunk(
  'hotels/fetchHotelById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<Hotel>>(`/hotels/${id}`);
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch hotel');
    }
  }
);

export const createHotel = createAsyncThunk(
  'hotels/createHotel',
  async (hotelData: Partial<Hotel>, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiResponse<Hotel>>('/hotels', hotelData);
      message.success('Hotel created successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create hotel');
    }
  }
);

export const updateHotel = createAsyncThunk(
  'hotels/updateHotel',
  async ({ id, data }: { id: string; data: Partial<Hotel> }, { rejectWithValue }) => {
    try {
      const response = await api.put<ApiResponse<Hotel>>(`/hotels/${id}`, data);
      message.success('Hotel updated successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update hotel');
    }
  }
);

export const deleteHotel = createAsyncThunk(
  'hotels/deleteHotel',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/hotels/${id}`);
      message.success('Hotel deleted successfully');
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete hotel');
    }
  }
);

export const getHotelStats = createAsyncThunk(
  'hotels/getHotelStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<any>>('/hotels/stats');
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch hotel stats');
    }
  }
);

export const uploadHotelImages = createAsyncThunk(
  'hotels/uploadHotelImages',
  async ({ id, images }: { id: string; images: FormData }, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiResponse<Hotel>>(`/hotels/${id}/images`, images, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      message.success('Images uploaded successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to upload images');
    }
  }
);

// Hotel slice
const hotelSlice = createSlice({
  name: 'hotels',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentHotel: (state, action: PayloadAction<Hotel | null>) => {
      state.currentHotel = action.payload;
    },
    clearCurrentHotel: (state) => {
      state.currentHotel = null;
    },
    updateHotelInList: (state, action: PayloadAction<Hotel>) => {
      const index = state.hotels.findIndex(hotel => hotel.id === action.payload.id);
      if (index !== -1) {
        state.hotels[index] = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch hotels
    builder
      .addCase(fetchHotels.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHotels.fulfilled, (state, action) => {
        state.loading = false;
        state.hotels = action.payload.hotels;
        state.pagination = action.payload.pagination;
        state.error = null;
      })
      .addCase(fetchHotels.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch hotel by ID
    builder
      .addCase(fetchHotelById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHotelById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentHotel = action.payload;
        state.error = null;
      })
      .addCase(fetchHotelById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create hotel
    builder
      .addCase(createHotel.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createHotel.fulfilled, (state, action) => {
        state.loading = false;
        state.hotels.unshift(action.payload);
        state.error = null;
      })
      .addCase(createHotel.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update hotel
    builder
      .addCase(updateHotel.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateHotel.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.hotels.findIndex(hotel => hotel.id === action.payload.id);
        if (index !== -1) {
          state.hotels[index] = action.payload;
        }
        if (state.currentHotel?.id === action.payload.id) {
          state.currentHotel = action.payload;
        }
        state.error = null;
      })
      .addCase(updateHotel.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete hotel
    builder
      .addCase(deleteHotel.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteHotel.fulfilled, (state, action) => {
        state.loading = false;
        state.hotels = state.hotels.filter(hotel => hotel.id !== action.payload);
        if (state.currentHotel?.id === action.payload) {
          state.currentHotel = null;
        }
        state.error = null;
      })
      .addCase(deleteHotel.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Upload hotel images
    builder
      .addCase(uploadHotelImages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(uploadHotelImages.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.hotels.findIndex(hotel => hotel.id === action.payload.id);
        if (index !== -1) {
          state.hotels[index] = action.payload;
        }
        if (state.currentHotel?.id === action.payload.id) {
          state.currentHotel = action.payload;
        }
        state.error = null;
      })
      .addCase(uploadHotelImages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { 
  clearError, 
  setCurrentHotel, 
  clearCurrentHotel, 
  updateHotelInList 
} = hotelSlice.actions;

export default hotelSlice.reducer;