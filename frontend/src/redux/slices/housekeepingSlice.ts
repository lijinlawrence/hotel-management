import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { message } from 'antd';
import api from '../../utils/axios';
import { HousekeepingTask, HousekeepingState, ApiResponse } from '../../types';

// Initial state
const initialState: HousekeepingState = {
  tasks: [],
  currentTask: null,
  dailySchedule: [],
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
export const fetchTasks = createAsyncThunk(
  'housekeeping/fetchTasks',
  async (params: {
    page?: number;
    limit?: number;
    hotel?: string;
    room?: string;
    assignedTo?: string;
    taskType?: string;
    status?: string;
    priority?: string;
    scheduledDate?: string;
    sortBy?: string;
    sortOrder?: string;
  } = {}, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<HousekeepingTask[]>>('/housekeeping', { params });
      return {
        tasks: response.data.data || [],
        pagination: response.data.pagination || initialState.pagination,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch tasks');
    }
  }
);

export const fetchTaskById = createAsyncThunk(
  'housekeeping/fetchTaskById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<HousekeepingTask>>(`/housekeeping/${id}`);
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch task');
    }
  }
);

export const createTask = createAsyncThunk(
  'housekeeping/createTask',
  async (taskData: Partial<HousekeepingTask>, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiResponse<HousekeepingTask>>('/housekeeping', taskData);
      message.success('Task created successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create task');
    }
  }
);

export const updateTask = createAsyncThunk(
  'housekeeping/updateTask',
  async ({ id, data }: { id: string; data: Partial<HousekeepingTask> }, { rejectWithValue }) => {
    try {
      const response = await api.put<ApiResponse<HousekeepingTask>>(`/housekeeping/${id}`, data);
      message.success('Task updated successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update task');
    }
  }
);

export const deleteTask = createAsyncThunk(
  'housekeeping/deleteTask',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/housekeeping/${id}`);
      message.success('Task deleted successfully');
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete task');
    }
  }
);

export const startTask = createAsyncThunk(
  'housekeeping/startTask',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.patch<ApiResponse<HousekeepingTask>>(`/housekeeping/${id}/start`);
      message.success('Task started successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to start task');
    }
  }
);

export const completeTask = createAsyncThunk(
  'housekeeping/completeTask',
  async ({ id, completionData }: { id: string; completionData: any }, { rejectWithValue }) => {
    try {
      const response = await api.patch<ApiResponse<HousekeepingTask>>(`/housekeeping/${id}/complete`, completionData);
      message.success('Task completed successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to complete task');
    }
  }
);

export const assignTask = createAsyncThunk(
  'housekeeping/assignTask',
  async ({ id, assignedTo }: { id: string; assignedTo: string }, { rejectWithValue }) => {
    try {
      const response = await api.patch<ApiResponse<HousekeepingTask>>(`/housekeeping/${id}/assign`, { assignedTo });
      message.success('Task assigned successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to assign task');
    }
  }
);

export const updateTaskPriority = createAsyncThunk(
  'housekeeping/updateTaskPriority',
  async ({ id, priority }: { id: string; priority: string }, { rejectWithValue }) => {
    try {
      const response = await api.patch<ApiResponse<HousekeepingTask>>(`/housekeeping/${id}/priority`, { priority });
      message.success('Task priority updated successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update task priority');
    }
  }
);

export const getDailySchedule = createAsyncThunk(
  'housekeeping/getDailySchedule',
  async (params: { hotel: string; date?: string }, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<HousekeepingTask[]>>('/housekeeping/daily-schedule', { params });
      return response.data.data || [];
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch daily schedule');
    }
  }
);

export const getTaskStats = createAsyncThunk(
  'housekeeping/getTaskStats',
  async (params: { hotel: string; startDate: string; endDate: string }, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<any>>('/housekeeping/stats', { params });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch task stats');
    }
  }
);

// Housekeeping slice
const housekeepingSlice = createSlice({
  name: 'housekeeping',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentTask: (state, action: PayloadAction<HousekeepingTask | null>) => {
      state.currentTask = action.payload;
    },
    clearCurrentTask: (state) => {
      state.currentTask = null;
    },
    clearDailySchedule: (state) => {
      state.dailySchedule = [];
    },
    updateTaskInList: (state, action: PayloadAction<HousekeepingTask>) => {
      const index = state.tasks.findIndex(task => task.id === action.payload.id);
      if (index !== -1) {
        state.tasks[index] = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch tasks
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks = action.payload.tasks;
        state.pagination = action.payload.pagination;
        state.error = null;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch task by ID
    builder
      .addCase(fetchTaskById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTaskById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentTask = action.payload;
        state.error = null;
      })
      .addCase(fetchTaskById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create task
    builder
      .addCase(createTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks.unshift(action.payload);
        state.error = null;
      })
      .addCase(createTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update task
    builder
      .addCase(updateTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.tasks.findIndex(task => task.id === action.payload.id);
        if (index !== -1) {
          state.tasks[index] = action.payload;
        }
        if (state.currentTask?.id === action.payload.id) {
          state.currentTask = action.payload;
        }
        state.error = null;
      })
      .addCase(updateTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete task
    builder
      .addCase(deleteTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks = state.tasks.filter(task => task.id !== action.payload);
        if (state.currentTask?.id === action.payload) {
          state.currentTask = null;
        }
        state.error = null;
      })
      .addCase(deleteTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Start task
    builder
      .addCase(startTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(startTask.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.tasks.findIndex(task => task.id === action.payload.id);
        if (index !== -1) {
          state.tasks[index] = action.payload;
        }
        if (state.currentTask?.id === action.payload.id) {
          state.currentTask = action.payload;
        }
        state.error = null;
      })
      .addCase(startTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Complete task
    builder
      .addCase(completeTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(completeTask.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.tasks.findIndex(task => task.id === action.payload.id);
        if (index !== -1) {
          state.tasks[index] = action.payload;
        }
        if (state.currentTask?.id === action.payload.id) {
          state.currentTask = action.payload;
        }
        state.error = null;
      })
      .addCase(completeTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Assign task
    builder
      .addCase(assignTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(assignTask.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.tasks.findIndex(task => task.id === action.payload.id);
        if (index !== -1) {
          state.tasks[index] = action.payload;
        }
        if (state.currentTask?.id === action.payload.id) {
          state.currentTask = action.payload;
        }
        state.error = null;
      })
      .addCase(assignTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update task priority
    builder
      .addCase(updateTaskPriority.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateTaskPriority.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.tasks.findIndex(task => task.id === action.payload.id);
        if (index !== -1) {
          state.tasks[index] = action.payload;
        }
        if (state.currentTask?.id === action.payload.id) {
          state.currentTask = action.payload;
        }
        state.error = null;
      })
      .addCase(updateTaskPriority.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Get daily schedule
    builder
      .addCase(getDailySchedule.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getDailySchedule.fulfilled, (state, action) => {
        state.loading = false;
        state.dailySchedule = action.payload;
        state.error = null;
      })
      .addCase(getDailySchedule.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { 
  clearError, 
  setCurrentTask, 
  clearCurrentTask, 
  clearDailySchedule,
  updateTaskInList 
} = housekeepingSlice.actions;

export default housekeepingSlice.reducer;