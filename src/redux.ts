import {configureStore, createSlice, PayloadAction} from '@reduxjs/toolkit';
import type {Data} from './store';

// One slice holds the app data. The store functions compute each next Data; the store replaces it through a dispatched action.
export function makeStore(initial: Data) {
  const slice = createSlice({
    name: 'tnc',
    initialState: initial,
    reducers: {replace: (_s, a: PayloadAction<Data>) => a.payload},
  });
  const store = configureStore({reducer: {data: slice.reducer}, middleware: g => g({serializableCheck: false, immutableCheck: false})});
  return {store, actions: slice.actions};
}
