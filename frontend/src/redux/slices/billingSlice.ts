import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { message } from 'antd';
import api from '../../utils/axios';
import { Invoice, BillingState, ApiResponse } from '../../types';

// Initial state
const initialState: BillingState = {
  invoices: [],
  currentInvoice: null,
  overdueInvoices: [],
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
export const fetchInvoices = createAsyncThunk(
  'billing/fetchInvoices',
  async (params: {
    page?: number;
    limit?: number;
    hotel?: string;
    status?: string;
    paymentStatus?: string;
    guest?: string;
    startDate?: string;
    endDate?: string;
    sortBy?: string;
    sortOrder?: string;
  } = {}, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<Invoice[]>>('/billing/invoices', { params });
      return {
        invoices: response.data.data || [],
        pagination: response.data.pagination || initialState.pagination,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch invoices');
    }
  }
);

export const fetchInvoiceById = createAsyncThunk(
  'billing/fetchInvoiceById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<Invoice>>(`/billing/invoices/${id}`);
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch invoice');
    }
  }
);

export const createInvoice = createAsyncThunk(
  'billing/createInvoice',
  async (invoiceData: Partial<Invoice>, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiResponse<Invoice>>('/billing/invoices', invoiceData);
      message.success('Invoice created successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create invoice');
    }
  }
);

export const updateInvoice = createAsyncThunk(
  'billing/updateInvoice',
  async ({ id, data }: { id: string; data: Partial<Invoice> }, { rejectWithValue }) => {
    try {
      const response = await api.put<ApiResponse<Invoice>>(`/billing/invoices/${id}`, data);
      message.success('Invoice updated successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update invoice');
    }
  }
);

export const deleteInvoice = createAsyncThunk(
  'billing/deleteInvoice',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/billing/invoices/${id}`);
      message.success('Invoice deleted successfully');
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete invoice');
    }
  }
);

export const addPayment = createAsyncThunk(
  'billing/addPayment',
  async ({ id, paymentData }: { id: string; paymentData: any }, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiResponse<Invoice>>(`/billing/invoices/${id}/payments`, paymentData);
      message.success('Payment added successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add payment');
    }
  }
);

export const voidPayment = createAsyncThunk(
  'billing/voidPayment',
  async ({ invoiceId, paymentId }: { invoiceId: string; paymentId: string }, { rejectWithValue }) => {
    try {
      const response = await api.patch<ApiResponse<Invoice>>(`/billing/invoices/${invoiceId}/payments/${paymentId}/void`);
      message.success('Payment voided successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to void payment');
    }
  }
);

export const refundPayment = createAsyncThunk(
  'billing/refundPayment',
  async ({ invoiceId, paymentId, amount }: { invoiceId: string; paymentId: string; amount: number }, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiResponse<Invoice>>(`/billing/invoices/${invoiceId}/payments/${paymentId}/refund`, { amount });
      message.success('Payment refunded successfully');
      return response.data.data!;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to refund payment');
    }
  }
);

export const getRevenueStats = createAsyncThunk(
  'billing/getRevenueStats',
  async (params: { hotel: string; startDate: string; endDate: string }, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<any>>('/billing/revenue/stats', { params });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch revenue stats');
    }
  }
);

export const getOverdueInvoices = createAsyncThunk(
  'billing/getOverdueInvoices',
  async (hotel?: string, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<Invoice[]>>('/billing/invoices/overdue', { 
        params: { hotel } 
      });
      return response.data.data || [];
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch overdue invoices');
    }
  }
);

export const sendInvoiceEmail = createAsyncThunk(
  'billing/sendInvoiceEmail',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.post(`/billing/invoices/${id}/send`);
      message.success('Invoice sent successfully');
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to send invoice');
    }
  }
);

// Billing slice
const billingSlice = createSlice({
  name: 'billing',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentInvoice: (state, action: PayloadAction<Invoice | null>) => {
      state.currentInvoice = action.payload;
    },
    clearCurrentInvoice: (state) => {
      state.currentInvoice = null;
    },
    updateInvoiceInList: (state, action: PayloadAction<Invoice>) => {
      const index = state.invoices.findIndex(invoice => invoice.id === action.payload.id);
      if (index !== -1) {
        state.invoices[index] = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch invoices
    builder
      .addCase(fetchInvoices.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInvoices.fulfilled, (state, action) => {
        state.loading = false;
        state.invoices = action.payload.invoices;
        state.pagination = action.payload.pagination;
        state.error = null;
      })
      .addCase(fetchInvoices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch invoice by ID
    builder
      .addCase(fetchInvoiceById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInvoiceById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentInvoice = action.payload;
        state.error = null;
      })
      .addCase(fetchInvoiceById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create invoice
    builder
      .addCase(createInvoice.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createInvoice.fulfilled, (state, action) => {
        state.loading = false;
        state.invoices.unshift(action.payload);
        state.error = null;
      })
      .addCase(createInvoice.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update invoice
    builder
      .addCase(updateInvoice.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateInvoice.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.invoices.findIndex(invoice => invoice.id === action.payload.id);
        if (index !== -1) {
          state.invoices[index] = action.payload;
        }
        if (state.currentInvoice?.id === action.payload.id) {
          state.currentInvoice = action.payload;
        }
        state.error = null;
      })
      .addCase(updateInvoice.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete invoice
    builder
      .addCase(deleteInvoice.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteInvoice.fulfilled, (state, action) => {
        state.loading = false;
        state.invoices = state.invoices.filter(invoice => invoice.id !== action.payload);
        if (state.currentInvoice?.id === action.payload) {
          state.currentInvoice = null;
        }
        state.error = null;
      })
      .addCase(deleteInvoice.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Add payment
    builder
      .addCase(addPayment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addPayment.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.invoices.findIndex(invoice => invoice.id === action.payload.id);
        if (index !== -1) {
          state.invoices[index] = action.payload;
        }
        if (state.currentInvoice?.id === action.payload.id) {
          state.currentInvoice = action.payload;
        }
        state.error = null;
      })
      .addCase(addPayment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Void payment
    builder
      .addCase(voidPayment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(voidPayment.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.invoices.findIndex(invoice => invoice.id === action.payload.id);
        if (index !== -1) {
          state.invoices[index] = action.payload;
        }
        if (state.currentInvoice?.id === action.payload.id) {
          state.currentInvoice = action.payload;
        }
        state.error = null;
      })
      .addCase(voidPayment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Refund payment
    builder
      .addCase(refundPayment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(refundPayment.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.invoices.findIndex(invoice => invoice.id === action.payload.id);
        if (index !== -1) {
          state.invoices[index] = action.payload;
        }
        if (state.currentInvoice?.id === action.payload.id) {
          state.currentInvoice = action.payload;
        }
        state.error = null;
      })
      .addCase(refundPayment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Get overdue invoices
    builder
      .addCase(getOverdueInvoices.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getOverdueInvoices.fulfilled, (state, action) => {
        state.loading = false;
        state.overdueInvoices = action.payload;
        state.error = null;
      })
      .addCase(getOverdueInvoices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { 
  clearError, 
  setCurrentInvoice, 
  clearCurrentInvoice, 
  updateInvoiceInList 
} = billingSlice.actions;

export default billingSlice.reducer;