import { groupBy } from 'lodash';
import { filterServicesByType } from 'src/app/AddressBook/addressBook.helpers';
import {
  setAdditionalServices,
  setGoogleKey,
  setIsMapLoading,
  setIsServiceLoading,
  setIsVehicleAttrLoading,
  setMapService,
  setServices,
  setServicesList,
  setServiceTypes,
  setTrimbleKey,
  setVehicleAttrOptions,
} from 'src/redux/basic.slice';
import { store } from 'src/redux/store';

import { listService } from './CommonService';
import { getMapService } from './IntegrationService';

export const initializeServices = async () => {
  const { dispatch } = store;
  dispatch(setIsServiceLoading(true));
  dispatch(setIsVehicleAttrLoading(true));

  try {
    const response = await listService({});

    if (response.data) {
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
      const groupedServices = filterServicesByType(response?.data);
      dispatch(setAdditionalServices(groupedServices));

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

export const initializeMapService = async () => {
  const { dispatch } = store;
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
