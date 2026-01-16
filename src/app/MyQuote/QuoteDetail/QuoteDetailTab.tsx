import {
  Calendar,
  Edit02,
  InfoCircle,
} from '@untitled-ui/icons-react/build/cjs';
import parsePhoneNumberFromString from 'libphonenumber-js';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import CheckBox from 'src/components/CheckBox';
import DateSelect from 'src/components/DateSelect/DateSelect';
import NotFoundUI from 'src/components/NotFoundUI';
import SelectBox from 'src/components/SelectBox/SelectBox';
import {
  CURRENCY,
  DATE_FORMAT,
  QUOTE_CLASSIFICATION,
} from 'src/constants/common';
import useAddressDetails from 'src/hooks/useAddressDetails';
import { isViewQuoteData } from 'src/redux/Quoting.slice';
import { RootState } from 'src/redux/store';
import {
  createDateWithoutTimezoneConversion,
  findServiceTypeIdBySlug,
  GetAppearance,
  getDateWithSuffixFormat,
  getFormattedDateIgnoringTime,
  tempCalculateReminderDateTime,
} from 'src/utils/CommonFunctions';

import AdditionalServiceModal from '../Modals/AdditionalServiceModal';
import DangerousGoodsModal from '../Modals/DangerousGoodsModal';
import InBondModal from '../Modals/InBondModal';
import LoadInsuranceModal from '../Modals/LoadInsuranceModal';
import {
  IDangerousGoodsForm,
  IInBondForm,
  ILoadInsuranceForm,
} from '../Modals/quoteDetailModal.interface';
import {
  CLASSIFICATION_OPTIONS,
  initialQuoteDetailAction,
  URGENCY_OPTIONS,
} from '../quoteDetail.const';

