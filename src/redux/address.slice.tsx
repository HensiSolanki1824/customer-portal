import { createSlice } from '@reduxjs/toolkit';
import { listShippers } from 'src/services/ShipperService';
import { getSelectBoxOptions } from 'src/utils/CommonFunctions';

export interface AddressState {
  isShipperLoading: boolean;
  shippers: any[];
  consignees: any[];
  shipperOptions: any[];
  consigneeOptions: any[];
  searchShipper: string | null;
  searchConsignee: string | null;
}

const initialState: AddressState = {
  isShipperLoading: false,
  shippers: [],
  consignees: [],
  shipperOptions: [],
  consigneeOptions: [],
  searchShipper: null,
  searchConsignee: null,
};

const addressSlice = createSlice({
  name: 'address',
  initialState,
  reducers: {
    setIsShipperLoading: (state, action) => {
      state.isShipperLoading = action.payload;
    },
    setShippers: (state, action) => {
      state.shippers = action.payload;
    },
    setConsignees: (state, action) => {
      state.consignees = action.payload;
    },
    setShipperOptions: (state, action) => {
      state.shipperOptions = action.payload;
    },
    setConsigneeOptions: (state, action) => {
      state.consigneeOptions = action.payload;
    },
    setSearchShipper: (state, action) => {
      state.searchShipper = action.payload;
    },
    setSearchConsignee: (state, action) => {
      state.searchConsignee = action.payload;
    },
  },
});

export const {
  setIsShipperLoading,
  setShippers,
  setConsignees,
  setShipperOptions,
  setConsigneeOptions,
  setSearchShipper,
  setSearchConsignee,
} = addressSlice.actions;

// Thunks
export const fetchShippers =
  (
    defaultId: string | null = null,
    defaultType: number = 1,
    setSelectFormData: any = null,
    type: string | null = null
  ): any =>
  async (dispatch: any) => {
    dispatch(setIsShipperLoading(true));

    try {
      const response = await listShippers({});

      if (response?.data && response?.status) {
        let shipperOptionsValue: any = [];
        let consigneeOptionsValue: any = [];

        response.data?.addressBooks?.forEach((result: any) => {
          if (result.type === 1) {
            shipperOptionsValue.push(result);
          } else {
            consigneeOptionsValue.push(result);
          }
        });

        dispatch(setShippers(shipperOptionsValue));
        dispatch(setConsignees(consigneeOptionsValue));

        const filteredShipperOptionsValue = getSelectBoxOptions(
          shipperOptionsValue.slice(0, 5),
          'id',
          'companyName'
        );
        const filteredConsigneeOptionsValue = getSelectBoxOptions(
          consigneeOptionsValue.slice(0, 5),
          'id',
          'companyName'
        );

        dispatch(setShipperOptions(filteredShipperOptionsValue));
        dispatch(setConsigneeOptions(filteredConsigneeOptionsValue));

        if (defaultId) {
          const newData: any = {};

          if (defaultType === 1) {
            newData.shipperId = shipperOptionsValue.find(
              (shipperOption: any) => shipperOption.id === defaultId
            );
          } else {
            newData.consigneeId = consigneeOptionsValue.find(
              (consigneeOption: any) => consigneeOption.id === defaultId
            );
          }

          if (setSelectFormData) {
            const responseData =
              type === 'shipper' ? newData.shipperId : newData.consigneeId;

            if (type === 'shipper') {
              const transformedData = {
                shipperId: {
                  value: responseData.id,
                  label: responseData.companyName,
                },
                shipperAddress: {
                  fullAddress: responseData.fullAddress,
                },
                isDiffshipperAdditionalServiceIds: false,
              };
              setSelectFormData((old: any) => ({
                ...old,
                ...transformedData,
              }));
            } else {
              const transformedData = {
                consigneeId: {
                  value: responseData.id,
                  label: responseData.companyName,
                },
                consigneeAddress: {
                  fullAddress: responseData.fullAddress,
                },
                isDiffconsigneeAdditionalServiceIds: false,
              };
              setSelectFormData((old: any) => ({
                ...old,
                ...transformedData,
              }));
            }
          }
        }
      }
    } catch (error) {
      console.error('Error fetching shippers:', error);
    } finally {
      dispatch(setIsShipperLoading(false));
    }
  };

export const searchShippers =
  (searchTerm: string): any =>
  async (dispatch: any, getState: any) => {
    const { shippers } = getState().addresses;

    if (searchTerm) {
      const filteredOptions = getSelectBoxOptions(
        shippers
          .filter((shipper: any) =>
            shipper?.companyName
              ?.toLowerCase()
              .includes(searchTerm.toLowerCase())
          )
          .slice(0, 5),
        'id',
        'companyName'
      );
      dispatch(setShipperOptions(filteredOptions));
    } else {
      const defaultOptions = getSelectBoxOptions(
        shippers.slice(0, 5),
        'id',
        'companyName'
      );
      dispatch(setShipperOptions(defaultOptions));
    }
  };

export const searchConsignees =
  (searchTerm: string): any =>
  async (dispatch: any, getState: any) => {
    const { consignees } = getState().addresses;

    if (searchTerm) {
      const filteredOptions = getSelectBoxOptions(
        consignees
          .filter((consignee: any) =>
            consignee.companyName
              .toLowerCase()
              .includes(searchTerm.toLowerCase())
          )
          .slice(0, 5),
        'id',
        'companyName'
      );
      dispatch(setConsigneeOptions(filteredOptions));
    } else {
      const defaultOptions = getSelectBoxOptions(
        consignees.slice(0, 5),
        'id',
        'companyName'
      );
      dispatch(setConsigneeOptions(defaultOptions));
    }
  };

export default addressSlice.reducer;
