/* eslint-disable max-lines-per-function */
import { yupResolver } from '@hookform/resolvers/yup';
import { SearchLg } from '@untitled-ui/icons-react/build/cjs';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import CommonModal from 'src/components/CommonModal';
import InputText from 'src/components/InputText/InputText';
import NotFoundUI from 'src/components/NotFoundUI';
import Radio from 'src/components/Radio/Radio';
import { fetchShippers } from 'src/redux/address.slice';
import { logError } from 'src/services/LoggingService';
import {
  createShipper,
  deleteShippers,
  updateShipper,
} from 'src/services/ShipperService';
import WalToast from 'src/utils/WalToast';
import * as yup from 'yup';

import { limitedAccessList } from '../../AddressDetails/Address.const';
import Address from '../components/Address';
import Consignee from '../components/Consignee';
import Shipper from '../components/Shipper';
import { StepperFormData } from '../context';

interface StepShipperConsigneeProps {
  onNext: (handleSubmit: any) => void;
  quoteFormData: StepperFormData;
  setQuoteFormData: (data: StepperFormData) => void;
  headerBtnFunction: any;
}

const initAction = {
  mode: null,
  shipper: false,
  consignee: false,
};

export const initValidForm = {
  shipperId: true,
  shipperCompanyName: true,
  shipperAddress: true,
  consigneeId: true,
  consigneeCompanyName: true,
  consigneeAddress: true,
};

interface IFormData {
  shipperId: number | null;
  shipperCompanyName: string;
  shipperAddress: IMapAddress;
  consigneeId: number | null;
  consigneeCompanyName: string;
  consigneeAddress: IMapAddress;
}

interface IMapAddress {
  fullAddress: string;
  address1: string;
  city: string;
  state: string;
  country: string;
  postal: string;
  latitude: string;
  longitude: string;
  stateCode: string;
  countryCode: string;
  companyName?: string;
  streetNumber?: string | null;
}

export const initShipperAddress: IMapAddress = {
  fullAddress: '',
  address1: '',
  city: '',
  state: '',
  country: '',
  postal: '',
  latitude: '',
  longitude: '',
  stateCode: '',
  countryCode: '',
  companyName: '',
  streetNumber: '',
};

export const initConsigneeAddress: IMapAddress = {
  fullAddress: '',
  address1: '',
  city: '',
  state: '',
  country: '',
  postal: '',
  latitude: '',
  longitude: '',
  stateCode: '',
  countryCode: '',
  companyName: '',
  streetNumber: '',
};

export const initFormData: IFormData = {
  shipperId: null,
  shipperCompanyName: '',
  shipperAddress: initShipperAddress,
  consigneeId: null,
  consigneeCompanyName: '',
  consigneeAddress: initConsigneeAddress,
};

const initServiceValidForm = {
  limitedAccessOther: true,
};

// Validation schema
const validationSchema: any = yup.object().shape({
  shipperId: yup.number().required('Shipper is required'),
  shipperCompanyName: yup.string().when('shipperId', {
    is: (val: any) => !val || val === null,
    then: (schema) => schema.required('Company name is required'),
    otherwise: (schema) => schema,
  }),
  shipperAddress: yup.object().when('shipperId', {
    is: (val: any) => !val || val === null,
    then: (schema) =>
      schema.shape({
        fullAddress: yup.string().required('Address is required'),
        city: yup.string().required('City is required'),
        state: yup.string().required('State is required'),
        country: yup.string().required('Country is required'),
        postal: yup.string().required('Postal code is required'),
      }),
    otherwise: (schema) => schema,
  }),
  consigneeId: yup.number().required('Consignee is required'),
  consigneeCompanyName: yup.string().when('consigneeId', {
    is: (val: any) => !val || val === null,
    then: (schema) => schema.required('Company name is required'),
    otherwise: (schema) => schema,
  }),
  consigneeAddress: yup.object().when('consigneeId', {
    is: (val: any) => !val || val === null,
    then: (schema) =>
      schema.shape({
        fullAddress: yup.string().required('Address is required'),
        city: yup.string().required('City is required'),
        state: yup.string().required('State is required'),
        country: yup.string().required('Country is required'),
        postal: yup.string().required('Postal code is required'),
      }),
    otherwise: (schema) => schema,
  }),
});

