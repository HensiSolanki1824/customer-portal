/* eslint-disable max-lines-per-function */
import {
  ArrowUpRight,
  Calendar,
  InfoCircle,
  SearchLg,
} from '@untitled-ui/icons-react/build/cjs';
import moment from 'moment';
import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import AdditionalServiceInfoModal from 'src/app/AddressBook/Modals/AdditionalServiceInfoModal';
import AddressDetailsModal from 'src/app/AddressBook/Modals/AddressDetailsModal';
import AlertMessage from 'src/components/AlertMessage';
import AutoCompleteGoogle from 'src/components/AutoCompleteGoogle/AutoCompleteGoogle';
import ButtonCmp from 'src/components/ButtonCmp';
import CheckBox from 'src/components/CheckBox';
import CommonModal from 'src/components/CommonModal';
import DateSelect from 'src/components/DateSelect/DateSelect';
import InputText from 'src/components/InputText/InputText';
import NotFoundUI from 'src/components/NotFoundUI';
import Radio from 'src/components/Radio/Radio';
import SelectBox from 'src/components/SelectBox/SelectBox';
import TabButton from 'src/components/TabButton';
import TooltipCmp from 'src/components/TooltipCmp';
import { RootState } from 'src/redux/store';
import {
  formatDateValue,
  getDateWithSuffixFormat,
} from 'src/utils/CommonFunctions';

import {
  classOptions,
  initConsigneeAddress,
  initShipperAddress,
  initValidForm,
  urgencyOptions,
} from '../AddressDetails/Address.const';
import { IMapAddress } from '../AddressDetails/Address.interface';
import { DATE_FORMAT } from '../quote.const';

import { limitedAccessList } from './editQuoteDetail.const';
import AddressLoading from './skeletons/AddressLoading';
import { isValidAddress } from './validation.helpers';

interface IFormData {
  [key: string]: any;
  customerMasterId: any;
  shipperId: number | null;
  shipperCompanyName: string;
  shipperAddress: IMapAddress;
  pickupDate: any;
  consigneeId: number | null;
  consigneeCompanyName: string;
  consigneeAddress: IMapAddress;
}

const initFormData: IFormData = {
  customerMasterId: '',
  shipperId: null,
  shipperCompanyName: '',
  shipperAddress: initShipperAddress,
  pickupDate: new Date().toISOString(),
  consigneeId: null,
  consigneeCompanyName: '',
  consigneeAddress: initConsigneeAddress,
  classification: 'ltl',
  urgency: 'live',
};

const initAction = {
  mode: '',
  shipper: false,
  consignee: false,
  tailgate: false,
  unusual: false,
};

const initServiceValidForm = {
  limitedAccessOther: true,
};

interface IProps {
  quoteFormData: any;
  setSubmitAction: any;
  setQuoteFormData: any;
  isUpdateLoading: any;
  setIsUpdateLoading: any;
  updateQuoteDetail: any;
  isQuoteLoading: any;
  tabArray: any;
  activeTab: any;
  setActiveTab: any;
  quoteData: any;
  quoteId: any;
  serviceTypes: any;
  handleClose: any;
  status: any;
  validFormDetail: any;
  isViewQuote?: any;
  setIsDisplayDimensionsDetail?: any;
  isServiceLoading: any;
  isEditQuoteDisabled: boolean;
  setIsEditQuoteDisabled: any;
  isEditQuoteFormDataChanged: any;
  isStatusWonOrLost?: boolean;
}