const QuoteDetailTab = () => {
  const { t } = useTranslation();
  const { currency } = useSelector((data: RootState) => data.basic);
  const appearance = GetAppearance();
  const { serviceTypes, vehicleTypeOptions, isVehicleTypeLoading } =
    useAddressDetails();
  const isViewQuote = useSelector(isViewQuoteData);
  const { control, watch, setValue, getValues } = useFormContext();
  const [SecondaryTypeOptions, setSecondaryTypeOptions] =
    useState(vehicleTypeOptions);
  const [isMenuOpenManually, setIsMenuOpenManually] = useState<boolean>(true);
  const [action, setAction] = useState(initialQuoteDetailAction);

  const classification = watch('classification');
  const currentPrimaryEquipmentTypeFullName = watch(
    'primaryEquipmentTypeFullName'
  );
  const selectedServices = watch('serviceId');

  const EDITABLE_SERVICES_SLUGS = [
    'in-bond',
    'load_insurance',
    'dangerous_goods',
    'limited_access_delivery',
  ];

  useEffect(() => {
    if (currentPrimaryEquipmentTypeFullName !== '') {
      setSecondaryTypeOptions(
        vehicleTypeOptions.filter(
          (item: any) => item.label !== currentPrimaryEquipmentTypeFullName
        )
      );
    } else {
      setSecondaryTypeOptions(vehicleTypeOptions);
    }
  }, [vehicleTypeOptions, currentPrimaryEquipmentTypeFullName]);

  const handleAction =
    (type: string, isOpen: boolean = true) =>
    () => {
      setAction((old) => ({ ...old, [type]: isOpen }));
    };

  const handleClose = () => {
    setAction(initialQuoteDetailAction);
  };

  const handleSelectOption = (onChange: any) => (e: any) => {
    onChange(e?.value);
  };

  const handleDateChange = (onChange: any) => (event: any) => {
    const { value } = event;
    const date = `${tempCalculateReminderDateTime(value)}T00:00:00.000Z`;
    onChange(date);
  };

  const handleEditService = (service: any) => () => {
    if (service?.slug === 'in-bond') {
      handleAction('inBond')();
    } else if (service?.slug === 'load_insurance') {
      handleAction('loadInsurance')();
    } else if (service?.slug === 'dangerous_goods') {
      handleAction('dangerousGoods')();
    }
  };

  const handleServiceChange = (e: any) => {
    let { value, checked, name } = e.target;
    value = parseInt(value);

    const currentServices = Array.isArray(selectedServices)
      ? selectedServices
      : [];

    if (checked) {
      if (name === 'in-bond') {
        handleAction('inBond')();
      } else if (name === 'load_insurance') {
        handleAction('loadInsurance')();
      } else if (name === 'dangerous_goods') {
        handleAction('dangerousGoods')();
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

      if (name === 'in-bond') {
        setValue('inbond', false);
        setValue('inbondType', '');
        setValue('inbondName', '');
        setValue('inbondAddress', '');
        setValue('inbondContactMethod', '');
        setValue('inbondContactValue', '');
      } else if (name === 'load_insurance') {
        setValue('insuranceCommercialValue', '');
        setValue('insuranceCurrencyType', currency ?? CURRENCY.CAD);
        setValue('insuranceCommodity', '');
      } else if (name === 'dangerous_goods') {
        setValue('dangerousGoods', false);
        setValue('dangerGoodsType', '');
        setValue('unitedNationsNumber', '');
        setValue('packagingGroup', '');
        setValue('goodsClass', '');
        setValue('description', '');
        setValue('emergencyContactName', '');
        setValue('emergencyContactNumber', '');
        setValue('emergencyContactExt', '');
        setValue('emergencyEapnbr', '');
      }
    }
  };

  const getList = (data: any) => (
    <div className="flex flex-wrap -m-1">
      {data.map((val: any) =>
        classification === QUOTE_CLASSIFICATION.FTL ||
        val?.slug === 'load_insurance' ||
        (classification !== QUOTE_CLASSIFICATION.FTL &&
          val.loadLinkTerm !== null) ? (
          <div className="flex  p-1 w-1/3" key={`service_${val.id}`}>
            <CheckBox
              id={`service_${val.id}`}
              onChangeFunc={handleServiceChange}
              name={val.slug}
              value={val.id}
              checked={selectedServices.includes(val.id) || false}
              parentClassName="mt-px"
              disabled={isViewQuote}
            />
            <div className="leading-[0.9] space-x-1.5 flex items-center truncate pl-1.5 flex-1">
              <label
                htmlFor={`service_${val.id}`}
                className={`leading-4 text-textSecondary text-xs font-medium truncate cursor-pointer ${
                  isViewQuote ? '!cursor-not-allowed' : ''
                } `}
              >
                {val.name}
              </label>
              {selectedServices.includes(val.id) &&
              EDITABLE_SERVICES_SLUGS.includes(val.slug) ? (
                <Edit02
                  className="ml-2 w-4 h-4 cursor-pointer flex-none hover:text-primary"
                  onClick={handleEditService(val)}
                />
              ) : null}
            </div>
          </div>
        ) : (
          ''
        )
      )}
    </div>
  );

  const handleOption = (onChange: any, type: string) => (e: any) => {
    if (type === 'primary') {
      onChange(e?.label);
      setValue('primaryEquipmentType', e?.value);

      const currentSecondaryTypes = watch('secondaryEquipmentTypes');
      const currentSecondaryFullNames = watch(
        'secondaryEquipmentTypeFullNames'
      );

      if (currentSecondaryTypes && currentSecondaryTypes.length > 0) {
        const { filteredTypes, filteredNames } = currentSecondaryTypes.reduce(
          (
            acc: { filteredTypes: any[]; filteredNames: any[] },
            typeD: any,
            index: number
          ) => {
            if (typeD !== e?.value) {
              acc.filteredTypes.push(typeD);

              if (currentSecondaryFullNames?.[index] !== e?.label) {
                acc.filteredNames.push(currentSecondaryFullNames[index]);
              }
            }

            return acc;
          },
          { filteredTypes: [], filteredNames: [] }
        );
        setValue('secondaryEquipmentTypes', filteredTypes);
        setValue('secondaryEquipmentTypeFullNames', filteredNames);
      }
    } else {
      if (e) {
        const { values, labels } = e.reduce(
          (acc: { values: any[]; labels: any[] }, item: any) => {
            acc.values.push(item.value);
            acc.labels.push(item.label);

            return acc;
          },
          { values: [], labels: [] }
        );
        setValue('secondaryEquipmentTypes', values);
        onChange(labels);
      }
    }
  };

  const handleMenuClose = () => {
    setIsMenuOpenManually(false);
    setTimeout(() => {
      setIsMenuOpenManually(true);
    }, 100);
  };

  const handleInBond = (data: any) => {
    const inBondId = findServiceTypeIdBySlug(serviceTypes.OTHER, 'in-bond');

    // Get current serviceId from form to avoid stale values
    const currentServiceId = getValues('serviceId') || [];

    // Add in-bond service ID if not already present
    const updatedServiceId = currentServiceId.includes(inBondId)
      ? currentServiceId
      : [...currentServiceId, inBondId];

    setValue('serviceId', updatedServiceId);
    setValue('inbond', true);
    setValue('inbondType', data.inbondType);
    setValue('inbondName', data.inbondName);
    setValue('inbondAddress', data.inbondAddress);
    setValue('inbondContactMethod', data.inbondContactMethod);
    setValue('inbondContactValue', data.inbondContactValue);
    handleClose();
  };

  const handleLoadInsurance = (data: ILoadInsuranceForm) => {
    const loadInsuranceId = findServiceTypeIdBySlug(
      serviceTypes.OTHER,
      'load_insurance'
    );

    // Get current serviceId from form to avoid stale values
    const currentServiceId = getValues('serviceId') || [];

    // Add load_insurance service ID if not already present
    const updatedServiceId = currentServiceId.includes(loadInsuranceId)
      ? currentServiceId
      : [...currentServiceId, loadInsuranceId];

    setValue('serviceId', updatedServiceId);
    setValue('insuranceCommercialValue', data.insuranceCommercialValue);
    setValue('insuranceCurrencyType', data.insuranceCurrencyType);
    setValue('insuranceCommodity', data.insuranceCommodity);
    handleClose();
  };

  const handleDangerousGoods = (data: IDangerousGoodsForm) => {
    const dangerousGoodsServiceId = findServiceTypeIdBySlug(
      serviceTypes.OTHER,
      'dangerous_goods'
    );

    // Get current serviceId from form to avoid stale values
    const currentServiceId = getValues('serviceId') || [];

    // Add dangerous_goods service ID if not already present
    const updatedServiceId = currentServiceId.includes(dangerousGoodsServiceId)
      ? currentServiceId
      : [...currentServiceId, dangerousGoodsServiceId];

    // Set all dangerous goods fields
    setValue('serviceId', updatedServiceId);
    setValue('dangerousGoods', true);
    setValue('dangerGoodsType', data.dangerGoodsType);
    setValue('unitedNationsNumber', data.unitedNationsNumber);
    setValue('packagingGroup', data.packagingGroup);
    setValue('goodsClass', data.goodsClass);
    setValue('description', data.description);
    setValue('emergencyContactName', data.emergencyContactName);
    setValue('emergencyContactNumber', data.emergencyContactNumber);
    setValue('emergencyContactExt', data.emergencyContactExt);
    setValue('emergencyEapnbr', data.emergencyEapnbr);
    handleClose();
  };

  // Compute default form values for modals
  const inbondContactValue = watch('inbondContactValue') || '';
  const parsedInbondPhone = inbondContactValue
    ? parsePhoneNumberFromString(inbondContactValue)
    : null;
  const inBondDefaultValues: IInBondForm = {
    inbondType: watch('inbondType') || '',
    inbondName: watch('inbondName') || '',
    inbondAddress: watch('inbondAddress') || '',
    inbondContactValue: inbondContactValue,
    inbondContactMethod: watch('inbondContactMethod') || 'email-address',
    countryCode: parsedInbondPhone?.country || 'CA',
  };

  const emergencyContactNumberValue = watch('emergencyContactNumber') || '';
  const parsedPhoneNumber = emergencyContactNumberValue
    ? parsePhoneNumberFromString(emergencyContactNumberValue)
    : null;
  const dangerousGoodsDefaultValues: IDangerousGoodsForm = {
    dangerGoodsType: watch('dangerGoodsType') || '',
    unitedNationsNumber: watch('unitedNationsNumber') || '',
    packagingGroup: watch('packagingGroup') || '',
    goodsClass: watch('goodsClass') || '',
    description: watch('description') || '',
    emergencyContactName: watch('emergencyContactName') || '',
    emergencyContactNumber: emergencyContactNumberValue,
    emergencyContactExt: watch('emergencyContactExt') || '',
    emergencyEapnbr: watch('emergencyEapnbr') || '1-888-CAN-UTEC',
    emergencyContactCountryCode: parsedPhoneNumber?.country || 'CA',
  };

  return (
    <>
      {/* {errors.totalWeight?.message || errors.linearFootage?.message ? (
        <div className="space-y-2 ">
          {errors.totalWeight?.message && (
            <AlertMessage
              label={errors.totalWeight?.message as string}
              style="error"
            />
          )}
          {errors.linearFootage?.message && (
            <AlertMessage
              label={errors.linearFootage?.message as string}
              style="error"
            />
          )}
        </div>
      ) : (
        false
      )} */}
      <div className="space-y-1.5">
        <h6 className="text-grayLight900 text-xs font-medium">
          {t('Common.Quote')}
        </h6>
        <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25 flex flex-wrap gap-x-2">
          <Controller
            name="classification"
            control={control}
            render={({ field: { value, onChange } }) => (
              <SelectBox
                parentClassName="single-select-x-scroll flex-1 transparent-disabled-select"
                name="classification"
                required
                label={t('Common.Service_Type')}
                className={`form_control `}
                classComp={`!bg-white`}
                labelClassName="form_label mb-1.5 block"
                isDisabled={isViewQuote}
                options={CLASSIFICATION_OPTIONS}
                onChangeFunc={handleSelectOption(onChange)}
                value={CLASSIFICATION_OPTIONS.find(
                  (val: any) => value === val.value
                )}
              />
            )}
          />

          <Controller
            name="urgency"
            control={control}
            render={({ field: { value, onChange } }) => (
              <SelectBox
                parentClassName="w-1/3 transparent-disabled-select"
                name="urgency"
                label={t('Common.Urgency')}
                className={`form_control`}
                labelClassName="form_label mb-1.5 block"
                options={URGENCY_OPTIONS}
                isDisabled={isViewQuote}
                classComp={`!bg-white`}
                onChangeFunc={handleSelectOption(onChange)}
                value={URGENCY_OPTIONS.find((val: any) => value === val.value)}
                required={true}
              />
            )}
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
            </div>

            <Controller
              name="pickupDate"
              control={control}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <DateSelect
                  inputName="pickupDate"
                  className={`form_control w-full`}
                  placeholder={DATE_FORMAT}
                  dateFormat="dd/MM/yyyy"
                  minDate={createDateWithoutTimezoneConversion(
                    moment.tz(appearance.timezone)
                  )}
                  selected={value}
                  value={getDateWithSuffixFormat(
                    getFormattedDateIgnoringTime(value, 'MMMM Do, YYYY')
                  )}
                  onChangeFunc={handleDateChange(onChange)}
                  errorText={error?.message ? true : false}
                  icon={<Calendar className="h-5 w-5" />}
                  parentClassName={`w-full one-month-datepicker`}
                  dateSelectClassName={`${
                    isViewQuote ? 'pointer-events-none' : ''
                  }`}
                  ReactDatePickerSelectWrapClass={`${
                    isViewQuote ? '!cursor-not-allowed' : ''
                  }`}
                  disabled={isViewQuote}
                />
              )}
            />
          </div>
        </div>
      </div>
      <div className="space-y-1.5">
        <h6 className="text-grayLight900 text-xs font-medium">
          {t('QuotingHub.QuotingDashboard.Equipment_Types')}
        </h6>
        <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25 space-y-3">
          {classification === QUOTE_CLASSIFICATION.FTL ||
          classification === QUOTE_CLASSIFICATION.LTL ||
          classification === QUOTE_CLASSIFICATION.VOLUME_LTL ? (
            <Controller
              name="primaryEquipmentTypeFullName"
              control={control}
              render={({
                field: { value, onChange },
                fieldState: { error },
              }) => (
                <SelectBox
                  parentClassName="w-full min-w-[166px] flex-1 transparent-disabled-select"
                  classComp={`!bg-white`}
                  required
                  name="primaryEquipmentTypeFullName"
                  placeholder={t(
                    'QuotingHub.QuotingDashboard.Select_eqpt_type'
                  )}
                  label={t(
                    'QuotingHub.QuotingDashboard.Select_a_Primary_Equipment_Type'
                  )}
                  labelClassName="form_label mb-1.5 block"
                  options={vehicleTypeOptions}
                  isDisabled={isViewQuote}
                  value={vehicleTypeOptions.find(
                    (item: any) => value === item.label
                  )}
                  isLoading={isVehicleTypeLoading}
                  isMultipleSelection={false}
                  onChangeFunc={handleOption(onChange, 'primary')}
                  errorText={error?.message ? true : false}
                />
              )}
            />
          ) : (
            false
          )}

          {classification === QUOTE_CLASSIFICATION.FTL ||
          classification === QUOTE_CLASSIFICATION.LTL ||
          classification === QUOTE_CLASSIFICATION.VOLUME_LTL ? (
            <Controller
              name="secondaryEquipmentTypeFullNames"
              control={control}
              render={({ field: { value, onChange } }) => (
                <SelectBox
                  SelectDropdownWrapClass="multi-select-v2-dropdown"
                  parentClassName="w-full min-w-[166px] flex-1 multi-select-v2 transparent-disabled-select"
                  classComp={`!bg-white`}
                  selectValueMainClass="multi-select-v2-value"
                  isClearable
                  name="secondaryEquipmentTypes"
                  placeholder={t(
                    'QuotingHub.QuotingDashboard.Select_eqpt_type'
                  )}
                  label={t(
                    'QuotingHub.QuotingDashboard.Select_a_Secondary_Equipment_Types'
                  )}
                  labelClassName="form_label mb-1.5 block"
                  isDisabled={isViewQuote}
                  options={SecondaryTypeOptions}
                  value={value
                    ?.map((val: any) => {
                      const findValue = SecondaryTypeOptions.find(
                        (v: any) => v.label === val
                      );

                      if (findValue) {
                        return findValue;
                      }

                      return null;
                    })
                    ?.filter(Boolean)}
                  isLoading={isVehicleTypeLoading}
                  isMultipleSelection={true}
                  closeMenuOnSelect={false}
                  onChangeFunc={handleOption(onChange, 'secondary')}
                  isMenuOpenManually={isMenuOpenManually}
                  onClearFunc={handleMenuClose}
                  isMultipleEquipmentType={true}
                  maxVisibleValues={8}
                  keepMenuOpenOnMultiSelect={true}
                />
              )}
            />
          ) : (
            false
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center gap-x-1.5 mb-1.5">
          <h6 className="text-textSecondary text-xs font-medium">
            {t('Common.Other_Additional_Services')}
          </h6>
          <div className={`cursor-pointer`} onClick={handleAction('service')}>
            <InfoCircle className="h-3.5 w-3.5 cursor-pointer text-primary" />
          </div>
        </div>

        <div className="rounded-lg border border-utilityGray200 bg-gray25 shadow-sm p-3">
          {!isVehicleTypeLoading && serviceTypes.OTHER?.length ? (
            getList(serviceTypes.OTHER)
          ) : isVehicleTypeLoading ? (
            <div className="flex flex-wrap -m-1">
              {Array.from({ length: 12 }).map((_, index) => (
                <div className="flex p-1 w-1/3" key={`service_${index}`}>
                  <CheckBox
                    id={`service_abc`}
                    onChangeFunc={() => {}}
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
                      Lorem ipsum dolor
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
                'QuotingHub.QuotingDashboard.No_other_Services_found_desc'
              )}
              containerClassName="!h-auto !my-5"
            />
          )}
        </div>
      </div>

      {action.service && (
        <AdditionalServiceModal
          handleClose={handleClose}
          services={(serviceTypes?.OTHER || []).filter(
            (val: any) =>
              classification === QUOTE_CLASSIFICATION.FTL ||
              val?.slug === 'load_insurance' ||
              (classification !== QUOTE_CLASSIFICATION.FTL &&
                val.loadLinkTerm !== null)
          )}
          title={t('Common.Other_Additional_Services')}
        />
      )}

      {action.inBond && (
        <InBondModal
          handleClose={handleClose}
          handleInBond={handleInBond}
          defaultFormValues={inBondDefaultValues}
        />
      )}
      {action.loadInsurance && (
        <LoadInsuranceModal
          handleClose={handleClose}
          handleLoadInsurance={handleLoadInsurance}
          defaultFormValues={{
            insuranceCommercialValue: watch('insuranceCommercialValue') || '',
            insuranceCurrencyType:
              watch('insuranceCurrencyType') || currency || CURRENCY.CAD,
            insuranceCommodity: watch('insuranceCommodity') || '',
          }}
        />
      )}
      {action.dangerousGoods && (
        <DangerousGoodsModal
          handleClose={handleClose}
          handleDangerousGoods={handleDangerousGoods}
          defaultFormValues={dangerousGoodsDefaultValues}
        />
      )}
    </>
  );
};

export default QuoteDetailTab;