const StepShipperConsignee: React.FC<StepShipperConsigneeProps> = ({
  onNext,
  quoteFormData,
  headerBtnFunction,
  setQuoteFormData,
}) => {
  const dispatch = useDispatch();
  const { serviceTypes, isServiceLoading, googleMapStatus } = useSelector(
    (state: any) => state.basic
  );
  const { shippers, consignees } = useSelector((state: any) => state.addresses);

  const initSelectFormData = {
    shipperId: quoteFormData?.shipperId ?? null,
    consigneeId: quoteFormData?.consigneeId ?? null,
    shipperAddress: quoteFormData?.shipperAddress?.fullAddress ?? null,
    consigneeAddress: quoteFormData?.consigneeAddress?.fullAddress ?? null,
    isDiffshipperAdditionalServiceIds: false,
    isDiffconsigneeAdditionalServiceIds: false,
  };

  const { t } = useTranslation();

  // React Hook Form setup
  const {
    control,
    setValue,
    watch,
    formState: { errors },
    handleSubmit,
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      shipperId: quoteFormData?.shipperId ?? undefined,
      shipperCompanyName: quoteFormData?.shipperCompanyName ?? '',
      shipperAddress: quoteFormData?.shipperAddress ?? initShipperAddress,
      consigneeId: quoteFormData?.consigneeId ?? undefined,
      consigneeCompanyName: quoteFormData?.consigneeCompanyName ?? '',
      consigneeAddress: quoteFormData?.consigneeAddress ?? initConsigneeAddress,
    },
  });

  const sectionRef = useRef<HTMLDivElement | null>(null);

  const [formData, setFormData] = useState<IFormData>({
    shipperId: quoteFormData?.shipperId ?? undefined,
    shipperAddress: {
      fullAddress: quoteFormData?.shipperAddress?.fullAddress ?? '',
      address1: quoteFormData?.shipperAddress?.address1 ?? '',
      postal: quoteFormData?.shipperAddress?.postal ?? '',
      city: quoteFormData?.shipperAddress?.city ?? '',
      state: quoteFormData?.shipperAddress?.state ?? '',
      country: quoteFormData?.shipperAddress?.country ?? '',
      longitude: quoteFormData?.shipperAddress?.longitude ?? '',
      latitude: quoteFormData?.shipperAddress?.latitude ?? '',
      stateCode: quoteFormData?.shipperAddress?.stateCode ?? '',
      countryCode: quoteFormData?.shipperAddress?.countryCode ?? '',
      streetNumber: quoteFormData?.shipperAddress?.streetNumber ?? '',
    },
    shipperCompanyName: quoteFormData?.shipperCompanyName ?? '',
    consigneeId: quoteFormData?.consigneeId ?? undefined,
    consigneeAddress: {
      fullAddress: quoteFormData?.consigneeAddress?.fullAddress ?? '',
      address1: quoteFormData?.consigneeAddress?.address1 ?? '',
      postal: quoteFormData?.consigneeAddress?.postal ?? '',
      city: quoteFormData?.consigneeAddress?.city ?? '',
      state: quoteFormData?.consigneeAddress?.state ?? '',
      country: quoteFormData?.consigneeAddress?.country ?? '',
      longitude: quoteFormData?.consigneeAddress?.longitude ?? '',
      latitude: quoteFormData?.consigneeAddress?.latitude ?? '',
      stateCode: quoteFormData?.consigneeAddress?.stateCode ?? '',
      countryCode: quoteFormData?.consigneeAddress?.countryCode ?? '',
      streetNumber: quoteFormData?.consigneeAddress?.streetNumber ?? '',
    },
    consigneeCompanyName: quoteFormData?.consigneeCompanyName ?? '',
  });

  const [selectFormData, setSelectFormData] = useState<any>(initSelectFormData);

  const [shipperAddress, setShipperAddress] = useState('');
  const [consigneeAddress, setConsigneeAddress] = useState('');
  const [action, setAction] = useState(initAction);

  const [isSwapAddress, setIsSwapAddress] = useState(true);

  const [addressData, setAddressData] = useState<IMapAddress>();
  const [validForm, setValidForm] = useState(initValidForm);

  const [selectedServices, setSelectedServices] = useState<number[]>(
    quoteFormData?.services?.services ?? []
  );
  const [isLimitedMore, setIsLimitedMore] = useState<boolean>(
    quoteFormData?.services?.limitedAccess ?? false
  );

  const [limitedAccessTypeList, setLimitedAccessTypeList] =
    useState<any>(limitedAccessList);

  const [limitedAccessSearch, setLimitedAccessSearch] = useState<string>('');
  const [limitedAccessType, setLimitedAccessType] = useState<string>(
    quoteFormData?.services?.limitedAccessType ?? ''
  );
  const [limitedAccessOther, setLimitedAccessOther] = useState<string>(
    quoteFormData?.services?.limitedAccessOther ?? ''
  );
  const [allowHandleChecked, setAllowHandleChecked] = useState<any>(false);

  const [isAccessTypeModalOpen, setIsAccessTypeModalOpen] =
    useState<boolean>(false);
  const [validServicesForm, setServicesValidForm] =
    useState(initServiceValidForm);
  const [isSaveChangesDisabled, setIsSaveChangesDisabled] =
    useState<boolean>(true);

  const [isCreateShipper, setIsCreateShipper] = useState(false);
  const [isSelectedShipper, setIsSelectedShipper] = useState(false);
  const [isCreateConsignee, setIsCreateConsignee] = useState(false);
  const [isSelectedConsignee, setIsSelectedConsignee] = useState(false);

  // Handle form submission and validation
  useEffect(() => {
    onNext(handleSubmit);
  }, [
    watch('shipperId'),
    watch('shipperCompanyName'),
    watch('shipperAddress'),
    watch('consigneeId'),
    watch('consigneeCompanyName'),
    watch('consigneeAddress'),
  ]);

  useEffect(() => {
    setQuoteFormData({
      ...quoteFormData,
      shipperId: formData?.shipperId ?? null,
      shipperCompanyName: formData?.shipperCompanyName ?? '',
      shipperAddress: formData?.shipperAddress ?? initShipperAddress,
      consigneeId: formData?.consigneeId ?? null,
      consigneeCompanyName: formData?.consigneeCompanyName ?? '',
      consigneeAddress: formData?.consigneeAddress ?? initConsigneeAddress,
    });
  }, [formData]);

  useEffect(() => {
    if (quoteFormData.shipperId) {
      setIsSelectedShipper(true);
    }

    if (quoteFormData.consigneeId) {
      setIsSelectedConsignee(true);
    }
  }, [quoteFormData.shipperId, quoteFormData.consigneeId]);

  const arraysAreDifferent = (arr1: any[], arr2: any[]) => {
    if (arr1?.length !== arr2?.length) return true;

    const sorted1 = [...arr1].sort();
    const sorted2 = [...arr2].sort();

    return !sorted1.every((item, index) => item === sorted2[index]);
  };

  useEffect(() => {
    if (formData) {
      const shipperData = shippers.find(
        (shipper: any) => shipper.id === formData?.shipperId
      );

      if (shipperData) {
        const filteredPickupServices = selectedServices.filter((id) =>
          serviceTypes?.PICKUP?.some((service: any) => service.id === id)
        );
        setSelectFormData((old: any) => ({
          ...old,
          isDiffshipperAdditionalServiceIds: arraysAreDifferent(
            shipperData.additionalServiceIds,
            filteredPickupServices
          ),
        }));
      } else {
        setSelectFormData((old: any) => ({
          ...old,
          isDiffshipperAdditionalServiceIds: false,
        }));
      }

      const consigneeData = consignees.find(
        (consignee: any) => consignee.id === formData?.consigneeId
      );

      if (consigneeData) {
        const filteredDeliveryServices = selectedServices.filter((id) =>
          serviceTypes?.DELIVERY?.some((service: any) => service.id === id)
        );
        setSelectFormData((old: any) => ({
          ...old,
          isDiffconsigneeAdditionalServiceIds: arraysAreDifferent(
            consigneeData.additionalServiceIds,
            filteredDeliveryServices
          ),
        }));
      } else {
        setSelectFormData((old: any) => ({
          ...old,
          isDiffconsigneeAdditionalServiceIds: false,
        }));
      }
    }
  }, [selectedServices, shippers, formData]);

  useEffect(() => {
    if (!allowHandleChecked) {
      setTimeout(() => {
        setAllowHandleChecked(true);
      }, 1500);
    }
  }, [allowHandleChecked]);

  useEffect(() => {
    if (isLimitedMore && allowHandleChecked) {
      setIsAccessTypeModalOpen(true);
      setIsSaveChangesDisabled(true);
      setLimitedAccessType('');
      setLimitedAccessOther('');
    }
  }, [isLimitedMore]);

  useEffect(() => {
    let filterTypes = limitedAccessList.filter((type: any) => {
      if (type.value === limitedAccessType) {
        return true;
      }

      return type.name
        .toLowerCase()
        .includes(limitedAccessSearch.toLowerCase());
    });
    setLimitedAccessTypeList(filterTypes);
  }, [limitedAccessSearch]);

  useEffect(() => {
    if (shipperAddress || consigneeAddress) {
      setIsSwapAddress(true);
    } else {
      setIsSwapAddress(false);
    }
  }, [shipperAddress, consigneeAddress]);

  const handleServiceUpdate = (
    serviceType: 'PICKUP' | 'DELIVERY',
    newServices: number[],
    currentServices: number[]
  ) => {
    const serviceTypeIds =
      serviceTypes?.[serviceType]?.map((s: any) => s.id) || [];

    const filteredServices = currentServices.filter(
      (serviceId) => !serviceTypeIds.includes(serviceId)
    );

    if (newServices && newServices.length > 0) {
      return [...filteredServices, ...newServices];
    }

    return filteredServices;
  };

  const getShipper = useCallback(
    (
      defaultId?: any,
      defaultType?: any,
      setSelectFormDataCallback?: any,
      type?: any
    ) => {
      dispatch(
        fetchShippers(
          defaultId,
          defaultType,
          setSelectFormDataCallback,
          type
        ) as any
      );
    },
    [dispatch]
  );

  const handleSelectChange = (name: any) => (event: any) => {
    const newData: any = {};

    newData[name] = event ? event.value : null;

    if (name === 'isInsureLoad') {
      newData[name] = event?.checked;
    } else {
      newData[name] = event ? event.value : null;
    }

    if (name === 'shipperId') {
      if (event && event.value && event.value !== 'create-shipper') {
        const shipper = shippers.find(
          (shipperData: any) => shipperData.id === event.value
        );

        newData.shipperCompanyName = shipper?.companyName;
        newData.shipperAddress = {
          fullAddress: shipper.fullAddress,
          address1: shipper.address1,
          postal: shipper.postal,
          city: shipper.city,
          state: shipper.state,
          country: shipper.country,
          longitude: shipper.longitude,
          latitude: shipper.latitude,
          stateCode: shipper.stateCode,
          countryCode: shipper.countryCode,
          streetNumber: shipper.streetNumber,
        };

        setSelectedServices((currentServices) =>
          handleServiceUpdate(
            'PICKUP',
            shipper.additionalServiceIds || [],
            currentServices
          )
        );

        setShipperAddress(shipper.fullAddress);

        if (consigneeAddress !== null && consigneeAddress !== '') {
          setIsSwapAddress(false);
        }
        setSelectFormData((old: any) => ({
          ...old,
          shipperAddress: newData.shipperAddress,
        }));
        setIsSelectedShipper(true);
      } else {
        newData.shipperCompanyName = '';
        newData.shipperAddress = initShipperAddress;
        setShipperAddress('');
        setIsSwapAddress(true);
        setSelectedServices((currentServices) =>
          handleServiceUpdate('PICKUP', [], currentServices)
        );
        setSelectFormData((old: any) => ({
          ...old,
          shipperAddress: '',
        }));
      }
    } else if (name === 'consigneeId') {
      if (event && event.value) {
        const consignee = consignees.find(
          (consigneeData: any) => consigneeData.id === event.value
        );
        newData.consigneeCompanyName = consignee.companyName;
        newData.consigneeAddress = {
          fullAddress: consignee.fullAddress,
          address1: consignee.address1,
          postal: consignee.postal,
          city: consignee.city,
          state: consignee.state,
          country: consignee.country,
          longitude: consignee.longitude,
          latitude: consignee.latitude,
          stateCode: consignee.stateCode,
          countryCode: consignee.countryCode,
          streetNumber: consignee.streetNumber,
        };

        setSelectedServices((currentServices) =>
          handleServiceUpdate(
            'DELIVERY',
            consignee.additionalServiceIds || [],
            currentServices
          )
        );

        setConsigneeAddress(consignee.fullAddress);
        setLimitedAccessType(consignee.limitedAccessType);

        if (shipperAddress !== null && shipperAddress !== '') {
          setIsSwapAddress(false);
        }
        setSelectFormData((old: any) => ({
          ...old,
          consigneeAddress: newData.consigneeAddress,
        }));
        setIsSelectedConsignee(true);
      } else {
        newData.consigneeCompanyName = '';
        newData.consigneeAddress = initConsigneeAddress;
        setConsigneeAddress('');
        setIsSwapAddress(true);
        setLimitedAccessType(
          limitedAccessTypeList.length > 0 ? limitedAccessTypeList[0].value : ''
        );
        setSelectedServices((currentServices) =>
          handleServiceUpdate('DELIVERY', [], currentServices)
        );
        setSelectFormData((old: any) => ({
          ...old,
          consigneeAddress: '',
        }));
      }
    }

    // Update react-hook-form values
    setValue(name, newData[name]);

    if (newData.shipperCompanyName !== undefined) {
      setValue('shipperCompanyName', newData.shipperCompanyName);
    }

    if (newData.shipperAddress !== undefined) {
      setValue('shipperAddress', newData.shipperAddress);
    }

    if (newData.consigneeCompanyName !== undefined) {
      setValue('consigneeCompanyName', newData.consigneeCompanyName);
    }

    if (newData.consigneeAddress !== undefined) {
      setValue('consigneeAddress', newData.consigneeAddress);
    }

    setFormData((old) => ({ ...old, ...newData }));
    setSelectFormData((old: any) => ({
      ...old,
      [name]: event,
    }));

    if (event?.value) {
      setValidForm({ ...validForm, [name]: true });

      if (name === 'consigneeId') {
        setValidForm({
          ...validForm,
          consigneeAddress: true,
          consigneeCompanyName: true,
        });
      }

      if (name === 'shipperId') {
        setValidForm({
          ...validForm,
          shipperAddress: true,
          shipperCompanyName: true,
        });
      }
    }
  };

  const handleAutocompleteChange = (name: string) => (value: any) => {
    if (value.type === 'blur') {
      return;
    }

    if (name === 'shipperAddress') {
      if (
        value?.city === '' ||
        value?.postal === '' ||
        value.postal?.length < 4
      ) {
        setShipperAddress(value?.fullAddress);
        setFormData((old) => ({ ...old, [name]: value }));
        setValue(name, value);
        setIsSwapAddress(true);

        return;
      }
      setIsSwapAddress(false);
      setValidForm({ ...validForm, shipperAddress: true });
    } else if (name === 'consigneeAddress') {
      if (
        value?.city === '' ||
        value?.postal === '' ||
        value.postal?.length < 4
      ) {
        setConsigneeAddress(value?.fullAddress);
        setFormData((old) => ({ ...old, [name]: value }));
        setValue(name, value);
        setIsSwapAddress(true);

        return;
      }
      setIsSwapAddress(false);
      setValidForm({ ...validForm, consigneeAddress: true });
    }

    setFormData((old) => {
      const newObj = { ...old, [name]: value };

      if (name === 'shipperAddress') {
        if (!old?.shipperId) {
          newObj.shipperCompanyName =
            value.companyName ?? old.shipperCompanyName;
          setValue('shipperCompanyName', newObj.shipperCompanyName);
        }
      } else {
        if (!old?.consigneeId) {
          newObj.consigneeCompanyName =
            value.companyName ?? old.consigneeCompanyName;
          setValue('consigneeCompanyName', newObj.consigneeCompanyName);
        }
      }

      setValue(name as any, value);

      return newObj;
    });
  };

  const handleInputChange = (event: any) => {
    const { name, value } = event.target;
    if (value !== null) setIsSwapAddress(false);

    setFormData((old: any) => ({ ...old, [name]: value }));
    setValue(name, value);

    if (value !== '' && value !== null) {
      setValidForm((old: any) => ({
        ...old,
        [name]: true,
      }));
    }
  };

  const handleActionType =
    (actionKey: any, mode: any = null) =>
    () => {
      if (mode === 'addressUpdate' && actionKey === 'shipper') {
        setAddressData(formData.shipperAddress);
      }

      if (mode === 'addressUpdate' && actionKey === 'consignee') {
        setAddressData(formData.consigneeAddress);
      }
      setAction((old) => ({ ...old, [actionKey]: true, mode }));
    };

  const saveShipperDetails = (type: string) => () => {
    let idToSave: any;
    let address: any;
    let companyName: any;
    let typeId: any;
    let serviceIds: any;
    let limitedAccess: any;

    if (type === 'shipper') {
      typeId = 1;
      idToSave = formData.shipperId;
      companyName = formData.shipperCompanyName;
      address = formData.shipperAddress;

      serviceIds = selectedServices.filter((serviceId) => {
        const service = serviceTypes?.PICKUP?.find(
          (s: any) => s.id === serviceId
        );

        return (
          service &&
          (service.name.toLowerCase().includes('pickup') ||
            service.name.toLowerCase().includes('origin'))
        );
      });

      serviceIds = Array.from(new Set(serviceIds));
    } else if (type === 'consignee') {
      typeId = 2;
      idToSave = formData.consigneeId;
      companyName = formData.consigneeCompanyName;
      address = formData.consigneeAddress;
      limitedAccess = isLimitedMore ? limitedAccessType : null;

      serviceIds = selectedServices.filter((serviceId) => {
        const service = serviceTypes?.DELIVERY?.find(
          (s: any) => s.id === serviceId
        );

        return (
          service &&
          (service.name.toLowerCase().includes('delivery') ||
            service.name.toLowerCase().includes('destination'))
        );
      });

      serviceIds = Array.from(new Set(serviceIds));
    }
    const data: any = {
      ...address,
      companyName,
      type: typeId,
      additionalServiceIds: serviceIds?.length ? serviceIds : null,
      limitedAccessType: limitedAccess,
    };

    if (
      companyName === '' ||
      address.fullAddress === '' ||
      typeof address !== 'object'
    ) {
      if (companyName === '') {
        if (type === 'shipper') {
          setValidForm((old) => ({ ...old, shipperCompanyName: false }));
        } else if (type === 'consignee') {
          setValidForm((old) => ({ ...old, consigneeCompanyName: false }));
        }
      }

      if (address.fullAddress === '' || typeof address !== 'object') {
        if (type === 'shipper') {
          setValidForm((old) => ({ ...old, shipperAddress: false }));
        } else if (type === 'consignee') {
          setValidForm((old) => ({ ...old, consigneeAddress: false }));
        }
      }

      return false;
    }

    if (idToSave) {
      updateShipper(idToSave, data)
        .then((result: any) => {
          if (result) {
            getShipper(idToSave, typeId, setSelectFormData, type);

            if (type === 'shipper') {
              setIsCreateShipper(false);
            } else {
              setIsCreateConsignee(false);
            }
          }
        })
        .catch(async (error: any) => {
          await logError(error, {
            errorMessage:
              error?.message || 'Error while saving shipper details',
            errorLocation: 'AddressDetailsForm: saveShipperDetails',
            storeInDatabase: true,
            logToConsole: true,
          });

          if (error?.response?.data?.code === 'E_MISSING_OR_INVALID_PARAMS') {
            WalToast.error(
              t('QuotingHub.QuotingDashboard.The_address_provided_is_invalid')
            );
          }
        });
    } else {
      createShipper(data)
        .then((result: any) => {
          if (result) {
            getShipper(result?.data?.id, typeId, setSelectFormData, type);

            if (result?.data?.id) {
              setFormData((old: any) => ({
                ...old,
                [`${type}Id`]: result.data.id,
              }));
            }

            if (type === 'shipper') {
              setSelectFormData((old: any) => ({
                ...old,
                shipperId: result.data.id,
              }));
            } else {
              setSelectFormData((old: any) => ({
                ...old,
                consigneeId: result.data.id,
              }));
            }
          }
        })
        .catch(async (error: any) => {
          await logError(error, {
            errorMessage:
              error?.message || 'Error while saving consignee details',
            errorLocation: 'AddressDetailsForm: saveShipperDetails',
            storeInDatabase: true,
            logToConsole: true,
          });

          if (error?.response?.data?.code === 'E_MISSING_OR_INVALID_PARAMS') {
            WalToast.error(
              t('QuotingHub.QuotingDashboard.The_address_provided_is_invalid')
            );
          } else if (error?.response?.data?.message) {
            WalToast.error(error?.response?.data?.message);
          }
        })
        .finally(() => {
          if (type === 'shipper') {
            setIsCreateShipper(false);
          } else {
            setIsCreateConsignee(false);
          }
        });
    }
  };

  useEffect(() => {
    if (formData?.shipperAddress?.fullAddress) {
      setShipperAddress(formData.shipperAddress.fullAddress);
    }

    if (formData?.consigneeAddress?.fullAddress) {
      setConsigneeAddress(formData.consigneeAddress.fullAddress);
    }
  }, [formData]);

  const handleDrawerClose = useCallback(() => {
    setAction(initAction);
  }, []);

  const handleAddressSelection = (value: any) => {
    if (action.shipper) {
      setShipperAddress(value.fullAddress);
      setFormData((old) => ({
        ...old,
        shipperAddress: value,
        shipperCompanyName: value?.companyName ?? '',
      }));
      setValue('shipperAddress', value);
      setValue('shipperCompanyName', value?.companyName ?? '');
      setValidForm((old) => ({ ...old, shipperAddress: true }));
    } else if (action.consignee) {
      setConsigneeAddress(value.fullAddress);
      setFormData((old) => ({
        ...old,
        consigneeAddress: value,
        consigneeCompanyName: value?.companyName ?? '',
      }));
      setValue('consigneeAddress', value);
      setValue('consigneeCompanyName', value?.companyName ?? '');
      setValidForm((old) => ({ ...old, consigneeAddress: true }));
    }
  };

  const handleModalClose =
    (closeStatus: boolean, type: 'shipper' | 'consignee') => () => {
      setAction(initAction);

      if (closeStatus) {
        const idToDelete =
          type === 'shipper' ? formData.shipperId : formData.consigneeId;

        if (idToDelete) {
          deleteShippers(idToDelete)
            .then((result: any) => {
              if (result) {
                const newData: any = {};
                let name = '';

                if (type === 'shipper') {
                  newData.shipperId = null;
                  newData.shipperCompanyName = '';
                  newData.shipperAddress = initShipperAddress;
                  setShipperAddress('');
                  name = 'shipperId';
                  setIsCreateShipper(false);
                  setIsSelectedShipper(false);
                } else if (type === 'consignee') {
                  newData.consigneeId = null;
                  newData.consigneeCompanyName = '';
                  newData.consigneeAddress = initConsigneeAddress;
                  setConsigneeAddress('');
                  name = 'consigneeId';
                  setIsCreateConsignee(false);
                  setIsSelectedConsignee(false);
                }
                setFormData((old) => ({ ...old, ...newData }));
                setSelectFormData((old: any) => ({
                  ...old,
                  [name]: null,
                  shipperAddress: null,
                  consigneeAddress: null,
                  isDiffshipperAdditionalServiceIds: false,
                  isDiffconsigneeAdditionalServiceIds: false,
                }));
                getShipper();
              }
            })
            .catch(async (error: any) => {
              await logError(error, {
                errorMessage:
                  error?.message || 'Error while deleting shipper details',
                errorLocation: 'AddressDetailsForm: handleModalClose',
                storeInDatabase: true,
                logToConsole: true,
              });
            });
        }
      }
    };

  const swapAddress = () => {
    if (isSwapAddress) {
      setConsigneeAddress(shipperAddress);
      setShipperAddress(consigneeAddress);
      setFormData((old) => ({
        ...old,
        consigneeAddress: formData.shipperAddress,
        shipperAddress: formData.consigneeAddress,
        shipperCompanyName: formData.consigneeCompanyName,
        consigneeCompanyName: formData.shipperCompanyName,
        shipperId: null,
        consigneeId: null,
      }));

      setValue('consigneeAddress', formData.shipperAddress);
      setValue('shipperAddress', formData.consigneeAddress);
      setValue('shipperCompanyName', formData.consigneeCompanyName);
      setValue('consigneeCompanyName', formData.shipperCompanyName);
      setValue('shipperId', undefined);
      setValue('consigneeId', undefined);
      setSelectFormData((old: any) => ({
        ...old,
        shipperId: null,
        consigneeId: null,
        shipperAddress: null,
        consigneeAddress: null,
        isDiffshipperAdditionalServiceIds: false,
        isDiffconsigneeAdditionalServiceIds: false,
      }));

      setSelectedServices([]);
      setIsLimitedMore(false);
      setLimitedAccessType(
        limitedAccessTypeList.length > 0 ? limitedAccessTypeList[0].value : ''
      );
      setLimitedAccessOther('');

      setIsCreateShipper(true);
      setIsCreateConsignee(true);
    }
  };

  useEffect(() => {
    headerBtnFunction?.(swapAddress);
  }, [swapAddress, formData, selectFormData]);

  const handleChange = (e: any) => {
    let { value, checked } = e.target;
    value = parseInt(value);

    if (checked) {
      setSelectedServices((old: any) => [...old, value]);

      if (e.target.name === 'limited_access_delivery') {
        setIsLimitedMore(true);
      }
    } else {
      let arr = selectedServices.filter((item: any) => item !== value);
      setSelectedServices(arr);

      if (e.target.name === 'limited_access_delivery') {
        setIsLimitedMore(false);
        setLimitedAccessOther('');
        setLimitedAccessType(
          limitedAccessTypeList.length > 0 ? limitedAccessTypeList[0].value : ''
        );
      }
    }
  };

  const isAccessTypeFormValid = () => {
    let valid = true;
    const validFormData = {
      limitedAccessOther: true,
    };

    if (limitedAccessType === 'other') {
      if (limitedAccessOther === '' || limitedAccessOther === null) {
        validFormData.limitedAccessOther = false;
        valid = false;
      }
    }

    setServicesValidForm((old) => ({ ...old, ...validFormData }));

    return valid;
  };

  const handleChangeRadio = (e: any) => {
    let { value, name } = e.target;

    if (name === 'limitedAccessType') {
      setLimitedAccessType(value);

      if (value === 'other') {
        setIsSaveChangesDisabled(limitedAccessOther.trim() === '');
      } else {
        setIsSaveChangesDisabled(false);
      }
    }

    if (value === 'other') {
      setTimeout(() => {
        const limitedAccessOtherInput = document.querySelector(
          'input[name="limitedAccessOther"]'
        ) as HTMLInputElement;

        if (limitedAccessOtherInput) {
          limitedAccessOtherInput.focus();
        }
      }, 1);
    }
  };

  const handleScroll = (callback: any) => {
    if (sectionRef.current) {
      const element = sectionRef.current;
      const rect = element.getBoundingClientRect();

      if (window.innerHeight - rect.bottom < 230) {
        callback(true);
      } else {
        callback(false);
      }
    }
  };

  return (
    <>
      <div className="space-y-5 [&>*]:pt-5 !pt-0" ref={sectionRef}>
        {/* Shipper Row */}
        <Shipper
          formData={formData}
          setFormData={setFormData}
          validForm={validForm}
          setValidForm={setValidForm}
          handleSelectChange={handleSelectChange}
          handleActionType={handleActionType}
          saveShipperDetails={saveShipperDetails}
          handleAutocompleteChange={handleAutocompleteChange}
          setShipperAddress={setShipperAddress}
          handleInputChange={handleInputChange}
          shipperAddress={shipperAddress}
          isShipperLoading={isServiceLoading}
          selectedServices={selectedServices}
          handleChange={handleChange}
          isCreateShipper={isCreateShipper}
          setIsCreateShipper={setIsCreateShipper}
          handleModalClose={handleModalClose}
          isSelectedShipper={isSelectedShipper}
          setIsSelectedShipper={setIsSelectedShipper}
          control={control}
          errors={errors}
        />

        {/* Consignee Row */}
        <Consignee
          formData={formData}
          setFormData={setFormData}
          validForm={validForm}
          setValidForm={setValidForm}
          handleSelectChange={handleSelectChange}
          selectedServices={selectedServices}
          handleAutocompleteChange={handleAutocompleteChange}
          setConsigneeAddress={setConsigneeAddress}
          consigneeAddress={consigneeAddress}
          handleActionType={handleActionType}
          saveShipperDetails={saveShipperDetails}
          handleInputChange={handleInputChange}
          isShipperLoading={isServiceLoading}
          serviceTypes={serviceTypes}
          handleChange={handleChange}
          isCreateConsignee={isCreateConsignee}
          setIsCreateConsignee={setIsCreateConsignee}
          isSelectedConsignee={isSelectedConsignee}
          setIsSelectedConsignee={setIsSelectedConsignee}
          handleModalClose={handleModalClose}
          control={control}
          errors={errors}
          handleScroll={handleScroll}
        />
      </div>
      <Address
        isOpen={
          action.mode === 'addressCreate' || action.mode === 'addressUpdate'
        }
        mode={action.mode}
        handleClose={handleDrawerClose}
        setAddressData={handleAddressSelection}
        addressType={action}
        addressData={addressData}
        status={googleMapStatus}
      />

      {isAccessTypeModalOpen && (
        <CommonModal
          title={t('QuotingHub.QuotingDashboard.Limited_access_delivery')}
          modalClassName="flex flex-col"
          handleClose={() => {
            setLimitedAccessSearch('');
            let option = document.querySelectorAll<HTMLInputElement>(
              'input[type="checkbox"][name="limited_access_delivery"]'
            );

            if (option?.length) {
              option[0].click();
            }
            setServicesValidForm(initServiceValidForm);
            setIsSaveChangesDisabled(true);
            setLimitedAccessType('');
            setLimitedAccessOther('');
            setIsAccessTypeModalOpen(false);
          }}
          size={'max-w-[688px] h-[90vh]'}
          secondaryBtnText={t('Common.Cancel')}
          primaryBtnText={t('Common.Save_Changes')}
          primaryBtnDisabled={isSaveChangesDisabled}
          primaryBtnOnClick={() => {
            if (isAccessTypeFormValid()) {
              setIsAccessTypeModalOpen(false);
            }
          }}
          secondaryBtnOnClick={() => {
            let option = document.querySelectorAll<HTMLInputElement>(
              'input[type="checkbox"][name="limited_access_delivery"]'
            );

            if (option?.length) {
              option[0].click();
            }
            setServicesValidForm(initServiceValidForm);
            setIsSaveChangesDisabled(true);
            setLimitedAccessType('');
            setLimitedAccessOther('');
            setIsAccessTypeModalOpen(false);
          }}
        >
          <div className="p-5 flex-1 flex flex-col overflow-y-auto">
            <InputText
              inputName="searchCarrier"
              placeholder={t('Common.Search')}
              className="bg-white focus:bg-white pl-8 placeholder:text-gray500 shadow-sm font-normal search-input"
              icon={
                <SearchLg className="absolute top-1/2 -translate-y-1/2 left-2 text-grayText h-4 w-4" />
              }
              value={limitedAccessSearch}
              isClearable
              onChangeFunc={(e) => setLimitedAccessSearch(e.target.value)}
              inputType="text"
              parentClassName="w-full mb-4"
            />

            {limitedAccessTypeList.length > 0 ? (
              <div className="rounded-lg border border-borderPrimary px-3 py-1 flex-1 overflow-y-auto custom-scrollbar-v2">
                {limitedAccessTypeList.map((val: any, i: any) => (
                  <div
                    className="flex sms:p-4 px-2 py-3 border-b border-utilityGray200 last:border-b-0"
                    key={`limited_${i}`}
                    onClick={() =>
                      handleChangeRadio({
                        target: {
                          name: 'limitedAccessType',
                          value: val.value,
                        },
                      })
                    }
                  >
                    <div className="flex items-center">
                      <div
                        className="flex items-center gap-2"
                        key={`service_${val.value}`}
                      >
                        <Radio
                          id={`service_${val.value}`}
                          onChangeFunc={handleChangeRadio}
                          inputName={'limitedAccessType'}
                          value={val.value}
                          checked={limitedAccessType === val.value}
                        />
                        <label
                          htmlFor={`service_${val.value}`}
                          className="text-sm text-textSecondary cursor-pointer font-medium"
                        >
                          {val.name}
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
                {limitedAccessType === 'other' && (
                  <div className="py-3 w-full">
                    <InputText
                      inputName="limitedAccessOther"
                      className={`form_control ${
                        !validServicesForm.limitedAccessOther
                          ? 'border border-red-500 border-solid'
                          : ''
                      }`}
                      placeholder={t(
                        'QuotingHub.QuotingDashboard.Please_describe_the_access_type'
                      )}
                      label=""
                      value={limitedAccessOther}
                      errorText={
                        !validServicesForm.limitedAccessOther ? true : false
                      }
                      onChangeFunc={(e) => {
                        setLimitedAccessOther(e.target.value);
                        setServicesValidForm((old) => ({
                          ...old,
                          [e.target.name]: true,
                        }));

                        if (limitedAccessType === 'other') {
                          if (e.target.value.trim() !== '') {
                            setIsSaveChangesDisabled(false);
                          } else {
                            setIsSaveChangesDisabled(true);
                          }
                        }
                      }}
                    />
                  </div>
                )}
              </div>
            ) : (
              <NotFoundUI
                containerClassName="!my-4 "
                iconClassName="!hidden"
                iconSecondaryClassName="!flex"
                iconSecondary={<SearchLg className="w-5 h-5 text-primary" />}
                title={t('QuotingHub.QuotingDashboard.No_Services_Found')}
                desc={t('QuotingHub.QuotingDashboard.No_Services_Found_Desc')}
              />
            )}
          </div>
        </CommonModal>
      )}
    </>
  );
};

export default StepShipperConsignee;
