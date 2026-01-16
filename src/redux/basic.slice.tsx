import { createSlice } from '@reduxjs/toolkit';
import { groupBy, uniqBy } from 'lodash';
import { filterServicesByType } from 'src/app/AddressBook/addressBook.helpers';
import {
  listEquipmentTypes,
  listHandlingUnit,
  listLoadboardCommodities,
  listService,
  // setUserStatus,
} from 'src/services/CommonService';
// import { logError } from 'src/services/LoggingService';
import { fetchOrganizationMemberList } from 'src/services/OrganizationService';
import { getSelectBoxOptions } from 'src/utils/CommonFunctions';
import { fetchJsFromCDN } from 'src/utils/socketUtils';

import { CURRENCY, MAP_API, TIMEZONE, TRIMBLE_KEY } from '../constants/common';

import type { RootState } from './store';

export interface BasicState {
  currency: string;
  appearance: any;
  mapService: string;
  googleKey: string;
  trimbleKey: string;
  tooltipGlobalOpen: boolean;
  lastSyncDateTimeActual: any;
  allTimeStartDateActual: any;
  actionTooltipGlobalOpen: boolean;
  actionDelayTimeout: NodeJS.Timeout | null;
  ordersUpdateSocketTriggeredCount: boolean | undefined;
  reportMonth: string;
  reportYear: string;
  additionalServices: {
    pickup: any[];
    delivery: any[];
    other: any[];
  };
  // Service-related state
  isServiceLoading: boolean;
  services: any[];
  servicesList: any[];
  serviceTypes: any;
  handlingUnitOptions: any[];
  isHandlingUnitLoading: boolean;
  vehicleTypeOptions: any[];
  isVehicleTypeLoading: boolean;
  vehicleAttrOptions: any[];
  isVehicleAttrLoading: boolean;
  vehicleSizeOptions: any[];
  // Commodity-related state
  commodityOptions: any[];
  isCommodityLoading: boolean;
  // Map-related state
  isMapLoading: boolean;
  googleMapStatus: boolean;
  allTeamListOptions: any[];
  allTeamMemberListOptions: any[];
  isTeamLoading: boolean;
  // Socket-related state
  isSocketConnected: boolean;
  socketIo: any;
  isAgentAvailable: boolean;
  customerOnlineStatus: boolean | null; // null = unknown, true = online, false = offline
  isUserRoomJoined: boolean;
}

export const initialState: BasicState = {
  currency: CURRENCY.CAD,
  appearance: { timezone: TIMEZONE },
  mapService: MAP_API,
  googleKey: window.GOOGLE_API_KEY,
  trimbleKey: TRIMBLE_KEY,
  tooltipGlobalOpen: false,
  lastSyncDateTimeActual: undefined,
  allTimeStartDateActual: undefined,
  actionTooltipGlobalOpen: false,
  actionDelayTimeout: null,
  ordersUpdateSocketTriggeredCount: false,
  reportMonth: '',
  reportYear: '',
  additionalServices: {
    pickup: [],
    delivery: [],
    other: [],
  },
  // Service-related state
  isServiceLoading: false,
  services: [],
  servicesList: [],
  serviceTypes: {},
  handlingUnitOptions: [],
  isHandlingUnitLoading: false,
  vehicleTypeOptions: [],
  isVehicleTypeLoading: false,
  vehicleAttrOptions: [],
  isVehicleAttrLoading: false,
  vehicleSizeOptions: [],
  // Commodity-related state
  commodityOptions: [],
  isCommodityLoading: false,
  // Map-related state
  isMapLoading: false,
  googleMapStatus: false,
  allTeamListOptions: [],
  allTeamMemberListOptions: [],
  isTeamLoading: false,
  // Socket-related state
  isSocketConnected: false,
  socketIo: null,
  isAgentAvailable: false,
  customerOnlineStatus: null, // null = unknown status
  isUserRoomJoined: false,
};

