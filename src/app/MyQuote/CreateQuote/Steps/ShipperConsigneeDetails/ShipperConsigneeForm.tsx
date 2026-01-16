import { yupResolver } from '@hookform/resolvers/yup';
import {
  ArrowUpRight,
  Command,
  CornerDownLeft,
} from '@untitled-ui/icons-react/build/cjs';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import AutoCompleteGoogle from 'src/components/AutoCompleteGoogle/AutoCompleteGoogle';
import ButtonCmp from 'src/components/ButtonCmp';
import InputText from 'src/components/InputText/InputText';
import MapBox from 'src/components/MapBox/MapBox';
import {
  setConsigneeOptions,
  setConsignees,
  setShipperOptions,
  setShippers,
} from 'src/redux/address.slice';
import { useAppDispatch } from 'src/redux/hooks';
import { createAddress, updateAddress } from 'src/services/AddressBookServices';
import { getSelectBoxOptions } from 'src/utils/CommonFunctions';
import * as Yup from 'yup';

import Address from '../../../AddressDetails/Address';

interface IAddress {
  address1: string;
  city: string;
  country: string;
  countryCode: string;
  fullAddress?: string;
  latitude?: string;
  longitude?: string;
  postal?: string;
  state?: string;
  stateCode?: string;
  streetNumber?: string;
  timezone?: string;
  additionalServiceIds?: number[];
}

interface IFormData {
  companyName?: string;
  address?: IAddress | null;
}

interface ShipperFormProps {
  handleEditShipper: (isEdit?: boolean) => () => void;
  id?: number | null;
  handleSaveShipper: (data: IFormData) => void;
  isShipper?: boolean;
  isOpenFromQuoting?: boolean;
  defaultCompanyName?: string;
  defaultAddress?: IAddress | null;
}

