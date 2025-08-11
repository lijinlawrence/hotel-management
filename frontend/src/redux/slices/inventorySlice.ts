import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { message } from 'antd';
import api from '../../utils/axios';
import { InventoryItem, InventoryState, ApiResponse } from '../../types';

// Initial state
const initialState: InventoryState = {
  items: [],
  currentItem: null,
  lowStockItems: [],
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
export const fetchInventoryItems = createAsyncThunk(
  'inventory/fetchInventoryItems',
  async (params: {
    page?: number;
    limit?: number;
    hotel?: string;
    category?: string;
    status?: string;
    search?: string;
    lowStock?: boolean;
    sortBy?: string;
    sortOrder?: string;
  } = {}, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<InventoryItem[]>>('/inventory', { params });
      return {
        items: response.data.data || [],
        pagination: response.data.pagination || initialState.pagination,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch inventory items');
    }
  }
);

export const fetchInventoryItemById = createAsyncThunk(
  'inventory/fetchInventoryItemById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<InventoryItem>>(`/inventory/${id}`);
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch inventory item');
    }
  }
);

export const createInventoryItem = createAsyncThunk(
  'inventory/createInventoryItem',
  async (itemData: Partial<InventoryItem>, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiResponse<InventoryItem>>('/inventory', itemData);
      message.success('Inventory item created successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create inventory item');
    }
  }
);

export const updateInventoryItem = createAsyncThunk(
  'inventory/updateInventoryItem',
  async ({ id, data }: { id: string; data: Partial<InventoryItem> }, { rejectWithValue }) => {
    try {
      const response = await api.put<ApiResponse<InventoryItem>>(`/inventory/${id}`, data);
      message.success('Inventory item updated successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update inventory item');
    }
  }
);

export const deleteInventoryItem = createAsyncThunk(
  'inventory/deleteInventoryItem',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/inventory/${id}`);
      message.success('Inventory item deleted successfully');
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete inventory item');
    }
  }
);

export const addStock = createAsyncThunk(
  'inventory/addStock',
  async ({ id, stockData }: { id: string; stockData: any }, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiResponse<InventoryItem>>(`/inventory/${id}/add-stock`, stockData);
      message.success('Stock added successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add stock');
    }
  }
);

export const consumeStock = createAsyncThunk(
  'inventory/consumeStock',
  async ({ id, stockData }: { id: string; stockData: any }, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiResponse<InventoryItem>>(`/inventory/${id}/consume-stock`, stockData);
      message.success('Stock consumed successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to consume stock');
    }
  }
);

export const adjustStock = createAsyncThunk(
  'inventory/adjustStock',
  async ({ id, adjustmentData }: { id: string; adjustmentData: any }, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiResponse<InventoryItem>>(`/inventory/${id}/adjust-stock`, adjustmentData);
      message.success('Stock adjusted successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to adjust stock');
    }
  }
);

export const getLowStockItems = createAsyncThunk(
  'inventory/getLowStockItems',
  async (hotel: string, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<InventoryItem[]>>('/inventory/low-stock', { 
        params: { hotel } 
      });
      return response.data.data || [];
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch low stock items');
    }
  }
);

export const getInventoryValueByCategory = createAsyncThunk(
  'inventory/getInventoryValueByCategory',
  async (hotel: string, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<any>>('/inventory/value-by-category', { 
        params: { hotel } 
      });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch inventory value by category');
    }
  }
);

export const acknowledgeAlert = createAsyncThunk(
  'inventory/acknowledgeAlert',
  async ({ itemId, alertId }: { itemId: string; alertId: string }, { rejectWithValue }) => {
    try {
      const response = await api.patch<ApiResponse<InventoryItem>>(`/inventory/${itemId}/alerts/${alertId}/acknowledge`);
      message.success('Alert acknowledged successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to acknowledge alert');
    }
  }
);

// Inventory slice
const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentItem: (state, action: PayloadAction<InventoryItem | null>) => {
      state.currentItem = action.payload;
    },
    clearCurrentItem: (state) => {
      state.currentItem = null;
    },
    clearLowStockItems: (state) => {
      state.lowStockItems = [];
    },
    updateItemInList: (state, action: PayloadAction<InventoryItem>) => {
      const index = state.items.findIndex(item => item.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch inventory items
    builder
      .addCase(fetchInventoryItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInventoryItems.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.pagination = action.payload.pagination;
        state.error = null;
      })
      .addCase(fetchInventoryItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch inventory item by ID
    builder
      .addCase(fetchInventoryItemById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInventoryItemById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentItem = action.payload;
        state.error = null;
      })
      .addCase(fetchInventoryItemById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create inventory item
    builder
      .addCase(createInventoryItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createInventoryItem.fulfilled, (state, action) => {
        state.loading = false;
        state.items.unshift(action.payload);
        state.error = null;
      })
      .addCase(createInventoryItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update inventory item
    builder
      .addCase(updateInventoryItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateInventoryItem.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex(item => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        if (state.currentItem?.id === action.payload.id) {
          state.currentItem = action.payload;
        }
        state.error = null;
      })
      .addCase(updateInventoryItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete inventory item
    builder
      .addCase(deleteInventoryItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteInventoryItem.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter(item => item.id !== action.payload);
        if (state.currentItem?.id === action.payload) {
          state.currentItem = null;
        }
        state.error = null;
      })
      .addCase(deleteInventoryItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Add stock
    builder
      .addCase(addStock.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addStock.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex(item => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        if (state.currentItem?.id === action.payload.id) {
          state.currentItem = action.payload;
        }
        state.error = null;
      })
      .addCase(addStock.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Consume stock
    builder
      .addCase(consumeStock.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(consumeStock.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex(item => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        if (state.currentItem?.id === action.payload.id) {
          state.currentItem = action.payload;
        }
        state.error = null;
      })
      .addCase(consumeStock.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Adjust stock
    builder
      .addCase(adjustStock.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(adjustStock.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex(item => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        if (state.currentItem?.id === action.payload.id) {
          state.currentItem = action.payload;
        }
        state.error = null;
      })
      .addCase(adjustStock.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Get low stock items
    builder
      .addCase(getLowStockItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getLowStockItems.fulfilled, (state, action) => {
        state.loading = false;
        state.lowStockItems = action.payload;
        state.error = null;
      })
      .addCase(getLowStockItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Acknowledge alert
    builder
      .addCase(acknowledgeAlert.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(acknowledgeAlert.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex(item => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        if (state.currentItem?.id === action.payload.id) {
          state.currentItem = action.payload;
        }
        state.error = null;
      })
      .addCase(acknowledgeAlert.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { 
  clearError, 
  setCurrentItem, 
  clearCurrentItem, 
  clearLowStockItems,
  updateItemInList 
} = inventorySlice.actions;

export default inventorySlice.reducer;