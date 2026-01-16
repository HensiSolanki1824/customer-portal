import { createSlice } from '@reduxjs/toolkit';
import { MAP_API, TRIMBLE_KEY } from 'src/constants/common';
import { getMapService } from 'src/services/IntegrationService';

export interface MapState {
  mapService: string;
  googleKey: string;
  trimbleKey: string;
  isMapLoading: boolean;
  googleMapStatus: boolean;
}

const initialState: MapState = {
  mapService: MAP_API,
  googleKey: window.GOOGLE_API_KEY,
  trimbleKey: TRIMBLE_KEY,
  isMapLoading: false,
  googleMapStatus: true,
};

const mapSlice = createSlice({
  name: 'map',
  initialState,
  reducers: {
    setMapService: (state, action) => {
      state.mapService = action.payload;
    },
    setGoogleKey: (state, action) => {
      state.googleKey = action.payload;
    },
    setTrimbleKey: (state, action) => {
      state.trimbleKey = action.payload;
    },
    setIsMapLoading: (state, action) => {
      state.isMapLoading = action.payload;
    },
    setGoogleMapStatus: (state, action) => {
      state.googleMapStatus = action.payload;
    },
  },
});

export const {
  setMapService,
  setGoogleKey,
  setTrimbleKey,
  setIsMapLoading,
  setGoogleMapStatus,
} = mapSlice.actions;

// Thunks
export const fetchMapService = (): any => async (dispatch: any) => {
  dispatch(setIsMapLoading(true));

  try {
    const response = await getMapService();

    if (response?.data) {
      if (response.data?.slug) {
        dispatch(setMapService(response.data.slug));

        if (response.data.configurations?.length) {
          const configuration = response.data.configurations[0];

          if (configuration.value) {
            if (response.data.slug === 'trimble_map') {
              dispatch(setTrimbleKey(configuration.value));
            } else {
              dispatch(setGoogleKey(configuration.value));
            }
          }
        }
      }
    }
  } catch (error) {
    console.error('Error fetching map service:', error);
  } finally {
    dispatch(setIsMapLoading(false));
  }
};

export default mapSlice.reducer;