const ShipperConsigneeForm = ({
  handleEditShipper,
  id,
  handleSaveShipper,
  isShipper = true,
  isOpenFromQuoting = false,
  defaultCompanyName = '',
  defaultAddress = null,
}: ShipperFormProps) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { googleMapStatus } = useSelector((state: any) => state.map);
  const { shippers, consignees, shipperOptions, consigneeOptions } =
    useSelector((state: any) => state.addresses);

  const [isAddressOpen, setIsAddressOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const validationSchema = Yup.object().shape({
    companyName: Yup.string().required('Shipper name is required'),
    address: isOpenFromQuoting
      ? Yup.object()
          .shape({
            fullAddress: Yup.string().required('Shipper address is required'),
          })
          .required('Shipper address is required')
      : Yup.object()
          .shape({
            fullAddress: Yup.string().required('Shipper address is required'),
            address1: Yup.string().required('Address1 is required'),
            city: Yup.string().required('City is required'),
            country: Yup.string().required('Country is required'),
            countryCode: Yup.string().required('Country code is required'),
            latitude: Yup.string().required('Latitude is required'),
            longitude: Yup.string().required('Longitude is required'),
            postal: Yup.string().required('Postal code is required'),
            state: Yup.string().required('State is required'),
            stateCode: Yup.string().required('State code is required'),
            streetNumber: Yup.string().required('Street number is required'),
          })
          .required('Shipper address is required'),
  }) as Yup.ObjectSchema<IFormData>;

  const {
    watch,
    control,
    setValue,
    handleSubmit,
    clearErrors,
    formState: { errors },
  } = useForm<IFormData>({
    resolver: yupResolver(validationSchema),
    mode: 'onSubmit',
    defaultValues: {
      address: id
        ? isShipper
          ? shippers.find((shipper: any) => shipper.id === id)
          : consignees.find((consignee: any) => consignee.id === id) || null
        : defaultAddress || null,
      companyName: id
        ? isShipper
          ? shippers.find((shipper: any) => shipper.id === id)?.companyName
          : consignees.find((consignee: any) => consignee.id === id)
              ?.companyName || ''
        : defaultCompanyName || '',
    },
  });
  console.log('errors', errors);
  const watchShipperAddress = watch('address');
  const watchShipperFullAddress = watch('address')?.fullAddress;
  const watchCompanyName = watch('companyName');

  // Store initial form values - compute from same logic as defaultValues
  const initialValuesRef = useRef<IFormData | null>(null);
  useEffect(() => {
    if (initialValuesRef.current === null) {
      const initialAddress = id
        ? isShipper
          ? shippers.find((shipper: any) => shipper.id === id)
          : consignees.find((consignee: any) => consignee.id === id)
        : defaultAddress || null;
      const initialCompanyName = id
        ? isShipper
          ? shippers.find((shipper: any) => shipper.id === id)?.companyName
          : consignees.find((consignee: any) => consignee.id === id)
              ?.companyName || ''
        : defaultCompanyName || '';

      initialValuesRef.current = {
        companyName: initialCompanyName,
        address: initialAddress
          ? JSON.parse(JSON.stringify(initialAddress))
          : null,
      };
    }
  }, [id, isShipper, shippers, consignees, defaultCompanyName, defaultAddress]);

  // Compare current values with initial values
  const hasFormChanged = useMemo(() => {
    if (initialValuesRef.current === null) {
      return false;
    }

    // Compare company name
    if (watchCompanyName !== initialValuesRef.current.companyName) {
      return true;
    }

    // Compare address
    const currentAddress = watchShipperAddress;
    const initialAddress = initialValuesRef.current.address;

    // If both are null, no change
    if (!currentAddress && !initialAddress) {
      return false;
    }

    // If one is null and the other is not, there's a change
    if (!currentAddress || !initialAddress) {
      return true;
    }

    // Deep compare address objects
    const addressFields: (keyof IAddress)[] = [
      'fullAddress',
      'address1',
      'city',
      'country',
      'countryCode',
      'latitude',
      'longitude',
      'postal',
      'state',
      'stateCode',
      'streetNumber',
      'timezone',
    ];

    for (const field of addressFields) {
      if (currentAddress[field] !== initialAddress[field]) {
        return true;
      }
    }

    // Compare additionalServiceIds arrays
    const currentServiceIds =
      currentAddress.additionalServiceIds?.sort().join(',') || '';
    const initialServiceIds =
      initialAddress.additionalServiceIds?.sort().join(',') || '';

    if (currentServiceIds !== initialServiceIds) {
      return true;
    }

    return false;
  }, [watchCompanyName, watchShipperAddress]);

  const handleAddressInputChange = (value: string) => {
    // Handle string input from typing in the address field
    if (value === '') {
      setValue('address', null);
      clearErrors('address');

      return;
    }

    if (watchShipperAddress) {
      setValue('address', {
        ...watchShipperAddress,
        fullAddress: value,
      });
    } else {
      // Initialize address object if it doesn't exist
      setValue('address', {
        fullAddress: value,
        address1: '',
        city: '',
        country: '',
        countryCode: '',
        latitude: '',
        longitude: '',
        postal: '',
        state: '',
        stateCode: '',
        streetNumber: '',
        timezone: '',
        additionalServiceIds: [],
      });
    }
    clearErrors('address');
  };

  const handleAutocompleteChange = (value: any) => {
    if (!value) {
      if (!watchShipperFullAddress) {
        setValue('address', null);
      }

      return;
    }

    if (value.type === 'blur' || (value.target && value.type)) {
      if (!watchShipperFullAddress) {
        setValue('address', null);
      }

      return;
    }

    if (
      typeof value === 'object' &&
      !value.target &&
      (value.fullAddress === '' ||
        (!value.fullAddress && !value.address1 && !value.city))
    ) {
      setValue('address', null);

      return;
    }

    if (
      typeof value === 'object' &&
      !value.target &&
      value.fullAddress !== undefined
    ) {
      setValue('address', {
        ...(watchShipperAddress || {}),
        fullAddress: value.fullAddress ?? '',
        address1: value.address1 ?? watchShipperAddress?.address1 ?? '',
        city: value.city ?? watchShipperAddress?.city ?? '',
        country: value.country ?? watchShipperAddress?.country ?? '',
        countryCode:
          value.countryCode ?? watchShipperAddress?.countryCode ?? '',
        latitude: value.latitude ?? watchShipperAddress?.latitude ?? '',
        longitude: value.longitude ?? watchShipperAddress?.longitude ?? '',
        postal: value.postal ?? watchShipperAddress?.postal ?? '',
        state: value.state ?? watchShipperAddress?.state ?? '',
        stateCode: value.stateCode ?? watchShipperAddress?.stateCode ?? '',
        streetNumber:
          value.streetNumber ?? watchShipperAddress?.streetNumber ?? '',
        timezone: value.timezone ?? watchShipperAddress?.timezone ?? '',
        additionalServiceIds:
          value.additionalServiceIds ??
          watchShipperAddress?.additionalServiceIds ??
          [],
      });
      clearErrors('address');
    }
  };
  const MapComponent = useMemo(
    () => (
      <MapBox
        draggable={false}
        address={
          watchShipperAddress &&
          watchShipperAddress.fullAddress &&
          watchShipperAddress.fullAddress !== ''
            ? watchShipperAddress
            : null
        }
        id="shipperMap"
        isDefaultSatelliteView={true}
        onReverseAddressFunc={handleAutocompleteChange}
        className="rounded-lg bg-white h-full border border-utilityGray200"
      />
    ),
    [watchShipperAddress, watchShipperFullAddress]
  );

  const handleSave = useCallback(
    async (data: IFormData) => {
      if (id) {
        setIsLoading(true);
        const payload = {
          ...data.address,
          additionalServiceIds: data.address?.additionalServiceIds?.map(
            (serviceId: number) => +serviceId
          ),
          addressType: isShipper ? 'SHIPPER' : 'CONSIGNEE',
          companyName: data.companyName,
          limitedAccessType: null,
        };

        updateAddress({ id, ...payload })
          .then((result: any) => {
            if (result) {
              const updatedItem = {
                id: result.data.id,
                companyName: result.data.companyName,
                ...result.data,
              };

              // Update the arrays with the modified shipper/consignee
              if (isShipper) {
                const updatedShippers = shippers.map((item: any) =>
                  item.id === updatedItem.id ? updatedItem : item
                );
                dispatch(setShippers(updatedShippers));

                const updatedOptions = getSelectBoxOptions(
                  updatedShippers.slice(0, 5),
                  'id',
                  'companyName'
                );
                dispatch(setShipperOptions(updatedOptions));
              } else {
                const updatedConsignees = consignees.map((item: any) =>
                  item.id === updatedItem.id ? updatedItem : item
                );
                dispatch(setConsignees(updatedConsignees));

                const updatedOptions = getSelectBoxOptions(
                  updatedConsignees.slice(0, 5),
                  'id',
                  'companyName'
                );
                dispatch(setConsigneeOptions(updatedOptions));
              }

              const newData = {
                id: updatedItem.id,
                companyName: updatedItem.companyName,
                address: result.data[0].address,
                timezone: updatedItem.timezone,
              };
              console.log('newData', newData);
              handleSaveShipper(newData);
            }
          })
          .finally(() => {
            setIsLoading(false);
          });
      } else {
        setIsLoading(true);
        const payload = {
          ...data.address,
          additionalServiceIds: data.address?.additionalServiceIds?.map(
            (serviceId: number) => +serviceId
          ),
          id: null,
          addressType: isShipper ? 'SHIPPER' : 'CONSIGNEE',
          companyName: data.companyName,
          type: isShipper ? 1 : 2,
        };
        createAddress(payload)
          .then((result: any) => {
            if (result) {
              const newItem = {
                id: result.data.id,
                companyName: result.data.companyName,
                type: isShipper ? 1 : 2,
                ...result.data,
              };

              // Append the new shipper/consignee to the arrays
              if (isShipper) {
                const updatedShippers = [...shippers, newItem];
                dispatch(setShippers(updatedShippers));

                const updatedOptions = getSelectBoxOptions(
                  updatedShippers.slice(0, 5),
                  'id',
                  'companyName'
                );
                dispatch(setShipperOptions(updatedOptions));
              } else {
                const updatedConsignees = [...consignees, newItem];
                dispatch(setConsignees(updatedConsignees));

                const updatedOptions = getSelectBoxOptions(
                  updatedConsignees.slice(0, 5),
                  'id',
                  'companyName'
                );
                dispatch(setConsigneeOptions(updatedOptions));
              }

              const newData = {
                id: result.data.id,
                companyName: result.data.companyName,
                address: result.data.address,
              };
              handleSaveShipper(newData);
            }
          })
          .finally(() => {
            setIsLoading(false);
          });
      }
    },
    [
      id,
      isShipper,
      handleSaveShipper,
      dispatch,
      shippers,
      consignees,
      shipperOptions,
      consigneeOptions,
    ]
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Check for Cmd+Enter (Mac) or Ctrl+Enter (Windows/Linux)
      if (
        (event.metaKey || event.ctrlKey) &&
        (event.key === 'Enter' || event.key === 'Return')
      ) {
        if (!hasFormChanged || isLoading) {
          event.preventDefault();

          return;
        }
        event.preventDefault();
        handleSubmit(handleSave)();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleSubmit, handleSave, hasFormChanged, isLoading]);

  return (
    <>
      <div className="stepper-content-container">
        <div className="stepper-lable-wrap flex">
          <label className="stepper-label-common">
            {isShipper ? 'Shipper Name' : 'Consignee Name'}
            <span className="text-red-600 ml-[2px] leading-4 text-xs">*</span>
          </label>
        </div>
        <Controller
          name="companyName"
          control={control}
          render={({ field: { value }, fieldState: { error } }) => (
            <InputText
              inputName="companyName"
              placeholder={
                isShipper
                  ? t('QuotingHub.QuotingRequest.Enter_shipper_name')
                  : t('QuotingHub.QuotingDashboard.Enter_consignee_name')
              }
              parentClassName="w-full"
              value={value}
              onChangeFunc={(e) => {
                setValue('companyName', e.target.value);
                clearErrors('companyName');
              }}
              isError={!!error}
              maxLength={50}
            />
          )}
        />
      </div>
      <div className="stepper-content-container field-without-top-border">
        <div className="stepper-lable-wrap flex">
          <label className="stepper-label-common">
            {isShipper ? 'Shipper Address' : 'Consignee Address'}
            <span className="text-red-600 ml-[2px] leading-4 text-xs">*</span>
          </label>
        </div>
        <div className="flex-1 space-y-3">
          <div className="flex-1 flex gap-x-2">
            <Controller
              name={`address.fullAddress`}
              control={control}
              render={({ fieldState: { error } }) => (
                <AutoCompleteGoogle
                  inputName={`fullAddress`}
                  placeholder={t('QuotingHub.QuotingDashboard.Enter_address')}
                  className={`form_control truncate`}
                  labelClassName="mb-1.5 block w-full"
                  mapParentClass="w-full"
                  isClearable
                  onAddressInputChange={handleAddressInputChange}
                  onChangeFunc={handleAutocompleteChange}
                  onBlur={handleAutocompleteChange}
                  value={watchShipperFullAddress || ''}
                  errorText={!!errors?.address}
                  errorTextTooltip={
                    error?.type === 'manualWithTooltip' ? error?.message : null
                  }
                  disabled={false}
                />
              )}
            />

            <ButtonCmp
              type="button"
              className="btn-outline-primary"
              icon={<ArrowUpRight className="w-4 h-4" />}
              onClick={() => {
                setIsAddressOpen(true);
              }}
              disabled={false}
            >
              Open
            </ButtonCmp>
          </div>

          <div className="rounded-lg shadow-[0px_4px_8px_-2px_rgba(16,_24,_40,_0.10),_0px_2px_4px_-2px_rgba(16,_24,_40,_0.06)] overflow-hidden">
            {MapComponent}
          </div>
          <div className="flex justify-end gap-x-2">
            <ButtonCmp
              className="btn-link-secondary"
              size="none"
              onClick={handleEditShipper(false)}
            >
              {t('Common.Cancel')}
            </ButtonCmp>
            <ButtonCmp
              className="btn_primary"
              iconSide="right"
              size="md"
              onClick={handleSubmit(handleSave)}
              loading={isLoading}
              disabled={isLoading || !hasFormChanged}
              icon={
                <>
                  <Command className="w-4 h-4" />
                  <span>+</span>
                  <CornerDownLeft className="w-4 h-4" />
                </>
              }
            >
              {t('Common.Save')}
            </ButtonCmp>
          </div>
        </div>
      </div>
      <Address
        isOpen={isAddressOpen}
        mode={watchShipperAddress ? 'shipperAddress' : 'addressCreate'}
        handleClose={() => {
          setIsAddressOpen(false);
        }}
        setAddressData={(addressData: any) => {
          setValue('address', addressData);
          clearErrors('address');
        }}
        addressData={watchShipperAddress}
        status={googleMapStatus}
        alertMessageShow={true}
      />
    </>
  );
};
export default ShipperConsigneeForm;
