import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchConfig = createAsyncThunk('config/fetch', async () => {
  const [configRes, defRes] = await Promise.all([
    api.get('/config'),
    api.get('/definitions'),
  ]);
  return { config: configRes.data.data, definitions: defRes.data.data };
});

const configSlice = createSlice({
  name: 'config',
  initialState: {
    project: null,
    definitions: null,
    loading: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchConfig.pending, (state) => { state.loading = true; })
      .addCase(fetchConfig.fulfilled, (state, action) => {
        state.loading = false;
        state.project = action.payload.config;
        state.definitions = action.payload.definitions;
      });
  },
});

export default configSlice.reducer;
