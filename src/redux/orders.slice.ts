import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  IOrderListSliceInitialState,
  IOrderSliceInitialState,
} from 'src/app/Orders/order.interface';
import { RootState } from 'src/redux/store';
import { getToOrderDetails } from 'src/services/OrderService';
import WalToast from 'src/utils/WalToast';

export const initialParams = {
  isModalOpenType: null,
};

export const initialNbaLoadingStates = {
  isBolRefetching: false,
  isOrderStatusUpdating: false,
  isCarrierPodAndInvoiceRefetching: false,
  isRoserocketOrderCreationInProgress: false,
};

const initialState: IOrderSliceInitialState = {
  loading: true,
  error: null,
  orderDetailsData: null,
  orderParticipants: [],
  orderLegActiveTab: {
    tabValue: '',
    isMaster: false,
  },
  params: initialParams,
  isOrderServiceLoading: false,
  nbaLoadingStates: initialNbaLoadingStates,
  isShipperServicesChangeConfirmed: true,
  isConsigneeServicesChangeConfirmed: true,
  isAdditionalServicesChangeConfirmed: true,
};

const orderListInitialState: IOrderListSliceInitialState = {
  orderListParams: {
    search: '',
    sortType: 'desc',
    sortField: 'lastModified',
    page: 1,
    limit: 25,
    team: 'all',
    member: 'all',
    customer: 'all',
    shipper: 'all',
    consignee: 'all',
    statusFilter: 'all',
    startDate: null,
    endDate: null,
    activeTab: 'all',
  },
  activeTab: 'all',
  tabsData: [],
  isFetchedTabs: false,
};

export const getOrderDetailsAsync: any = createAsyncThunk(
  'orders/getOrderDetails',
  async (orderId: string, { rejectWithValue }) => {
    try {
      const data = await getToOrderDetails(orderId as string)
        .then((response: any) => response.data)
        .catch((error: any) => {
          WalToast.error(
            error?.status === 404
              ? (error?.response?.data?.message as string)
              : 'Something went wrong'
          );

          return rejectWithValue(error);
        });

      return data;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const OrdersSlice = createSlice({
  name: 'Orders',
  initialState: {
    ...initialState,
    ...orderListInitialState,
  },
  reducers: {
    resetOrderDetailsState: (state) => {
      Object.assign(state, initialState);
    },
    setOrderDetailsData: (state, { payload }) => {
      state.orderDetailsData = { ...state.orderDetailsData, ...payload };
    },
    setOrderLegActiveTab: (state, { payload }) => {
      state.orderLegActiveTab = { ...state.orderLegActiveTab, ...payload };
    },
    setParams: (state, { payload }) => {
      state.params = { ...state.params, ...payload };
    },
    setIsOrderServiceLoading: (state, { payload }) => {
      state.isOrderServiceLoading = payload;
    },

    setNbaLoadingStates: (state, { payload }) => {
      state.nbaLoadingStates = { ...state.nbaLoadingStates, ...payload };
    },
    setOrderListParams: (state, { payload }) => {
      state.orderListParams = { ...state.orderListParams, ...payload };
    },

    setActiveTab: (state, { payload }) => {
      state.activeTab = payload;
    },

    setTabsData: (state, { payload }) => {
      state.tabsData = payload;
    },
    setIsFetched: (state, { payload }) => {
      state.isFetchedTabs = payload;
    },
    setIsShipperServicesChangeConfirmed: (state, { payload }) => {
      state.isShipperServicesChangeConfirmed = payload;
    },
    setIsConsigneeServicesChangeConfirmed: (state, { payload }) => {
      state.isConsigneeServicesChangeConfirmed = payload;
    },
    setIsAdditionalServicesChangeConfirmed: (state, { payload }) => {
      state.isAdditionalServicesChangeConfirmed = payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getOrderDetailsAsync.pending, (state) => {
        state.loading = true;
      })
      .addCase(getOrderDetailsAsync.fulfilled, (state, { payload }: any) => {
        state.loading = false;
        state.orderDetailsData = payload?.order as any;
        state.orderParticipants = payload?.orderParticipants as any;
        state.error = null;
      })
      .addCase(getOrderDetailsAsync.rejected, (state, { payload }: any) => {
        state.loading = false;
        state.error = payload as any;
      });
  },
});

export const {
  setOrderLegActiveTab,
  setParams,
  resetOrderDetailsState,
  setOrderDetailsData,
  setIsOrderServiceLoading,
  setNbaLoadingStates,
  setOrderListParams,
  setActiveTab,
  setTabsData,
  setIsFetched,
  setIsShipperServicesChangeConfirmed,
  setIsConsigneeServicesChangeConfirmed,
  setIsAdditionalServicesChangeConfirmed,
} = OrdersSlice.actions;

export const orderDetailsData = (state: RootState): any =>
  state.orders.orderDetailsData;

export const orderParticipantsData = (state: RootState): any =>
  state.orders.orderParticipants;

export const orderDetailsLoading = (state: RootState): boolean =>
  state.orders.loading || state.orders.isOrderServiceLoading;

export const orderDetailsError = (state: RootState): any => state.orders.error;

export const orderLegActiveTab = (state: RootState): any =>
  state.orders.orderLegActiveTab;

export const params = (state: RootState): any => state.orders.params;

export const nbaLoadingStates = (state: RootState): any =>
  state.orders.nbaLoadingStates;

export const orderListParamsData = (state: RootState) =>
  state.orders.orderListParams || {};

export const activeTabData = (state: RootState) =>
  state.orders.activeTab || 'All';

export const tabsDataData = (state: RootState) => state.orders.tabsData || [];

export const isFetchedTabsData = (state: RootState) =>
  state.orders.isFetchedTabs;

export const isShipperServicesChangeConfirmed = (state: RootState) =>
  state.orders.isShipperServicesChangeConfirmed;

export const isConsigneeServicesChangeConfirmed = (state: RootState) =>
  state.orders.isConsigneeServicesChangeConfirmed;

export const isAdditionalServicesChangeConfirmed = (state: RootState) =>
  state.orders.isAdditionalServicesChangeConfirmed;

export default OrdersSlice.reducer;