const basicSlice = createSlice({
  name: 'basic',
  initialState,
  reducers: {
    setCurrency: (state, action) => {
      state.currency = action.payload;
    },
    setAppearance: (state, action) => {
      state.appearance = {
        ...action?.payload,
        timezone: action?.payload?.timezone || TIMEZONE,
      };
    },
    setMapService: (state, action) => {
      state.mapService = action.payload;
    },
    setGoogleKey: (state, action) => {
      state.googleKey = action.payload;
    },
    setTrimbleKey: (state, action) => {
      state.trimbleKey = action.payload;
    },
    setTooltipGlobalOpen: (state, action) => {
      state.tooltipGlobalOpen = action.payload;
    },
    setLastSyncDateTimeActual: (state, action) => {
      state.lastSyncDateTimeActual = action.payload;
    },
    setAllTimeStartDateActual: (state, action) => {
      state.allTimeStartDateActual = action.payload;
    },
    setActionTooltipGlobalOpen: (state, action) => {
      state.actionTooltipGlobalOpen = action.payload;
    },
    setActionDelayTimeout: (state, action) => {
      state.actionDelayTimeout = action.payload;
    },
    setOrdersUpdateSocketTriggeredCount: (state, action) => {
      state.ordersUpdateSocketTriggeredCount = action.payload;
    },
    setReportMonth: (state, action) => {
      state.reportMonth = action.payload;
    },
    setReportYear: (state, action) => {
      state.reportYear = action.payload;
    },
    setAdditionalServices: (state, action) => {
      state.additionalServices = action.payload;
    },
    clearAdditionalServices: (state) => {
      state.additionalServices = initialState.additionalServices;
    },
    // Service-related reducers
    setIsServiceLoading: (state, action) => {
      state.isServiceLoading = action.payload;
    },
    setServices: (state, action) => {
      state.services = action.payload;
    },
    setServicesList: (state, action) => {
      state.servicesList = action.payload;
    },
    setServiceTypes: (state, action) => {
      state.serviceTypes = action.payload;
    },
    setHandlingUnitOptions: (state, action) => {
      state.handlingUnitOptions = action.payload;
    },
    setIsHandlingUnitLoading: (state, action) => {
      state.isHandlingUnitLoading = action.payload;
    },
    setVehicleTypeOptions: (state, action) => {
      state.vehicleTypeOptions = action.payload;
    },
    setIsVehicleTypeLoading: (state, action) => {
      state.isVehicleTypeLoading = action.payload;
    },
    setVehicleAttrOptions: (state, action) => {
      state.vehicleAttrOptions = action.payload;
    },
    setIsVehicleAttrLoading: (state, action) => {
      state.isVehicleAttrLoading = action.payload;
    },
    setVehicleSizeOptions: (state, action) => {
      state.vehicleSizeOptions = action.payload;
    },
    // Commodity-related reducers
    setCommodityOptions: (state, action) => {
      state.commodityOptions = action.payload;
    },
    setIsCommodityLoading: (state, action) => {
      state.isCommodityLoading = action.payload;
    },
    // Map-related reducers
    setIsMapLoading: (state, action) => {
      state.isMapLoading = action.payload;
    },
    setGoogleMapStatus: (state, action) => {
      state.googleMapStatus = action.payload;
    },
    setAllTeamListOptions: (state, action) => {
      state.allTeamListOptions = action.payload;
    },
    setAllTeamMemberListOptions: (state, action) => {
      state.allTeamMemberListOptions = action.payload;
    },
    setIsTeamLoading: (state, action) => {
      state.isTeamLoading = action.payload;
    },
    // Socket-related reducers
    setIsSocketConnected: (state, action) => {
      state.isSocketConnected = action.payload;
    },
    setSocketIo: (state, action) => {
      state.socketIo = action.payload;
    },
    setIsAgentAvailable: (state, action) => {
      state.isAgentAvailable = action.payload;
    },
    setCustomerOnlineStatus: (state, action) => {
      state.customerOnlineStatus = action.payload;
    },
    setIsUserRoomJoined: (state, action) => {
      state.isUserRoomJoined = action.payload;
    },
    resetBasic: () => initialState,
  },
});

export const {
  setCurrency,
  setAppearance,
  setMapService,
  setGoogleKey,
  setTrimbleKey,
  setTooltipGlobalOpen,
  setLastSyncDateTimeActual,
  setAllTimeStartDateActual,
  setActionTooltipGlobalOpen,
  setActionDelayTimeout,
  setOrdersUpdateSocketTriggeredCount,
  setReportMonth,
  setReportYear,
  setAdditionalServices,
  clearAdditionalServices,
  // Service-related actions
  setIsServiceLoading,
  setServices,
  setServicesList,
  setServiceTypes,
  setHandlingUnitOptions,
  setIsHandlingUnitLoading,
  setVehicleTypeOptions,
  setIsVehicleTypeLoading,
  setVehicleAttrOptions,
  setIsVehicleAttrLoading,
  setVehicleSizeOptions,
  // Commodity-related actions
  setCommodityOptions,
  setIsCommodityLoading,
  setIsTeamLoading,
  setAllTeamListOptions,
  setAllTeamMemberListOptions,
  // Map-related actions
  setIsMapLoading,
  setGoogleMapStatus,
  // Socket-related actions
  setIsSocketConnected,
  setSocketIo,
  setIsAgentAvailable,
  setCustomerOnlineStatus,
  setIsUserRoomJoined,
  resetBasic,
} = basicSlice.actions;

