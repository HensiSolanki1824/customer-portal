import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchShippers,
  searchShippers,
  searchConsignees,
} from 'src/redux/address.slice';
import {
  fetchEquipmentList,
  fetchHandlingUnits,
  fetchServices,
  fetchCommodities,
} from 'src/redux/basic.slice';
// import { fetchMapService } from 'src/redux/map.slice';
import { RootState } from 'src/redux/store';

// Module-level ref shared across all hook instances to prevent multiple simultaneous fetches
const globalFetchRef = {
  shippers: false,
  services: false,
  equipment: false,
  handlingUnits: false,
  commodities: false,
};

export const useAddressDetails = () => {
  const dispatch = useDispatch();

  const {
    isShipperLoading,
    shippers,
    consignees,
    shipperOptions,
    consigneeOptions,
  } = useSelector((state: RootState) => state?.addresses);

  const { mapService, googleKey, trimbleKey, isMapLoading, googleMapStatus } =
    useSelector((state: RootState) => state?.map);

  const {
    vehicleAttrOptions,
    vehicleTypeOptions,
    additionalServices,
    isVehicleTypeLoading,
    handlingUnitOptions,
    isHandlingUnitLoading,
    serviceTypes,
    allTeamMemberListOptions,
    isServiceLoading,
    services,
    servicesList,
    commodityOptions,
    isCommodityLoading,
  } = useSelector((state: RootState) => state?.basic);

  useEffect(() => {
    // Only fetch if data doesn't exist in Redux state (global check, not component-scoped)
    // This prevents re-fetching when tabs change and components mount/unmount
    // The global ref prevents multiple simultaneous fetches across all hook instances
    // Priority: Check Redux state first - if data exists, never fetch regardless of ref
    // Shippers: Only fetch if Redux state is empty AND not loading AND global ref allows
    if (
      !isShipperLoading &&
      (!shippers || shippers.length === 0) &&
      !globalFetchRef.shippers
    ) {
      globalFetchRef.shippers = true;
      dispatch(fetchShippers() as any);
    }

    // Services: Only fetch if Redux state is empty AND not loading AND global ref allows
    if (
      !isServiceLoading &&
      (!services || services.length === 0) &&
      !globalFetchRef.services
    ) {
      globalFetchRef.services = true;
      dispatch(fetchServices() as any);
    }

    // Equipment: Only fetch if Redux state is empty AND not loading AND global ref allows
    if (
      !isVehicleTypeLoading &&
      (!vehicleTypeOptions || vehicleTypeOptions.length === 0) &&
      !globalFetchRef.equipment
    ) {
      globalFetchRef.equipment = true;
      dispatch(fetchEquipmentList() as any);
    }

    // Handling Units: Only fetch if Redux state is empty AND not loading AND global ref allows
    if (
      !isHandlingUnitLoading &&
      (!handlingUnitOptions || handlingUnitOptions.length === 0) &&
      !globalFetchRef.handlingUnits
    ) {
      globalFetchRef.handlingUnits = true;
      dispatch(fetchHandlingUnits() as any);
    }

    // Commodities: Only fetch if Redux state is empty AND not loading AND global ref allows
    if (
      !isCommodityLoading &&
      (!commodityOptions || commodityOptions.length === 0) &&
      !globalFetchRef.commodities
    ) {
      globalFetchRef.commodities = true;
      dispatch(fetchCommodities() as any);
    }
    // dispatch(fetchMapService() as any);
  }, [
    dispatch,
    isShipperLoading,
    isServiceLoading,
    isVehicleTypeLoading,
    isHandlingUnitLoading,
    isCommodityLoading,
    // Include data in dependencies to ensure effect runs when data changes
    // This ensures that once data exists, we won't try to fetch again
    shippers?.length,
    services?.length,
    vehicleTypeOptions?.length,
    handlingUnitOptions?.length,
    commodityOptions?.length,
  ]);

  // Note: We don't reset the global fetch ref here
  // The data existence check in the main effect is the primary guard against re-fetching
  // The global ref prevents race conditions during initial mount when multiple components mount simultaneously
  // Once data exists in Redux, the data existence check will prevent any re-fetches regardless of ref state

  const handleSearchShipper = (searchTerm: string) => {
    dispatch(searchShippers(searchTerm) as any);
  };

  const handleSearchConsignee = (searchTerm: string) => {
    dispatch(searchConsignees(searchTerm) as any);
  };

  const getShipper = (
    defaultId: string | null = null,
    defaultType: number = 1,
    setSelectFormData: any = null,
    type: string | null = null
  ) => {
    dispatch(
      fetchShippers(defaultId, defaultType, setSelectFormData, type) as any
    );
  };

  return {
    // Address related
    isShipperLoading,
    shippers,
    consignees,
    shipperOptions,
    consigneeOptions,
    handleSearchShipper,
    handleSearchConsignee,
    getShipper,

    // Service related
    isServiceLoading,
    services,
    servicesList,
    serviceTypes,
    additionalServices,
    isVehicleTypeLoading,
    handlingUnitOptions,
    isHandlingUnitLoading,

    // Vehicle attributes
    vehicleAttrOptions,
    vehicleTypeOptions,

    // Commodity related
    commodityOptions,
    isCommodityLoading,

    // Map related
    mapService,
    googleKey,
    trimbleKey,
    isMapLoading,
    googleMapStatus,
    allTeamMemberListOptions,
  };
};

export default useAddressDetails;