const AddressTab = ({
  quoteFormData,
  setSubmitAction,
  setQuoteFormData,
  isUpdateLoading,
  setIsUpdateLoading,
  updateQuoteDetail,
  isQuoteLoading,
  tabArray,
  activeTab,
  setActiveTab,
  quoteData,
  quoteId,
  serviceTypes,
  handleClose,
  status,
  validFormDetail,
  isViewQuote = false,
  setIsDisplayDimensionsDetail = () => {},
  isServiceLoading,
  isEditQuoteDisabled,
  setIsEditQuoteDisabled,
  isEditQuoteFormDataChanged,
  isStatusWonOrLost = false,
}: IProps) => {
  const [isLoading, setIsLoading] = useState(isQuoteLoading);

  const [formData, setFormData] = useState<IFormData>(
    quoteFormData?.addressDetail ?? initFormData
  );
  const appearance = useSelector((state: RootState) => state.basic.appearance);
  const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const [validForm, setValidForm] = useState(initValidForm);
  const [validServicesForm, setServicesValidForm] =
    useState(initServiceValidForm);
  const [shipperAddress, setShipperAddress] = useState('');
  const [consigneeAddress, setConsigneeAddress] = useState('');

  const [selectedServices, setSelectedServices] = useState<number[]>([]);

  const [pickup1pmError, setPickup1pmError] = useState(false);
  const [tomorrowDayName, setTomorrowDayName] = useState('');
  const [isTailgate, setIsTailgate] = useState<any>(
    quoteFormData?.services?.isTailgate ?? []
  );
  const [action, setAction] = useState(initAction);
  const [isLimitedMore, setIsLimitedMore] = useState<boolean>(
    quoteFormData?.services?.limitedAccess ?? false
  );
  const [limitedAccessTypeList, setLimitedAccessTypeList] =
    useState<any>(limitedAccessList);

  const [limitedAccessSearch, setLimitedAccessSearch] = useState<string>('');
  const [limitedAccessType, setLimitedAccessType] = useState<string>(
    quoteFormData?.services?.limitedAccessType ??
      (limitedAccessTypeList?.length > 0 ? limitedAccessTypeList[0].value : '')
  );
  const [limitedAccessOther, setLimitedAccessOther] = useState<string>(
    quoteFormData?.services?.limitedAccessOther ?? ''
  );
  const [allowHandleChecked, setAllowHandleChecked] = useState<any>(false);
  const [addressData, setAddressData] = useState<IMapAddress>();
  const [isAccessTypeModalOpen, setIsAccessTypeModalOpen] =
    useState<boolean>(false);
  const [isValid] = useState(true);
  const [isSaveChangesDisabled, setIsSaveChangesDisabled] =
    useState<boolean>(true);
  const { t } = useTranslation();

  useEffect(() => {
    setSubmitAction((old: any) => ({
      ...old,
      isUpdateAddress: true,
    }));

    if (validFormDetail) {
      setValidForm({ ...validForm, ...validFormDetail });
    }
  }, [validFormDetail]);

  useEffect(() => {
    if (!allowHandleChecked && !isLoading) {
      setTimeout(() => {
        setAllowHandleChecked(true);
      }, 1500);
    }
  }, [allowHandleChecked, isLoading]);

  useEffect(() => {
    if (isLimitedMore && allowHandleChecked) {
      setIsAccessTypeModalOpen(true);
      setIsSaveChangesDisabled(true);
      setLimitedAccessType('');
      setLimitedAccessOther('');
    }
  }, [isLimitedMore]);

  const handleQuoteFormData = () => {
    const formDataCurrent: any = {
      services: selectedServices,
      serviceId: selectedServices.join(','),
      limitedAccess: isLimitedMore,
    };
    formDataCurrent.isLimitedMore = isLimitedMore;

    if (isLimitedMore) {
      formDataCurrent.limitedAccessType = limitedAccessType;
      formDataCurrent.limitedAccessOther = limitedAccessOther;
    }

    if (isTailgate) {
      formDataCurrent.isTailgate = isTailgate;
    }

    setQuoteFormData((old: any) => ({
      ...old,
      addressDetail: {
        ...old.addressData,
        ...formData,
      },
      services: {
        ...old.services,
        ...formDataCurrent,
      },
    }));
  };

  useEffect(() => {
    handleQuoteFormData();
  }, [activeTab]);

  const isFormValid = () => {
    let addressValidObj = isValidAddress(quoteFormData?.addressDetail);

    setValidForm((prev: any) => ({
      ...prev,
      ...addressValidObj?.validFormData,
    }));

    return addressValidObj?.valid;
  };

  useEffect(() => {
    setQuoteFormData((old: any) => ({
      ...old,
      addressDetail: {
        ...old.addressDetail,
        ...formData,
      },
    }));
  }, [formData]);

  useEffect(() => {
    let filterTypes = limitedAccessList.filter((type: any) => {
      if (type.value === limitedAccessType) {
        return true;
      }

      return type.name
        .toLowerCase()
        .includes(limitedAccessSearch.toLowerCase());
    });

    if (filterTypes.length === 0 && limitedAccessSearch.trim() === '') {
      filterTypes = limitedAccessList;
    }

    setLimitedAccessTypeList(filterTypes);
  }, [limitedAccessSearch, limitedAccessType]);

  useEffect(() => {
    if (quoteId && !isQuoteLoading && !isLoading) {
      setAllowHandleChecked(false);
      const { addressDetails, additionalService } = quoteData;

      setShipperAddress(
        quoteFormData.addressDetail.shipperAddress?.fullAddress
      );
      setConsigneeAddress(
        quoteFormData.addressDetail.consigneeAddress?.fullAddress
      );

      const newData: any = {};

      if (addressDetails?.primaryEquipmentType) {
        newData.primaryEquipmentType =
          addressDetails?.primaryEquipmentType?.split(',');
      }

      if (addressDetails?.secondaryEquipmentTypes) {
        newData.secondaryEquipmentTypes =
          addressDetails?.secondaryEquipmentTypes?.split(',');
      }

      let savedServices: any = [];

      if (additionalService) {
        savedServices = additionalService.map((val: any) => {
          if (
            val.slug === 'tailgate_pickup' ||
            val.slug === 'tailgate_delivery'
          ) {
            setIsTailgate((old: any) => [...old, val.serviceId]);
          }

          if (val.slug === 'limited_access_delivery') {
            setIsLimitedMore(true);
            setLimitedAccessType(val.limitedAccessType);
            setLimitedAccessOther(val.limitedAccessOther);
          }

          return val.serviceId;
        });
      }

      const uniqueSelectedServices = [
        ...Array.from(
          new Set([
            ...savedServices,
            ...(quoteFormData?.services?.services || []),
          ])
        ),
      ];

      setSelectedServices(uniqueSelectedServices);
      setIsLoading(false);
    }
  }, [quoteData, isLoading, isQuoteLoading]);

  useEffect(() => {
    setQuoteFormData((old: any) => ({
      ...old,
      services: {
        ...old.services,
        services: selectedServices,
      },
    }));
  }, [selectedServices]);

  const validation = () => {
    let valid = true;
    const validFormData = {
      limitedAccessOther: true,
    };

    if (isLimitedMore && limitedAccessType === 'other') {
      if (limitedAccessOther === '' || limitedAccessOther === null) {
        validFormData.limitedAccessOther = false;
        valid = false;
      }
    }

    setServicesValidForm(validFormData);

    return valid;
  };

  const handleSubmit = () => {
    if (isViewQuote) {
      setIsEditQuoteDisabled(true);
      setIsDisplayDimensionsDetail(false);
    } else {
      if (!isFormValid() || !validation()) {
        return true;
      }

      setIsUpdateLoading(true);
      handleQuoteFormData();

      if (activeTab === 'address') {
        setTimeout(() => {
          updateQuoteDetail();
        }, 100);
      }
    }
  };

  const handleChange = (e: any) => {
    let { value, checked } = e.target;
    value = parseInt(value);

    if (checked) {
      setSelectedServices((old: any) => [...old, value]);

      if (
        e.target.name === 'tailgate_pickup' ||
        e.target.name === 'tailgate_delivery'
      ) {
        setIsTailgate((old: any) => [...old, value]);
      }

      if (e.target.name === 'limited_access_delivery') {
        setIsLimitedMore(true);
      }
    } else {
      let arr = selectedServices.filter((item: any) => item !== value);
      setSelectedServices(arr);
      setIsTailgate((current: any) =>
        current.filter((item: any) => item !== value)
      );

      if (e.target.name === 'limited_access_delivery') {
        setIsLimitedMore(false);
        setLimitedAccessOther('');
        setLimitedAccessType(
          limitedAccessTypeList.length > 0 ? limitedAccessTypeList[0].value : ''
        );
      }
    }
    isEditQuoteFormDataChanged();
  };

  const capitalizeFirstLetter = (str: string): string => {
    if (str.length === 0) return str; // Check if the string is empty

    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const getList = (data: any) => (
    <div className="flex flex-wrap -m-1">
      {data.map((val: any) => (
        <div className="flex p-1 w-1/3" key={`service_${val.id}`}>
          <CheckBox
            id={`service_${val.id}`}
            onChangeFunc={handleChange}
            name={val.slug}
            value={val.id}
            checked={selectedServices.includes(val.id)}
            parentClassName="mt-px"
            disabled={val.isOnlyForFTL || isViewQuote}
          />
          <div className="leading-[0.9] space-x-1.5 flex items-center truncate pl-1.5 ">
            {val.slug === 'pickup_appointment_required' ||
            val.slug === 'delivery_appointment_required' ||
            val.slug === 'after_hours_pickup' ? (
              <TooltipCmp message={val.name}>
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
          </div>
        </div>
      ))}
    </div>
  );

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

        setFormData((old: any) => ({ ...old, [name]: value }));

        isEditQuoteFormDataChanged();

        return;
      }

      setValidForm((prev: any) => ({ ...prev, shipperAddress: true }));
      isEditQuoteFormDataChanged();
    } else if (name === 'consigneeAddress') {
      if (
        value?.city === '' ||
        value?.postal === '' ||
        value.postal?.length < 4
      ) {
        setConsigneeAddress(value?.fullAddress);

        setFormData((old: any) => ({ ...old, [name]: value }));

        isEditQuoteFormDataChanged();

        return;
      }

      setValidForm((prev: any) => ({ ...prev, consigneeAddress: true }));
      isEditQuoteFormDataChanged();
    }

    setFormData((old: any) => {
      const newObj = { ...old, [name]: value };

      if (name === 'shipperAddress') {
        if (!old?.shipperId) {
          newObj.shipperCompanyName =
            value.companyName ?? old.shipperCompanyName;
        }
      } else {
        if (!old?.consigneeId) {
          newObj.consigneeCompanyName =
            value.companyName ?? old.consigneeCompanyName;
        }
      }

      return newObj;
    });
  };

  const checkPickupDate = (value: any, appearanceDateTime: any) => {
    const pickupDate = moment(value);
    const appearanceMoment = moment(appearanceDateTime);

    pickupDate.set({
      hour: appearanceMoment.hour(),
      minute: appearanceMoment.minute(),
      second: appearanceMoment.second(),
      millisecond: appearanceMoment.millisecond(),
    });

    const today = appearanceMoment.clone().startOf('day');

    const onePM = appearanceMoment.clone().set({
      hour: 13,
      minute: 0,
      second: 0,
      millisecond: 0,
    });

    const isSameDay = pickupDate.isSame(today, 'day');

    const isAfterOnePM = pickupDate.isAfter(onePM);

    if (isSameDay && isAfterOnePM) {
      setPickup1pmError(true);
      const tomorrow = appearanceMoment.clone().add(1, 'days');
      const dayName = tomorrow.format('dddd');
      setTomorrowDayName(dayName);
    } else {
      setPickup1pmError(false);
    }
  };

  const handleChangeRadio = (e: any) => {
    let { value, name } = e.target;

    if (name === 'limitedAccessType') {
      setLimitedAccessType(value);

      if (value === 'other') {
        setIsSaveChangesDisabled(limitedAccessOther.trim() === '');
        setTimeout(() => {
          const limitedAccessOtherInput = document.querySelector(
            'input[name="limitedAccessOther"]'
          ) as HTMLInputElement;

          if (limitedAccessOtherInput) {
            limitedAccessOtherInput.focus();
          }
        }, 1);
      } else {
        setIsSaveChangesDisabled(false);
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

  const handleDateChange = (event: any) => {
    const { name, value } = event;

    const formattedDate = moment(value)
      .tz(appearance?.timezone ?? browserTimezone)
      .format('YYYY-MM-DD HH:mm:ss');

    setFormData((old: any) => ({ ...old, [name]: formattedDate }));
    localStorage.removeItem('isPickupDateChanged');
    checkPickupDate(value, appearance?.timezone ?? browserTimezone);
    setValidForm((prev: any) => ({
      ...prev,
      pickupDate: {
        valid: true,
        nextDay: true,
      },
    }));
    isEditQuoteFormDataChanged();
  };

  const selectNextDay = (val: boolean) => {
    if (val) {
      if (tomorrowDayName === 'Saturday') {
        const tomorrow = moment().add(3, 'days');
        setFormData((old: any) => ({ ...old, pickupDate: tomorrow }));
      } else if (tomorrowDayName === 'Sunday') {
        const tomorrow = moment().add(2, 'days');
        setFormData((old: any) => ({ ...old, pickupDate: tomorrow }));
      } else {
        const tomorrow = moment().add(1, 'days');
        setFormData((old: any) => ({ ...old, pickupDate: tomorrow }));
      }

      localStorage.removeItem('isPickupDateChanged');
    }
    setPickup1pmError(false);
    isEditQuoteFormDataChanged();
  };

  const handleDrawerClose = useCallback(() => {
    setAction(initAction);
  }, []);

  const handleAddressSelection = (value: any) => {
    if (action.shipper) {
      setShipperAddress(value.fullAddress);
      setFormData((old) => ({ ...old, shipperAddress: value }));

      if (
        value?.fullAddress &&
        value?.city &&
        value?.postal &&
        value?.postal?.length >= 4
      ) {
        setValidForm((prev: any) => ({ ...prev, shipperAddress: true }));
      }
    } else if (action.consignee) {
      setConsigneeAddress(value.fullAddress);
      setFormData((old) => ({ ...old, consigneeAddress: value }));

      if (
        value?.fullAddress &&
        value?.city &&
        value?.postal &&
        value?.postal?.length >= 4
      ) {
        setValidForm((prev: any) => ({ ...prev, consigneeAddress: true }));
      }
    }
    isEditQuoteFormDataChanged();
  };

  const [
    isShowAdditionalServiceInfoModal,
    setIsShowAdditionalServiceInfoModal,
  ] = useState(false);
  const [selectedServiceType, setSelectedServiceType] = useState<
    'PICKUP' | 'DELIVERY'
  >('PICKUP');

  return (
    <>
      <CommonModal
        title={
          isViewQuote
            ? t('QuotingHub.Common.View_Quote_Details')
            : t('QuotingHub.Common.Edit_Quote_Details')
        }
        handleClose={() => handleClose()}
        size={' max-w-[745px] h-[85vh] '}
        primaryBtnText={
          isStatusWonOrLost
            ? ''
            : isViewQuote
            ? t('Common.Edit')
            : t('Common.Save_Changes')
        }
        secondaryBtnText={t('Common.Cancel')}
        primaryBtnDisabled={isLoading || isUpdateLoading || isEditQuoteDisabled}
        primaryBtnLoading={isUpdateLoading}
        primaryBtnOnClick={handleSubmit}
        secondaryBtnOnClick={() => handleClose(false)}
      >
        {isLoading ? (
          <div className="px-5 pb-5 space-y-4">
            <TabButton
              parentClassName={`w-full `}
              tabParentClassName="sticky pt-5 pb-4 top-0 bg-white z-[2] -mx-px"
              className={`flex-1 ${!isValid ? '!cursor-not-allowed' : ''}`}
              tabArray={tabArray.filter((e: any) => e.isAllow)}
              isActive={activeTab}
              isTab={true}
              handleOnClick={(e: any) => {
                if (isValid) setActiveTab(e.target.dataset.value);
              }}
            />
            <AddressLoading />
          </div>
        ) : (
          <div className="px-5 pb-5 space-y-4 [&>div:nth-child(2)]:!mt-0">
            <TabButton
              parentClassName={`w-full ${isLoading ? 'custom-loading' : ''}`}
              tabParentClassName="sticky pt-5 pb-4 top-0 bg-white z-[2] -mx-px"
              className={`flex-1 ${!isValid ? '!cursor-not-allowed' : ''}`}
              tabArray={tabArray.filter((e: any) => e.isAllow)}
              isActive={activeTab}
              isTab={true}
              handleOnClick={(e: any) => {
                if (isValid) setActiveTab(e.target.dataset.value);
              }}
            />

            {!validForm.pickupDate.valid && (
              <AlertMessage
                label={t('QuotingHub.QuotingDashboard.Pickup_date_alert')}
                style="error"
              />
            )}

            <div className="space-y-1.5">
              <h6 className="text-grayLight900 text-xs font-medium">
                {t('Common.Quote')}
              </h6>
              <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25 flex flex-wrap gap-x-2">
                <SelectBox
                  parentClassName="single-select-x-scroll flex-1 transparent-disabled-select"
                  name="classification"
                  required
                  label={t('Common.Service_Type')}
                  className={`form_control `}
                  classComp={`!bg-white`}
                  labelClassName="form_label mb-1.5 block"
                  isDisabled={isViewQuote}
                  options={classOptions}
                  isLoading={isLoading}
                  value={
                    formData?.classification
                      ? classOptions.filter(
                          (val: any) => formData?.classification === val.value
                        )
                      : 'ltl'
                  }
                  onChangeFunc={(e: any) => {
                    setFormData((old: any) => ({
                      ...old,
                      classification: e?.value,
                    }));
                    isEditQuoteFormDataChanged();
                  }}
                />

                <SelectBox
                  parentClassName="w-1/4 px-1.5 transparent-disabled-select"
                  name="urgency"
                  label={t('Common.Urgency')}
                  className={`form_control`}
                  labelClassName="form_label mb-1.5 block"
                  options={urgencyOptions}
                  isDisabled={isViewQuote}
                  classComp={`!bg-white`}
                  value={
                    formData?.urgency
                      ? urgencyOptions.filter(
                          (val: any) => formData?.urgency === val.value
                        )
                      : formData?.urgency
                      ? urgencyOptions.filter(
                          (val: any) => formData?.urgency === val.value
                        )
                      : urgencyOptions.filter(
                          (val: any) => val.value === 'live'
                        )
                  }
                  onChangeFunc={(e: any) => {
                    setFormData((old: any) => ({
                      ...old,
                      urgency: e?.value,
                    }));
                    isEditQuoteFormDataChanged();
                  }}
                  required={true}
                />

                <div className="flex-1 min-w-[277px]">
                  <div className="flex flex-wrap items-center gap-1 mb-1.5 relative">
                    <div className="flex">
                      <label className="form_label mb-0">
                        {t('Common.Pickup_Date')}
                      </label>
                      <span className="text-red-600 ms-[2px] leading-4 text-xs">
                        *
                      </span>
                    </div>
                    <p
                      className={`form_label mb-0 w-max mdm:absolute left-[82px] flex items-center`}
                    >
                      {pickup1pmError && (
                        <>
                          <span className="text-xs text-primary font-normal flex items-center">
                            {tomorrowDayName === 'Saturday'
                              ? `Set to Monday`
                              : 'Set to Tomorrow'}
                          </span>
                          <a
                            onClick={() => selectNextDay(true)}
                            className="text-xs cursor-pointer underline decoration-1 ml-1 mr-1 text-primary700 font-semibold"
                          >
                            {t('Common.Yes')}
                          </a>
                          &nbsp;
                          {'/'}
                          <a
                            onClick={() => selectNextDay(false)}
                            className="text-xs cursor-pointer underline decoration-1 ml-1 text-primary700 font-semibold"
                          >
                            {t('Common.No')}
                          </a>
                          <TooltipCmp message={'Pickup is unlikely after 1pm.'}>
                            <InfoCircle className="w-3.5 h-3.5 text-textSecondary ml-1 cursor-pointer" />
                          </TooltipCmp>
                        </>
                      )}
                    </p>
                  </div>
                  <DateSelect
                    inputName="pickupDate"
                    className={`form_control w-full`}
                    placeholder={DATE_FORMAT}
                    dateFormat="dd/MM/yyyy"
                    minDate={moment().toDate()}
                    selected={
                      formData?.pickupDate
                        ? moment(formData?.pickupDate)
                            .set({
                              hour: 0,
                              minute: 0,
                              second: 0,
                              millisecond: 0,
                            })
                            .toDate()
                        : null
                    }
                    value={getDateWithSuffixFormat(
                      formatDateValue(formData?.pickupDate)
                    )}
                    errorText={!validForm.pickupDate.valid}
                    onChangeFunc={handleDateChange}
                    icon={<Calendar className="h-5 w-5" />}
                    parentClassName={`w-full one-month-datepicker   ${
                      isLoading ? 'custom-loading' : ''
                    }`}
                    dateSelectClassName={`${
                      isViewQuote ? 'pointer-events-none' : ''
                    }`}
                    ReactDatePickerSelectClass="z-[2147483647] relative [&>.react-datepicker-popper]:z-[2147483647]"
                    // ReactDatePickerSelectWrapClass={`${
                    //   isViewQuote ? '!cursor-not-allowed' : ''
                    // } z-[99999] relative overflow-visible`}
                    ReactDatePickerSelectWrapClass={`${
                      isViewQuote ? '!cursor-not-allowed' : ''
                    }`}
                    // popperClassName="z-[2147483647]"
                    disabled={isViewQuote}
                  />
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              <h6 className="text-grayLight900 text-xs font-medium">
                {t('Common.Shipper_Details')}
              </h6>
              <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25 flex flex-wrap gap-x-2 space-y-3">
                {status && (
                  <AutoCompleteGoogle
                    mapParentClass="w-full"
                    inputName="shipperAddress"
                    required
                    placeholder={t('QuotingHub.QuotingDashboard.Enter_address')}
                    className={`form_control truncate ${
                      isLoading ? 'custom-loading' : ''
                    } ${
                      !validForm.shipperAddress
                        ? 'border border-red-500 border-solid'
                        : ''
                    }`}
                    label={t('Common.Address')}
                    isLoading={isLoading}
                    labelClassName="mb-1.5 block"
                    isClearable
                    onChangeFunc={handleAutocompleteChange('shipperAddress')}
                    onBlur={handleAutocompleteChange('shipperAddress')}
                    onAddressInputChange={setShipperAddress}
                    value={shipperAddress}
                    labelRight={
                      <>
                        <ButtonCmp
                          className={`btn-outline-primary !p-0 !border-0 !shadow-none !bg-transparent !gap-0.5 ${
                            isLoading ? 'custom-loading' : ''
                          }`}
                          type="button"
                          onClick={handleActionType(
                            'shipper',
                            formData.shipperAddress.fullAddress
                              ? 'addressUpdate'
                              : 'addressCreate'
                          )}
                          disabled={false}
                          icon={
                            <ArrowUpRight className="w-4 h-4 text-primary700" />
                          }
                          iconSide="right"
                        >
                          {t('Common.View_Address')}
                        </ButtonCmp>
                      </>
                    }
                    inputWrapClass={`${
                      isViewQuote ? 'transparent-disabled-map-input' : ''
                    }`}
                    disabled={isViewQuote}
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
                      onClick={() => {
                        setSelectedServiceType('PICKUP');
                        setIsShowAdditionalServiceInfoModal(true);
                      }}
                    >
                      <InfoCircle className="h-3.5 w-3.5 cursor-pointer text-primary" />
                    </div>
                  </div>

                  <div className="rounded-lg border border-utilityGray200 bg-white shadow-sm p-3">
                    {!isServiceLoading && serviceTypes?.PICKUP?.length > 0 ? (
                      getList(serviceTypes.PICKUP)
                    ) : isServiceLoading ? (
                      <div className="flex flex-wrap -m-1">
                        {Array.from({ length: 12 }).map((_, index) => (
                          <div
                            className="flex p-1 w-1/3"
                            key={`service_${index}`}
                          >
                            <CheckBox
                              id={`service_abc`}
                              onChangeFunc={handleChange}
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
                        title={t(
                          'QuotingHub.QuotingDashboard.No_Services_Found'
                        )}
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
              </h6>
              <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25 flex flex-wrap gap-x-2 space-y-3">
                {status && (
                  <AutoCompleteGoogle
                    mapParentClass="w-full"
                    inputName="consigneeAddress"
                    required
                    isLoading={isLoading}
                    placeholder={t('QuotingHub.QuotingDashboard.Enter_address')}
                    className={`form_control truncate ${
                      !validForm.consigneeAddress
                        ? 'border border-red-500 border-solid'
                        : ''
                    }`}
                    label={t('Common.Address')}
                    listClassName="showAddressOnTop"
                    labelClassName="mb-1.5 block"
                    onChangeFunc={handleAutocompleteChange('consigneeAddress')}
                    onBlur={handleAutocompleteChange('consigneeAddress')}
                    isClearable
                    onAddressInputChange={setConsigneeAddress}
                    value={consigneeAddress}
                    labelRight={
                      <>
                        <ButtonCmp
                          className={`btn-outline-primary !p-0 !border-0 !shadow-none !bg-transparent !gap-0.5  ${
                            isLoading ? 'custom-loading' : ''
                          }`}
                          type="button"
                          onClick={handleActionType(
                            'consignee',
                            formData.consigneeAddress.fullAddress
                              ? 'addressUpdate'
                              : 'addressCreate'
                          )}
                          disabled={false}
                          icon={
                            <ArrowUpRight className="w-4 h-4 text-primary700" />
                          }
                          iconSide="right"
                        >
                          {t('Common.View_Address')}
                        </ButtonCmp>
                      </>
                    }
                    inputWrapClass={`${
                      isViewQuote ? 'transparent-disabled-map-input' : ''
                    }`}
                    disabled={isViewQuote}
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
                      onClick={() => {
                        setSelectedServiceType('DELIVERY');
                        setIsShowAdditionalServiceInfoModal(true);
                      }}
                    >
                      <InfoCircle className="h-3.5 w-3.5 cursor-pointer text-primary" />
                    </div>
                  </div>
                  <div className="rounded-lg border border-utilityGray200 bg-white shadow-sm p-3">
                    {!isServiceLoading && serviceTypes?.DELIVERY?.length ? (
                      getList(serviceTypes.DELIVERY)
                    ) : isServiceLoading ? (
                      <div className="flex flex-wrap -m-1">
                        {Array.from({ length: 12 }).map((_, index) => (
                          <div
                            className="flex p-1 w-1/3"
                            key={`service_${index}`}
                          >
                            <CheckBox
                              id={`service_abc`}
                              onChangeFunc={handleChange}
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
                        title={t(
                          'QuotingHub.QuotingDashboard.No_Services_Found'
                        )}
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
          </div>
        )}
      </CommonModal>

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
            setIsAccessTypeModalOpen(false);
          }}
          size={'max-w-[688px] h-[90vh]'}
          secondaryBtnText={t('Common.Cancel')}
          primaryBtnText={t('Common.Save_Changes')}
          primaryBtnDisabled={isSaveChangesDisabled}
          primaryBtnOnClick={() => {
            if (isAccessTypeFormValid()) {
              setIsAccessTypeModalOpen(false);
              handleQuoteFormData();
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
                        target: { name: 'limitedAccessType', value: val.value },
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
                          setIsSaveChangesDisabled(
                            e.target.value.trim() === ''
                          );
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

      <AddressDetailsModal
        isOpen={
          action.mode === 'addressCreate' || action.mode === 'addressUpdate'
        }
        mode={action.mode}
        handleClose={handleDrawerClose}
        setAddressData={handleAddressSelection}
        addressType={action}
        addressData={addressData}
        status={status}
        isViewQuote={isViewQuote}
      />
      {isShowAdditionalServiceInfoModal && (
        <AdditionalServiceInfoModal
          handleClose={() => setIsShowAdditionalServiceInfoModal(false)}
          services={serviceTypes?.[selectedServiceType] || []}
          title={`${capitalizeFirstLetter(selectedServiceType)} ${t(
            'Common.Additional_Services'
          )} `}
        />
      )}
    </>
  );
};
export default AddressTab;