export const fetchServices = (): any => async (dispatch: any) => {
  dispatch(setIsServiceLoading(true));
  dispatch(setIsVehicleAttrLoading(true));

  try {
    const response = await listService({});

    if (response?.data && response?.status) {
      if (response?.data?.length) {
        const groupedServices = filterServicesByType(response?.data);
        dispatch(setAdditionalServices(groupedServices));
      }

      const formattedList = response.data.map((item: any) => ({
        id: item.id,
        label: item.name,
        value: item.slug,
      }));

      formattedList.push({
        id: '',
        label: 'Other',
        value: 'other',
      });

      dispatch(setServicesList(formattedList));
      dispatch(setServices(response.data));

      const serviceByGroup = groupBy(response.data, (val) => val.type);
      dispatch(setServiceTypes(serviceByGroup));

      const vehicleAttrOptions = response.data
        .filter(
          (vt: any) =>
            vt.isOnlyForFTL || vt.loadLinkName?.toLowerCase() === 'hazmat'
        )
        .map((vt: any) => ({
          label: vt.loadLinkName,
          value: vt.loadLinkTerm,
          truckstop: vt.truckstop,
        }));
      dispatch(setVehicleAttrOptions(vehicleAttrOptions));
    }
  } catch (error) {
    console.error('Error fetching services:', error);
  } finally {
    dispatch(setIsServiceLoading(false));
    dispatch(setIsVehicleAttrLoading(false));
  }
};

export const fetchHandlingUnits = () => async (dispatch: any) => {
  dispatch(setIsHandlingUnitLoading(true));

  try {
    const result = await listHandlingUnit();

    if (result.data && result.data.length) {
      const handlingUnitSelectBoxOptions = getSelectBoxOptions(
        result.data,
        'id',
        'name'
      );
      dispatch(setHandlingUnitOptions(handlingUnitSelectBoxOptions));
    } else {
      dispatch(setHandlingUnitOptions([]));
    }
  } catch (error) {
    console.error('Error loading handling units:', error);
    dispatch(setHandlingUnitOptions([]));
  } finally {
    dispatch(setIsHandlingUnitLoading(false));
  }
};

export const fetchEquipmentList = () => async (dispatch: any) => {
  dispatch(setIsVehicleTypeLoading(true));

  try {
    const response = await listEquipmentTypes({});

    if (response?.data) {
      const updatedListVehicleTypes = response.data.vehicleTypes.map(
        (vt: any) => ({
          label: vt.detail,
          value: vt.code,
          loadboard123: vt.loadboard123,
          dat: vt.dat,
          truckstop: vt.truckstop,
        })
      );
      dispatch(setVehicleTypeOptions(updatedListVehicleTypes));

      const updatedListVehicleSizes = response.data.vehicleSizes.map(
        (vt: any) => ({
          label: vt.detail,
          value: vt.code,
        })
      );
      dispatch(setVehicleSizeOptions(updatedListVehicleSizes));
    }
  } catch (error) {
    console.error('Error fetching load link settings:', error);
  } finally {
    dispatch(setIsVehicleTypeLoading(false));
  }
};

export const fetchAllTeamMemberListOptions = () => async (dispatch: any) => {
  dispatch(setIsTeamLoading(true));

  try {
    const response = await fetchOrganizationMemberList({ limit: 100 } as any);

    if (response?.data && response?.data?.length > 0) {
      dispatch(setAllTeamMemberListOptions(uniqBy(response?.data, 'id') || []));
    }
  } finally {
    dispatch(setIsTeamLoading(false));
  }
};

export const fetchCommodities = (params?: any) => async (dispatch: any) => {
  dispatch(setIsCommodityLoading(true));

  try {
    const response = await listLoadboardCommodities(params || {});

    if (response?.data && response?.data?.length > 0) {
      const commoditySelectBoxOptions = getSelectBoxOptions(
        response.data,
        'name',
        'name'
      );
      dispatch(setCommodityOptions(commoditySelectBoxOptions));
    } else {
      dispatch(setCommodityOptions([]));
    }
  } catch (error) {
    console.error('Error fetching commodities:', error);
    dispatch(setCommodityOptions([]));
  } finally {
    dispatch(setIsCommodityLoading(false));
  }
};

/**
 * Connect to socket.io server
 * This thunk should be called after user authentication
 */
