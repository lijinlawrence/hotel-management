import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { message } from 'antd';
import api from '../../utils/axios';
import { Room, RoomState, ApiResponse } from '../../types';

// Initial state
const initialState: RoomState = {
  rooms: [],
  currentRoom: null,
  availableRooms: [],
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
export const fetchRooms = createAsyncThunk(
  'rooms/fetchRooms',
  async (params: {
    page?: number;
    limit?: number;
    hotel?: string;
    roomType?: string;
    status?: string;
    floor?: number;
    available?: boolean;
    checkIn?: string;
    checkOut?: string;
    sortBy?: string;
    sortOrder?: string;
  } = {}, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<Room[]>>('/rooms', { params });
      return {
        rooms: response.data.data || [],
        pagination: response.data.pagination || initialState.pagination,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch rooms');
    }
  }
);

export const fetchRoomById = createAsyncThunk(
  'rooms/fetchRoomById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<Room>>(`/rooms/${id}`);
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch room');
    }
  }
);

export const createRoom = createAsyncThunk(
  'rooms/createRoom',
  async (roomData: Partial<Room>, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiResponse<Room>>('/rooms', roomData);
      message.success('Room created successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create room');
    }
  }
);

export const updateRoom = createAsyncThunk(
  'rooms/updateRoom',
  async ({ id, data }: { id: string; data: Partial<Room> }, { rejectWithValue }) => {
    try {
      const response = await api.put<ApiResponse<Room>>(`/rooms/${id}`, data);
      message.success('Room updated successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update room');
    }
  }
);

export const deleteRoom = createAsyncThunk(
  'rooms/deleteRoom',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/rooms/${id}`);
      message.success('Room deleted successfully');
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete room');
    }
  }
);

export const checkRoomAvailability = createAsyncThunk(
  'rooms/checkAvailability',
  async (params: {
    hotel: string;
    checkIn: string;
    checkOut: string;
    roomType?: string;
  }, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<Room[]>>('/rooms/availability', { params });
      return response.data.data || [];
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to check availability');
    }
  }
);

export const updateRoomStatus = createAsyncThunk(
  'rooms/updateRoomStatus',
  async ({ id, status, notes }: { id: string; status: string; notes?: string }, { rejectWithValue }) => {
    try {
      const response = await api.patch<ApiResponse<Room>>(`/rooms/${id}/status`, { status, notes });
      message.success('Room status updated successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update room status');
    }
  }
);

export const addMaintenanceNote = createAsyncThunk(
  'rooms/addMaintenanceNote',
  async ({ id, note }: { id: string; note: string }, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiResponse<Room>>(`/rooms/${id}/maintenance`, { note });
      message.success('Maintenance note added successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add maintenance note');
    }
  }
);

// Room slice
const roomSlice = createSlice({
  name: 'rooms',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentRoom: (state, action: PayloadAction<Room | null>) => {
      state.currentRoom = action.payload;
    },
    clearCurrentRoom: (state) => {
      state.currentRoom = null;
    },
    clearAvailableRooms: (state) => {
      state.availableRooms = [];
    },
    updateRoomInList: (state, action: PayloadAction<Room>) => {
      const index = state.rooms.findIndex(room => room.id === action.payload.id);
      if (index !== -1) {
        state.rooms[index] = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch rooms
    builder
      .addCase(fetchRooms.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRooms.fulfilled, (state, action) => {
        state.loading = false;
        state.rooms = action.payload.rooms;
        state.pagination = action.payload.pagination;
        state.error = null;
      })
      .addCase(fetchRooms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch room by ID
    builder
      .addCase(fetchRoomById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRoomById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentRoom = action.payload;
        state.error = null;
      })
      .addCase(fetchRoomById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create room
    builder
      .addCase(createRoom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createRoom.fulfilled, (state, action) => {
        state.loading = false;
        state.rooms.unshift(action.payload);
        state.error = null;
      })
      .addCase(createRoom.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update room
    builder
      .addCase(updateRoom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateRoom.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.rooms.findIndex(room => room.id === action.payload.id);
        if (index !== -1) {
          state.rooms[index] = action.payload;
        }
        if (state.currentRoom?.id === action.payload.id) {
          state.currentRoom = action.payload;
        }
        state.error = null;
      })
      .addCase(updateRoom.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete room
    builder
      .addCase(deleteRoom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteRoom.fulfilled, (state, action) => {
        state.loading = false;
        state.rooms = state.rooms.filter(room => room.id !== action.payload);
        if (state.currentRoom?.id === action.payload) {
          state.currentRoom = null;
        }
        state.error = null;
      })
      .addCase(deleteRoom.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Check room availability
    builder
      .addCase(checkRoomAvailability.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(checkRoomAvailability.fulfilled, (state, action) => {
        state.loading = false;
        state.availableRooms = action.payload;
        state.error = null;
      })
      .addCase(checkRoomAvailability.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update room status
    builder
      .addCase(updateRoomStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateRoomStatus.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.rooms.findIndex(room => room.id === action.payload.id);
        if (index !== -1) {
          state.rooms[index] = action.payload;
        }
        if (state.currentRoom?.id === action.payload.id) {
          state.currentRoom = action.payload;
        }
        state.error = null;
      })
      .addCase(updateRoomStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Add maintenance note
    builder
      .addCase(addMaintenanceNote.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addMaintenanceNote.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.rooms.findIndex(room => room.id === action.payload.id);
        if (index !== -1) {
          state.rooms[index] = action.payload;
        }
        if (state.currentRoom?.id === action.payload.id) {
          state.currentRoom = action.payload;
        }
        state.error = null;
      })
      .addCase(addMaintenanceNote.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { 
  clearError, 
  setCurrentRoom, 
  clearCurrentRoom, 
  clearAvailableRooms,
  updateRoomInList 
} = roomSlice.actions;

export default roomSlice.reducer;