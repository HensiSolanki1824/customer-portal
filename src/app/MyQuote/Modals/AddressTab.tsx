import { Edit02, InfoCircle } from '@untitled-ui/icons-react/build/cjs';
import React, { useEffect, useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import CheckBox from 'src/components/CheckBox';
import DeleteModal from 'src/components/DeleteModal';
import NotFoundUI from 'src/components/NotFoundUI';
import ShipperConsigneeSelector from 'src/components/ShipperConsigneeSelector/ShipperConsigneeSelector';
import TooltipCmp from 'src/components/TooltipCmp';
import useAddressDetails from 'src/hooks/useAddressDetails';
import {
  setConsigneeOptions,
  setConsignees,
  setShipperOptions,
  setShippers,
} from 'src/redux/address.slice';
import { setCreateOrderData } from 'src/redux/CreateOrders.slice';
import { isViewQuoteData } from 'src/redux/Quoting.slice';
import { deleteAddress } from 'src/services/AddressBookServices';
import { logError } from 'src/services/LoggingService';
import WalToast from 'src/utils/WalToast';

import Address from '../AddressDetails/Address';
import { IAddressInitFormData } from '../AddressDetails/Address.interface';
import {
  IAction,
  ILimitedAccessDeliveryData,
} from '../QuoteDetail/quote.interface';
import {
  addressInitFormData,
  consigneeFormKeys,
  initAction,
  shipperFormKeys,
} from '../quoteDetail.const';

import AdditionalServiceModal from './AdditionalServiceModal';
import EditShipperConsigneeForm from './EditShipperConsigneeForm';
import LimitedAccessDeliveryModal from './LimitedAccessDeliveryModal';

interface IProps {
  isShipper?: boolean;
}

const AddressTab = ({ isShipper = true }: IProps) => {
  const { t } = useTranslation();
  const isViewQuote = useSelector(isViewQuoteData);
  const dispatch = useDispatch();

  // Get data from useAddressDetails hook (from basic.slice and address.slice)
  const {
    isServiceLoading = false,
    serviceTypes = { PICKUP: [], DELIVERY: [] },
    googleMapStatus = null,
    shipperOptions = [],
    shippers = [],
    consignees = [],
    consigneeOptions = [],
    handleSearchShipper,
    handleSearchConsignee,
  } = useAddressDetails();

  const [addressData, setAddressData] =
    useState<IAddressInitFormData>(addressInitFormData);
  const [action, setAction] = useState<IAction>(initAction);
  const [isEditId, setIsEditId] = useState(false);
  const [isEditConsigneeId, setIsEditConsigneeId] = useState(false);
  const [isOpenFromAddNewShipper, setIsOpenFromAddNewShipper] =
    useState<boolean>(false);
  const [isOpenFromAddNewConsignee, setIsOpenFromAddNewConsignee] =
    useState<boolean>(false);
  const [deleteAction, setDeleteAction] = useState({
    mode: '',
    shipper: false,
    consignee: false,
    isContact: false,
    contactId: null as number | null,
  });
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    control,
    setValue,
    watch,
    getValues,
    clearErrors,
    formState: { errors },
  } = useFormContext();

  const selectedServices = watch('serviceId');

  const [
    shipperLatitude,
    shipperLongitude,
    consigneeLatitude,
    consigneeLongitude,
  ] = useWatch({
    control,
    name: [
      'shipperLatitude',
      'shipperLongitude',
      'consigneeLatitude',
      'consigneeLongitude',
    ],
  });

  const watchCompanyName = watch('companyName');
  const watchShipperAddress = watch('shipperAddress');
  const watchShipperFullAddress = watch('shipperAddress')?.fullAddress;
  const watchId = watch('id');
  const watchShipperId = watch('shipperId');

  const watchConsigneeCompanyName = watch('consigneeCompanyName');
  const watchConsigneeAddress = watch('consigneeAddress');
  const watchConsigneeFullAddress = watch('consigneeAddress')?.fullAddress;
  const watchConsigneeId = watch('consigneeId');

  useEffect(() => {
    const formData = getValues();

    if (formData && formData.shipperLatitude && formData.shipperLongitude) {
      const shipperAddressData = {
        fullAddress: formData.shipperFullAddress,
        address1: formData.shipperAddress1,
        city: formData.shipperCity,
        state: formData.shipperState,
        country: formData.shipperCountry,
        postal: formData.shipperPostal,
        latitude: formData.shipperLatitude,
        longitude: formData.shipperLongitude,
        stateCode: formData.shipperStateCode,
        countryCode: formData.shipperCountryCode,
        streetNumber: formData.shipperStreetNumber,
        companyName: formData.shipperCompanyName,
      };
      setAddressData((prev) => ({
        ...prev,
        shipperAddress: shipperAddressData,
      }));
    }

    if (formData && formData.consigneeLatitude && formData.consigneeLongitude) {
      const consigneeAddressData = {
        fullAddress: formData.consigneeFullAddress,
        address1: formData.consigneeAddress1,
        city: formData.consigneeCity,
        state: formData.consigneeState,
        country: formData.consigneeCountry,
        postal: formData.consigneePostal,
        latitude: formData.consigneeLatitude,
        longitude: formData.consigneeLongitude,
        stateCode: formData.consigneeStateCode,
        countryCode: formData.consigneeCountryCode,
        streetNumber: formData.consigneeStreetNumber,
        companyName: formData.consigneeCompanyName,
      };
      setAddressData((prev) => ({
        ...prev,
        consigneeAddress: consigneeAddressData,
      }));
    }
  }, [
    shipperLatitude,
    shipperLongitude,
    consigneeLatitude,
    consigneeLongitude,
  ]);

  const handleAddress = (key: string, value: any) => {
    const mapping = key === 'shipper' ? shipperFormKeys : consigneeFormKeys;
    Object.entries(mapping).forEach(([formKey, dataKey]) => {
      setValue(formKey, value[dataKey]);
    });
  };

  const handleAction =
    (type: string, isOpen: boolean = true, mode: any = '') =>
    () => {
      setAction((old) => ({ ...old, [type]: isOpen, mode }));
    };

  const handleClose = () => {
    setAction(initAction);
  };

  const handleServiceChange = (e: any) => {
    let { value, checked } = e.target;
    value = parseInt(value);

    const currentServices = Array.isArray(selectedServices)
      ? selectedServices
      : [];

    if (checked) {
      if (e.target.name === 'limited_access_delivery') {
        handleAction('limitedAccess')();
      } else {
        const servicesArray = [...currentServices, value];
        setValue('serviceId', servicesArray);
      }
      // const servicesString = servicesArray.join(',');
    } else {
      let filteredServices = currentServices.filter(
        (item: any) => item !== value
      );
      setValue('serviceId', filteredServices);

      if (e.target.name === 'limited_access_delivery') {
        setValue('limitedAccess', false);
        setValue('limitedAccessOther', '');
        setValue('limitedAccessType', '');
      }
    }
  };

  const handleEditService = (service: any) => () => {
    if (service?.slug === 'limited_access_delivery') {
      handleAction('limitedAccess')();
    }
  };

  const getList = (data: any) => (
    <div className="flex flex-wrap -m-1">
      {data.map((val: any) => (
        <div className="flex p-1 w-1/3" key={`service_${val.id}`}>
          <CheckBox
            id={`service_${val.id}`}
            onChangeFunc={handleServiceChange}
            name={val.slug}
            value={val.id}
            checked={selectedServices?.includes(val.id) || false}
            parentClassName="mt-px"
            disabled={val.isOnlyForFTL || isViewQuote}
          />
          <div className="leading-[0.9] space-x-1.5 flex items-center truncate pl-1.5 flex-1">
            {val.slug === 'pickup_appointment_required' ||
            val.slug === 'delivery_appointment_required' ||
            val.slug === 'after_hours_pickup' ? (
              <TooltipCmp message={val.name} childrenClassName="!flex">
                <label
                  htmlFor={`service_${val.id}`}
                  className={`leading-4 text-textSecondary text-xs font-medium truncate ${
                    isViewQuote ? '!cursor-not-allowed' : ''
                  } ${val.isOnlyForFTL ? 'line-through' : 'cursor-pointer'}`}
                >
                  {val.slug === 'pickup_appointment_required'
                    ? t('QuotingHub.Common.Pickup_Appointment')
                    : val.slug === 'delivery_appointment_required'
                    ? t('QuotingHub.Common.Delivery_Appointment')
                    : t('QuotingHub.Common.After_Hours_Pickup')}
                </label>
              </TooltipCmp>
            ) : (
              <label
                htmlFor={`service_${val.id}`}
                className={`leading-4 text-textSecondary text-xs font-medium truncate ${
                  isViewQuote ? '!cursor-not-allowed' : ''
                } ${val.isOnlyForFTL ? 'line-through' : 'cursor-pointer'}`}
              >
                {val.slug === 'after_hours_pickup'
                  ? t('QuotingHub.Common.After_Hours_Pickup')
                  : val.name}
              </label>
            )}
            {selectedServices?.includes(val.id) &&
            val.slug === 'limited_access_delivery' ? (
              <Edit02
                className="ml-2 w-4 h-4 cursor-pointer flex-none hover:text-primary"
                onClick={handleEditService(val)}
              />
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );

  const handleLimitedAccess = (data: ILimitedAccessDeliveryData) => {
    setValue('limitedAccess', true);
    setValue('limitedAccessOther', data.limitedAccessOther);
    setValue('limitedAccessType', data.selectedLimitedAccessType);
    const limitedAccessId = serviceTypes.DELIVERY.find(
      (val: any) => val.slug === 'limited_access_delivery'
    )?.id;
    const currentServiceId = getValues('serviceId') || [];
    const updatedServiceId = currentServiceId.includes(limitedAccessId)
      ? currentServiceId
      : [...currentServiceId, limitedAccessId];
    setValue('serviceId', updatedServiceId);
  };

  const handleAddressSelection = (value: any) => {
    handleAddress(action.shipper ? 'shipper' : 'consignee', value);
  };

  const resetForm = () => {
    setValue('companyName', '');
    setValue('shipperAddress', null);
    setValue('shipperFullAddress', '');
    setValue('shipperAddress1', null);
    setValue('shipperStreetNumber', null);
    setValue('shipperCity', null);
    setValue('shipperState', null);
    setValue('shipperCountry', null);
    setValue('shipperPostal', null);
    setValue('shipperLatitude', null);
    setValue('shipperLongitude', null);
    setValue('shipperStateCode', null);
    setValue('shipperCountryCode', null);
    setValue('shipperCompanyName', null);
  };

  const resetConsigneeForm = () => {
    setValue('consigneeCompanyName', '');
    setValue('consigneeAddress', null);
    setValue('consigneeFullAddress', '');
    setValue('consigneeAddress1', null);
    setValue('consigneeStreetNumber', null);
    setValue('consigneeCity', null);
    setValue('consigneeState', null);
    setValue('consigneeCountry', null);
    setValue('consigneePostal', null);
    setValue('consigneeLatitude', null);
    setValue('consigneeLongitude', null);
    setValue('consigneeStateCode', null);
    setValue('consigneeCountryCode', null);
  };

  const autoSelectContactIfSingle = (
    contacts: any[],
    isShipperContact: boolean = true
  ) => {
    const watchContactId = watch('contactId');
    const idField = isShipperContact ? watch('id') : watch('consigneeId');

    if (contacts.length === 1 && !watchContactId && idField) {
      const contact = contacts[0];

      if (contact?.id) {
        setValue('contactId', contact.id);
        setValue('contactName', contact.name || '');
        setValue('email', contact.email || '');
        const phoneNumber =
          contact.number && !contact.number.startsWith('+')
            ? `+${contact.number}`
            : contact.number || '';
        setValue('phoneNumber', phoneNumber);
      }
    }
  };

  const handleCreateNew = () => {
    setIsEditId(true);
    setValue('id', null);
    setValue('companyName', '');
    setValue('shipperAddress', null);
    clearErrors('addressMismatch' as any);
    setIsOpenFromAddNewShipper(true);
  };

  const handleCreateNewConsignee = () => {
    setIsEditConsigneeId(true);
    setValue('consigneeId', null);
    setValue('consigneeCompanyName', '');
    setValue('consigneeAddress', null);
    clearErrors('addressMismatch' as any);
    setIsOpenFromAddNewConsignee(true);
  };

  const handleSwitchShipper = () => {
    setValue('id', null);
    resetForm();
    clearErrors('addressMismatch' as any);
  };

  const handleSwitchConsignee = () => {
    setValue('consigneeId', null);
    resetConsigneeForm();
    clearErrors('addressMismatch' as any);
  };

  const handleCardActionType = (value: string) => () => {
    console.log('value======================>', value);

    if (value === 'edit_id') {
      setIsEditId(true);
    } else if (value === 'delete_id') {
      setDeleteAction({
        mode: 'delete',
        shipper: isShipper,
        consignee: !isShipper,
        isContact: false,
        contactId: null,
      });
    } else if (value === 'switch_id') {
      handleSwitchShipper();
    }
  };

  const handleCardActionTypeConsignee = (value: string) => () => {
    if (value === 'edit_id') {
      setIsEditConsigneeId(true);
    } else if (value === 'delete_id') {
      setDeleteAction({
        mode: 'delete',
        shipper: false,
        consignee: true,
        isContact: false,
        contactId: null,
      });
    } else if (value === 'switch_id') {
      handleSwitchConsignee();
    }
  };

  const handleEditShipper = (isEdit?: boolean) => () => {
    setIsEditId(isEdit ?? true);
  };

  const handleEditConsignee = (isEdit?: boolean) => () => {
    setIsEditConsigneeId(isEdit ?? true);
  };

  const handleSaveShipper = (data: any) => {
    setIsEditId(false);
    setValue('id', data.id);
    setValue('companyName', data.companyName);
    setValue('shipperAddress', data.address || data);

    if (data.address || data) {
      handleAddress('shipper', data.address || data);
    }
    clearErrors('addressMismatch' as any);
  };

  const handleSaveConsignee = (data: any) => {
    setIsEditConsigneeId(false);
    setValue('consigneeId', data.id);
    setValue('consigneeCompanyName', data.companyName);
    setValue('consigneeAddress', data.address || data);

    if (data.address || data) {
      handleAddress('consignee', data.address || data);
    }
    clearErrors('addressMismatch' as any);
  };

  const handleShipperChange = (onChange: any) => (value: any) => {
    if (value) {
      onChange(value.value);
      const data = isShipper
        ? shippers.find((shipperData: any) => shipperData.id === value.value)
        : consignees.find(
            (consigneeData: any) => consigneeData.id === value.value
          );

      if (data) {
        setValue('companyName', data.companyName);
        setValue('shipperAddress', data);
        handleAddress('shipper', data);
        autoSelectContactIfSingle(data?.contacts || [], true);
        clearErrors('addressMismatch' as any);
      }
    } else {
      onChange(null);
      resetForm();
    }
  };

  const handleConsigneeChange = (onChange: any) => (value: any) => {
    if (value) {
      onChange(value.value);
      const data = consignees.find(
        (consigneeData: any) => consigneeData.id === value.value
      );

      if (data) {
        setValue('consigneeCompanyName', data.companyName);
        setValue('consigneeAddress', data);
        handleAddress('consignee', data);
        autoSelectContactIfSingle(data?.contacts || [], false);
        clearErrors('addressMismatch' as any);
      }
    } else {
      onChange(null);
      resetConsigneeForm();
    }
  };

  useEffect(() => {
    if (watchId) {
      const currentLatitude = getValues('shipperLatitude');

      if (watchShipperAddress && currentLatitude) {
        return;
      }

      const data = isShipper
        ? shippers.find((shipperData: any) => shipperData.id === watchId)
        : consignees.find((consigneeData: any) => consigneeData.id === watchId);

      if (data) {
        setValue('companyName', data.companyName);
        setValue('shipperAddress', data);
        handleAddress('shipper', data);
        autoSelectContactIfSingle(data?.contacts || []);
        clearErrors('addressMismatch' as any);
      }
    } else {
      const currentLatitude = getValues('shipperLatitude');

      if (!currentLatitude && !watchShipperAddress) {
        resetForm();
      }
    }
  }, [shippers, consignees, watchId, isShipper]);

  useEffect(() => {
    if (watchShipperId) {
      const currentLatitude = getValues('shipperLatitude');

      if (watchShipperAddress && currentLatitude) {
        return;
      }

      const data = shippers.find(
        (shipperData: any) => shipperData.id === watchShipperId
      );

      if (data) {
        setValue('companyName', data.companyName);
        setValue('shipperAddress', data);
        handleAddress('shipper', data);
      }
    }
  }, [watchShipperId, shippers]);

  useEffect(() => {
    if (watchConsigneeId) {
      const currentConsigneeLatitude = getValues('consigneeLatitude');

      if (watchConsigneeAddress && currentConsigneeLatitude) {
        return;
      }

      const data = consignees.find(
        (consigneeData: any) => consigneeData.id === watchConsigneeId
      );

      if (data) {
        setValue('consigneeCompanyName', data.companyName);
        setValue('consigneeAddress', data);
        handleAddress('consignee', data);
        autoSelectContactIfSingle(data?.contacts || [], false);
        clearErrors('addressMismatch' as any);
      }
    } else {
      const currentConsigneeLatitude = getValues('consigneeLatitude');

      if (!currentConsigneeLatitude && !watchConsigneeAddress) {
        resetConsigneeForm();
      }
    }
  }, [consignees, watchConsigneeId]);

  useEffect(() => {
    if (!isEditId) {
      setIsOpenFromAddNewShipper(false);
    }
  }, [isEditId]);

  useEffect(() => {
    if (!isEditConsigneeId) {
      setIsOpenFromAddNewConsignee(false);
    }
  }, [isEditConsigneeId]);

  const handleModalClose = (closeStatus: boolean) => () => {
    setDeleteAction({
      mode: '',
      shipper: false,
      consignee: false,
      isContact: false,
      contactId: null,
    });

    if (closeStatus) {
      setIsDeleting(true);

      const idToDelete = deleteAction.shipper
        ? watchId
          ? +watchId
          : +watchShipperId
        : watchConsigneeId
        ? +watchConsigneeId
        : null;

      if (idToDelete) {
        deleteAddress(idToDelete.toString())
          .then((result: any) => {
            if (result) {
              if (deleteAction.shipper) {
                setValue('id', null);
                setValue('companyName', '');
                setValue('shipperAddress', '');
                setValue('shipperFullAddress', '');
                setValue('shipperAddress1', null);
                setValue('shipperStreetNumber', null);
                setValue('shipperCity', null);
                setValue('shipperState', null);
                setValue('shipperCountry', null);
                setValue('shipperPostal', null);
                setValue('shipperLatitude', null);
                setValue('shipperLongitude', null);
                setValue('shipperStateCode', null);
                setValue('shipperCountryCode', null);
                setValue('shipperCompanyName', null);
              } else {
                setValue('consigneeId', null);
                setValue('consigneeCompanyName', '');
                setValue('consigneeAddress', '');
                setValue('consigneeFullAddress', '');
                setValue('consigneeAddress1', null);
                setValue('consigneeStreetNumber', null);
                setValue('consigneeCity', null);
                setValue('consigneeState', null);
                setValue('consigneeCountry', null);
                setValue('consigneePostal', null);
                setValue('consigneeLatitude', null);
                setValue('consigneeLongitude', null);
                setValue('consigneeStateCode', null);
                setValue('consigneeCountryCode', null);
              }

              if (deleteAction.shipper) {
                const updatedShippers = shippers.filter(
                  (shipper: any) => shipper.id !== idToDelete
                );
                const updatedShipperOptions = shipperOptions.filter(
                  (option: any) => option.value !== idToDelete
                );
                dispatch(setShippers(updatedShippers));
                dispatch(setShipperOptions(updatedShipperOptions));
              } else {
                const updatedConsignees = consignees.filter(
                  (consignee: any) => consignee.id !== idToDelete
                );
                const updatedConsigneeOptions = consigneeOptions.filter(
                  (option: any) => option.value !== idToDelete
                );
                dispatch(setConsignees(updatedConsignees));
                dispatch(setConsigneeOptions(updatedConsigneeOptions));
              }

              const updateData = deleteAction.shipper
                ? { shipperDetails: null }
                : { consigneeDetails: null };

              dispatch(setCreateOrderData({ data: updateData }));

              const successMessage = deleteAction.shipper
                ? 'Shipper deleted successfully'
                : 'Consignee deleted successfully';
              WalToast.success(successMessage);

              if (deleteAction.shipper) {
                setIsEditId(false);
              } else {
                setIsEditConsigneeId(false);
              }
            }
          })
          .catch(async (error: any) => {
            const errorMessage =
              error?.response?.data?.message ||
              (deleteAction.shipper
                ? 'Error deleting shipper'
                : 'Error deleting consignee');
            WalToast.error(errorMessage);

            await logError(error, {
              errorMessage:
                error?.message || 'Error while deleting shipper/consignee',
              errorLocation: 'AddressTab: handleModalClose',
              storeInDatabase: true,
              logToConsole: true,
            });
          })
          .finally(() => {
            setIsDeleting(false);
          });
      } else {
        setIsDeleting(false);
      }
    }
  };

  return (
    <>
      <div className="space-y-1.5">
        <h6 className="text-grayLight900 text-xs font-medium">
          {t('Common.Shipper_Details')}
          <span className="text-red-600 ms-[2px] leading-4 text-xs">*</span>
        </h6>
        <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25 flex flex-wrap gap-x-2 space-y-3">
          <ShipperConsigneeSelector
            control={control}
            isShipper={isShipper}
            isEditId={isEditId}
            watchCompanyName={watchCompanyName}
            watchShipperAddress={watchShipperAddress}
            watchShipperFullAddress={watchShipperFullAddress}
            shipperOptions={shipperOptions}
            consigneeOptions={consigneeOptions}
            errors={errors}
            handleShipperChange={handleShipperChange}
            handleCreateNew={handleCreateNew}
            handleCardActionType={handleCardActionType}
            isAddressLoading={!!watchShipperAddress && !watchShipperFullAddress}
            showDeleteOption={!!watchId || !!watchShipperId}
            onInputChange={(e: any, { action: inputAction }: any) => {
              if (
                inputAction === 'input-change' ||
                inputAction === 'input-blur' ||
                inputAction === 'input-clear'
              ) {
                if (isShipper) {
                  handleSearchShipper(e);
                } else {
                  handleSearchConsignee(e);
                }
              }
            }}
          />
          {isEditId && (
            <EditShipperConsigneeForm
              handleEditShipper={handleEditShipper}
              id={
                isOpenFromAddNewShipper
                  ? undefined
                  : watchId
                  ? +watchId
                  : +watchShipperId
              }
              handleSaveShipper={handleSaveShipper}
              isShipper={isShipper}
              isOpenFromQuoting={true}
              initialCompanyName={watchCompanyName}
              initialAddress={watchShipperAddress}
            />
          )}
          <div className="space-y-1.5 w-full">
            <div className="flex items-center gap-x-1.5 mb-1.5">
              <h6 className="form_label block mb-0">
                {t('QuotingHub.Common.Pickup_Additional_Services')}
              </h6>
              <div
                className={`cursor-pointer ${
                  isServiceLoading ? 'custom-loading' : ''
                }`}
                onClick={handleAction('service')}
              >
                <TooltipCmp
                  message={t('QuotingHub.Common.Pickup_Additional_Services')}
                >
                  <InfoCircle className="h-3.5 w-3.5 cursor-pointer text-primary" />
                </TooltipCmp>
              </div>
            </div>

            <div className="rounded-lg border border-utilityGray200 bg-white shadow-sm p-3">
              {!isServiceLoading && serviceTypes.PICKUP?.length > 0 ? (
                getList(serviceTypes.PICKUP)
              ) : isServiceLoading ? (
                <div className="flex flex-wrap -m-1">
                  {Array.from({ length: 12 }).map((_, index) => (
                    <div className="flex p-1 w-1/3" key={`service_${index}`}>
                      <CheckBox
                        id={`service_abc`}
                        onChangeFunc={handleServiceChange}
                        name="abc"
                        value="xyz"
                        checked={false}
                        parentClassName="mt-0.5 custom-loading"
                      />
                      <div className="flex leading-4">
                        <label
                          htmlFor={`service_abc`}
                          className={`md:ml-2 ml-1.5 text-sm leading-4 text-textSecondary font-medium xxl:me-2.5 me-1.5 custom-loading`}
                        >
                          fdgjdflkjgkldjflgdl
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <NotFoundUI
                  iconClassName="!hidden"
                  title={t('QuotingHub.QuotingDashboard.No_Services_Found')}
                  desc={t(
                    'QuotingHub.QuotingDashboard.No_Pickup_service_found'
                  )}
                  containerClassName="!h-auto !my-5"
                />
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="space-y-1.5">
        <h6 className="text-grayLight900 text-xs font-medium">
          {t('Common.Consignee_Details')}
          <span className="text-red-600 ms-[2px] leading-4 text-xs">*</span>
        </h6>
        <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25 flex flex-wrap gap-x-2 space-y-3">
          <ShipperConsigneeSelector
            control={control}
            isShipper={false}
            isEditId={isEditConsigneeId}
            watchCompanyName={watchConsigneeCompanyName}
            watchShipperAddress={watchConsigneeAddress}
            watchShipperFullAddress={watchConsigneeFullAddress}
            shipperOptions={shipperOptions}
            consigneeOptions={consigneeOptions}
            errors={errors}
            handleShipperChange={handleConsigneeChange}
            handleCreateNew={handleCreateNewConsignee}
            handleCardActionType={handleCardActionTypeConsignee}
            fieldName="consigneeId"
            isAddressLoading={
              !!watchConsigneeAddress && !watchConsigneeFullAddress
            }
            showDeleteOption={!!watchConsigneeId}
            onInputChange={(e: any, { action: inputAction }: any) => {
              if (
                inputAction === 'input-change' ||
                inputAction === 'input-blur' ||
                inputAction === 'input-clear'
              ) {
                handleSearchConsignee(e);
              }
            }}
          />
          {isEditConsigneeId && (
            <EditShipperConsigneeForm
              handleEditShipper={handleEditConsignee}
              id={
                isOpenFromAddNewConsignee
                  ? undefined
                  : watchConsigneeId
                  ? +watchConsigneeId
                  : undefined
              }
              handleSaveShipper={handleSaveConsignee}
              isShipper={false}
              isOpenFromQuoting={true}
              initialCompanyName={watchConsigneeCompanyName}
              initialAddress={watchConsigneeAddress}
            />
          )}
          <div className="space-y-1.5 w-full">
            <div className="flex items-center gap-x-1.5 mb-1.5">
              <h6 className="text-textSecondary text-xs font-medium">
                {t('QuotingHub.Common.Delivery_Additional_Services')}
              </h6>
              <div
                className={`cursor-pointer ${
                  isServiceLoading ? 'custom-loading' : ''
                }`}
                onClick={handleAction('delivery')}
              >
                <TooltipCmp
                  message={t('QuotingHub.Common.Delivery_Additional_Services')}
                >
                  <InfoCircle className="h-3.5 w-3.5 cursor-pointer text-primary" />
                </TooltipCmp>
              </div>
            </div>
            <div className="rounded-lg border border-utilityGray200 bg-white shadow-sm p-3">
              {!isServiceLoading && serviceTypes.DELIVERY?.length ? (
                getList(serviceTypes.DELIVERY)
              ) : isServiceLoading ? (
                <div className="flex flex-wrap -m-1">
                  {Array.from({ length: 12 }).map((_, index) => (
                    <div className="flex p-1 w-1/3" key={`service_${index}`}>
                      <CheckBox
                        id={`service_abc`}
                        onChangeFunc={handleServiceChange}
                        name="abc"
                        value="xyz"
                        checked={false}
                        parentClassName="mt-0.5 custom-loading"
                      />
                      <div className="flex leading-4">
                        <label
                          htmlFor={`service_abc`}
                          className={`md:ml-2 ml-1.5 text-sm leading-4 text-textSecondary font-medium xxl:me-2.5 me-1.5 custom-loading`}
                        >
                          Test Service Abc
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <NotFoundUI
                  iconClassName="!hidden"
                  title={t('QuotingHub.QuotingDashboard.No_Services_Found')}
                  desc={t(
                    'QuotingHub.QuotingDashboard.No_delivery_Services_found_desc'
                  )}
                  containerClassName="!h-auto !my-5"
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {(action.service || action.delivery) && (
        <AdditionalServiceModal
          handleClose={handleAction(
            action.service ? 'service' : 'delivery',
            false
          )}
          services={
            serviceTypes?.[action.service ? 'PICKUP' : 'DELIVERY'] || []
          }
          title={`${action.service ? 'Pickup' : 'Delivery'} ${t(
            'Common.Additional_Services'
          )} `}
        />
      )}
      {action.limitedAccess && (
        <LimitedAccessDeliveryModal
          handleClose={handleAction('limitedAccess', false)}
          handleLimitedAccess={handleLimitedAccess}
          defaultFormValues={{
            limitedAccessType: watch('limitedAccessType') || '',
            limitedAccessOther: watch('limitedAccessOther') || '',
          }}
        />
      )}
      <Address
        isOpen={
          action.mode === 'addressCreate' || action.mode === 'addressUpdate'
        }
        status={googleMapStatus}
        mode={action.mode}
        handleClose={handleClose}
        setAddressData={handleAddressSelection}
        addressData={
          action.shipper
            ? addressData.shipperAddress
            : addressData.consigneeAddress
        }
        isViewQuote={isViewQuote}
        isDefaultSatelliteView={true}
        isOpenFromQuoting={true}
      />
      {deleteAction.mode === 'delete' && (
        <DeleteModal
          handleClose={handleModalClose}
          moduleTitle={t('Orders.remove_from_wal_hq', {
            companyName: deleteAction.shipper
              ? watchCompanyName || ''
              : watchConsigneeCompanyName || '',
          })}
          moduleName={
            deleteAction.shipper ? t('Common.Shipper') : t('Common.Consignee')
          }
          isDeleteLoading={isDeleting}
        />
      )}
    </>
  );
};

export default AddressTab;
