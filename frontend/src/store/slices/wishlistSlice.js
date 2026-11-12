import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as wishlistAPI from '../../api/wishlist';

export const fetchWishlist = createAsyncThunk('wishlist/fetchWishlist', async (_, { rejectWithValue }) => {
  try {
    const res = await wishlistAPI.getWishlist();
    return res.data.data?.wishlist || res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch wishlist');
  }
});

export const toggleWishlistItem = createAsyncThunk('wishlist/toggle', async (productId, { dispatch, rejectWithValue }) => {
  try {
    await wishlistAPI.toggleWishlist(productId);
    const res = await wishlistAPI.getWishlist();
    return res.data.data?.wishlist || res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to toggle wishlist');
  }
});

export const removeWishlistItem = createAsyncThunk('wishlist/remove', async (productId, { rejectWithValue }) => {
  try {
    const res = await wishlistAPI.removeFromWishlist(productId);
    return res.data.data?.wishlist || res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to remove from wishlist');
  }
});

export const clearWishlistThunk = createAsyncThunk('wishlist/clear', async (_, { rejectWithValue }) => {
  try {
    await wishlistAPI.clearWishlist();
    return [];
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to clear wishlist');
  }
});

export const moveToCartThunk = createAsyncThunk('wishlist/moveToCart', async (productId, { rejectWithValue }) => {
  try {
    await wishlistAPI.moveToCart(productId);
    const res = await wishlistAPI.getWishlist();
    return res.data.data?.wishlist || res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to move to cart');
  }
});

export const moveAllToCartThunk = createAsyncThunk('wishlist/moveAllToCart', async (_, { rejectWithValue }) => {
  try {
    const res = await wishlistAPI.moveAllToCart();
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to move all to cart');
  }
});

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearWishlistLocal: (state) => {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    const setLoading = (state) => { state.loading = true; state.error = null; };
    const setError = (state, action) => { state.loading = false; state.error = action.payload; };
    const setItems = (state, action) => {
      state.loading = false;
      state.items = action.payload?.items || [];
    };

    builder
      .addCase(fetchWishlist.pending, setLoading)
      .addCase(fetchWishlist.fulfilled, setItems)
      .addCase(fetchWishlist.rejected, setError)

      .addCase(toggleWishlistItem.pending, setLoading)
      .addCase(toggleWishlistItem.fulfilled, setItems)
      .addCase(toggleWishlistItem.rejected, setError)

      .addCase(removeWishlistItem.pending, setLoading)
      .addCase(removeWishlistItem.fulfilled, setItems)
      .addCase(removeWishlistItem.rejected, setError)

      .addCase(clearWishlistThunk.pending, setLoading)
      .addCase(clearWishlistThunk.fulfilled, (state) => {
        state.loading = false;
        state.items = [];
      })
      .addCase(clearWishlistThunk.rejected, setError)

      .addCase(moveToCartThunk.pending, setLoading)
      .addCase(moveToCartThunk.fulfilled, setItems)
      .addCase(moveToCartThunk.rejected, setError)

      .addCase(moveAllToCartThunk.pending, setLoading)
      .addCase(moveAllToCartThunk.fulfilled, (state) => {
        state.loading = false;
        state.items = [];
      })
      .addCase(moveAllToCartThunk.rejected, setError);
  },
});

export const { clearWishlistLocal } = wishlistSlice.actions;
export default wishlistSlice.reducer;

export const selectWishlistItems = (state) => state.wishlist.items;
export const selectWishlistLoading = (state) => state.wishlist.loading;
export const selectWishlistCount = (state) => state.wishlist.items.length;
export const selectIsInWishlist = (productId) => (state) =>
  state.wishlist.items.some((item) => {
    const id = item.product?._id || item.product;
    return id === productId;
  });
