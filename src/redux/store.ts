import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { persistReducer, persistStore } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import { CreateQuoteSlice } from 'src/app/MyQuote/CreateQuote/CreateQuote.slice';

import addressesReducer from './address.slice';
import authReducer from './auth.slice';
import basicReducer from './basic.slice';
import { CreateOrdersSlice } from './CreateOrders.slice';
import mapReducer from './map.slice';
import { authMiddleware } from './middleware/authMiddleware';
import { socketMiddleware } from './middleware/socketMiddleware';
import { mobileViewSlice } from './MobileView.slice';
import { OrdersSlice } from './orders.slice';
import { QuotingSlice } from './Quoting.slice';
import quotingFormReducer from './QuotingForm.slice';
import servicesReducer from './services.slice';

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['auth', 'CreateQuote'],
};

const rootReducer = combineReducers({
  MobileView: mobileViewSlice.reducer,
  auth: authReducer,
  basic: basicReducer,
  addresses: addressesReducer,
  map: mapReducer,
  quotingForm: quotingFormReducer,
  services: servicesReducer,
  quoting: QuotingSlice.reducer,
  orders: OrdersSlice.reducer,
  CreateOrders: CreateOrdersSlice.reducer,
  CreateQuote: CreateQuoteSlice.reducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(authMiddleware, socketMiddleware),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
