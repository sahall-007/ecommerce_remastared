import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as cartAPI from '../../api/cart';

export const fetchCart = createAsyncThunk('cart/fetchCart', async (_, { rejectWithValue }) => {
  try {
    const res = await cartAPI.getCart();
    return res.data.data?.cart || res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch cart');
  }
});

export const addItem = createAsyncThunk('cart/addItem', async (data, { rejectWithValue }) => {
  try {
    const res = await cartAPI.addToCart(data);
    return res.data.data?.cart || res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to add item');
  }
});

export const updateItem = createAsyncThunk('cart/updateItem', async (data, { rejectWithValue }) => {
  try {
    const res = await cartAPI.updateCartItem(data);
    return res.data.data?.cart || res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update item');
  }
});

export const removeItem = createAsyncThunk('cart/removeItem', async (data, { rejectWithValue }) => {
  try {
    const res = await cartAPI.removeCartItem(data);
    return res.data.data?.cart || res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to remove item');
  }
});

export const clearCartThunk = createAsyncThunk('cart/clearCart', async (_, { rejectWithValue }) => {
  try {
    await cartAPI.clearCart();
    return [];
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to clear cart');
  }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearCartLocal: (state) => {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    const setLoading = (state) => { state.loading = true; state.error = null; };
    const setError = (state, action) => { state.loading = false; state.error = action.payload; };

    builder
      .addCase(fetchCart.pending, setLoading)
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload?.items || [];
      })
      .addCase(fetchCart.rejected, setError)

      .addCase(addItem.pending, setLoading)
      .addCase(addItem.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload?.items || [];
      })
      .addCase(addItem.rejected, setError)

      .addCase(updateItem.pending, setLoading)
      .addCase(updateItem.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload?.items || [];
      })
      .addCase(updateItem.rejected, setError)

      .addCase(removeItem.pending, setLoading)
      .addCase(removeItem.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload?.items || [];
      })
      .addCase(removeItem.rejected, setError)

      .addCase(clearCartThunk.pending, setLoading)
      .addCase(clearCartThunk.fulfilled, (state) => {
        state.loading = false;
        state.items = [];
      })
      .addCase(clearCartThunk.rejected, setError);
  },
});

export const { clearCartLocal } = cartSlice.actions;
export default cartSlice.reducer;

export const selectCartItems = (state) => state.cart.items;
export const selectCartLoading = (state) => state.cart.loading;
export const selectItemCount = (state) =>
  state.cart.items.reduce((acc, item) => acc + item.quantity, 0);
export const selectCartTotal = (state) =>
  state.cart.items.reduce((acc, item) => acc + item.variantPrice * item.quantity, 0);