export const connectSocket =
  () => async (dispatch: any, getState: () => RootState) => {
    try {
      const state = getState();
      const { isAuthenticated, currentUser } = state.auth;

      console.log('isAuthenticated', isAuthenticated);

      if (!isAuthenticated || !currentUser) {
        console.warn('Cannot connect socket: User not authenticated');

        return;
      }

      const existingSocket = state.basic.socketIo;

      if (
        state.basic.isSocketConnected &&
        existingSocket &&
        existingSocket.isConnected &&
        existingSocket.isConnected()
      ) {
        console.log('Socket already connected');

        return;
      }

      if (state.basic.isSocketConnected && !existingSocket) {
        console.log('Socket state inconsistent, resetting...');
        dispatch(setIsSocketConnected(false));
        dispatch(setSocketIo(null));
      }

      const [io]: any = await fetchJsFromCDN(
        'https://cdnjs.cloudflare.com/ajax/libs/sails.io.js/1.0.1/sails.io.min.js',
        ['io']
      );

      io.sails.autoConnect = false;

      io.sails.url = window.WAL_API_URL;

      console.log('socket url', io.sails.url);

      // Prioritize websocket for faster connection, fallback to polling
      io.sails.transports = ['websocket', 'polling'];

      io.sails.withCredentials = true;

      const token = localStorage.getItem('token');
      io.sails.headers = {
        'ngrok-skip-browser-warning': 'true',
        ...(token && { Authorization: `Bearer ${token}` }),
      };

      io.sails.reconnection = true;
      io.sails.reconnectionAttempts = 5;
      io.sails.reconnectionDelay = 1000;
      io.sails.timeout = 10000;
      io.sails.useCORSRouteToGetCookie = false;

      io.socket._raw.io.uri = io.sails.url;

      if (!io.socket.isConnected()) {
        io.socket._connect();
      }

      io.socket.on('connect', function socketConnected() {
        console.log('Socket connected successfully');
        dispatch(setIsSocketConnected(true));
        dispatch(setSocketIo(io.socket));
        dispatch(setCustomerOnlineStatus(true));

        const subscriptions: Promise<void>[] = [];

        subscriptions.push(
          new Promise<void>((resolve) => {
            io.socket.get(
              `/subscribe/globalRoom`,
              function (_data: any, jwr: any) {
                if (jwr.error) {
                  console.error('Error subscribing to global room:', jwr.error);
                } else {
                  console.log('Subscribed to global room');
                }
                resolve();
              }
            );
          })
        );

        // Subscribe to user-specific room
        if (currentUser?.id) {
          subscriptions.push(
            new Promise<void>((resolve) => {
              io.socket.get(
                `/customer/subscribe/${currentUser.id}`,
                function (_data: any, jwr: any) {
                  if (jwr.error) {
                    console.error('Error subscribing to user room:', jwr.error);
                    dispatch(setIsUserRoomJoined(false));
                  } else {
                    console.log(`Subscribed to user room: ${currentUser.id}`);
                    dispatch(setIsUserRoomJoined(true));
                  }
                  resolve();
                }
              );
            })
          );
        }

        // Wait for all subscriptions to complete
        Promise.all(subscriptions).then(() => {
          console.log('All socket subscriptions completed');
        });

        // Listen for customerStatusUpdate events
        io.socket.on('userStatusUpdate', function (data: any) {
          console.log(
            'Customer status update received in socket connection:',
            data
          );
          const status = data?.status || data?.isOnline || data?.online;
          const customerId = data?.customerId || data?.userId || data?.id;

          // Update status if it's for the current user or if no specific customer ID is provided
          if (
            !customerId ||
            customerId === currentUser?.id ||
            customerId?.toString() === currentUser?.id?.toString()
          ) {
            const isOnline =
              status === 'online' || status === true || status === 'Online';
            dispatch(setCustomerOnlineStatus(isOnline));
          }
        });
      });

      // io.socket?.on('message', (data2: any) => {
      //   console.log('Message received: +BasicSlice', data2);
      // });

      // Set up disconnect handler
      // io.socket.on('disconnect', function socketDisconnected() {
      //   console.log('Socket disconnected');
      //   dispatch(setIsSocketConnected(false));
      //   dispatch(setSocketIo(null));
      //   dispatch(setCustomerOnlineStatus(false)); // Set customer as offline when socket disconnects
      //   dispatch(setIsUserRoomJoined(false)); // Reset user room joined status on disconnect
      // });
    } catch (error: any) {
      console.error('Error connecting socket:', error);
    }
  };

export const disconnectSocket =
  () => async (dispatch: any, getState: () => RootState) => {
    try {
      const state = getState();
      const { socketIo } = state.basic;
      // const { currentUser } = state.auth;

      if (socketIo) {
        // Set user status to offline before disconnecting
        // if (currentUser?.id) {
        //   await setUserStatus({
        //     status: 'offline',
        //     userId: currentUser.id,
        //   }).catch(async (error: any) => {
        //     console.error('Error setting user status:', error);
        //   });
        // }

        // Disconnect socket
        socketIo.disconnect();
        console.log('Socket disconnected manually');
      }

      // Clear socket state
      dispatch(setIsSocketConnected(false));
      dispatch(setSocketIo(null));
      dispatch(setIsAgentAvailable(false));
      dispatch(setIsUserRoomJoined(false));
    } catch (error: any) {
      console.error('Error disconnecting socket:', error);
    }
  };

export default basicSlice.reducer;
