import { yupResolver } from '@hookform/resolvers/yup';
import React, { useCallback, useEffect, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import CheckBox from 'src/components/CheckBox';
import InputText from 'src/components/InputText/InputText';
import SelectBox from 'src/components/SelectBox/SelectBox';
import { CURRENCY, currencyOptions } from 'src/constants/common';
import { useAppDispatch, useAppSelector } from 'src/redux/hooks';
import { RootState } from 'src/redux/store';
import * as yup from 'yup';

import { QUOTE_KEYS } from '../createQuote.const';
import {
  setCreateQuoteStep,
  shipmentDetails as shipmentDetailsSelector,
} from '../CreateQuote.slice';

import StepperAction from './StepperAction';
import { COMMODITIES_LIST } from './Steps.const';
import { useSaveNextStep } from './useSaveNextStep';

interface IFormData {
  primaryEquipmentType: string;
  primaryEquipmentTypeFullName: string;
  secondaryEquipmentTypes: string[];
  secondaryEquipmentTypeFullNames: string[];
  insuranceCommodity: string;
  insuranceCommercialValue: string;
  insuranceCurrencyType: string;
}

const validationSchema = yup.object().shape({
  primaryEquipmentType: yup
    .string()
    .required('Primary equipment type is required'),
  primaryEquipmentTypeFullName: yup
    .string()
    .required('Primary equipment type is required'),
  secondaryEquipmentTypes: yup.array().of(yup.string()).default([]),
  secondaryEquipmentTypeFullNames: yup.array().of(yup.string()).default([]),
  insuranceCommodity: yup.string().default(''),
  insuranceCommercialValue: yup
    .number()
    .transform((value, originalValue) => (originalValue === '' ? null : value))
    .nullable()
    .positive('Insurance commercial value must be a positive number')
    .typeError('Insurance commercial value must be a valid number'),
  insuranceCurrencyType: yup.string().default(CURRENCY.CAD),
});

interface StepShipmentDetailsProps {
  setHeaderChildren?: (children: React.ReactNode) => void;
}

const ShipmentDetails: React.FC<StepShipmentDetailsProps> = ({
  setHeaderChildren,
}) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const shipmentDetails = useAppSelector(shipmentDetailsSelector);
  const { onSaveNext, isSubmitting } = useSaveNextStep();

  const { isVehicleTypeLoading, vehicleTypeOptions } = useSelector(
    (state: RootState) => state.basic
  );

  const defaultValues: IFormData = useMemo(
    () => ({
      primaryEquipmentType: shipmentDetails?.primaryEquipmentType || 'V',
      primaryEquipmentTypeFullName:
        shipmentDetails?.primaryEquipmentTypeFullName || 'Dry Van',
      secondaryEquipmentTypeFullNames:
        shipmentDetails?.secondaryEquipmentTypeFullNames
          ? shipmentDetails.secondaryEquipmentTypeFullNames
              .split(',')
              .filter((item: string) => item.trim() !== '')
          : [],
      secondaryEquipmentTypes: shipmentDetails?.secondaryEquipmentTypes
        ? shipmentDetails.secondaryEquipmentTypes
            .split(',')
            .filter((item: string) => item.trim() !== '')
        : [],
      insuranceCommodity: shipmentDetails?.insuranceCommodity || '',
      insuranceCommercialValue: shipmentDetails?.insuranceCommercialValue || '',
      insuranceCurrencyType:
        shipmentDetails?.insuranceCurrencyType || CURRENCY.CAD,
    }),
    [shipmentDetails]
  );

  const { control, watch, setValue, handleSubmit, trigger } = useForm({
    resolver: yupResolver(validationSchema) as any,
    defaultValues,
    mode: 'onChange',
  });

  const primaryEquipmentType = watch('primaryEquipmentType');
  const secondaryEquipmentTypes = watch('secondaryEquipmentTypes');

  const onSubmit = useCallback(
    async (data: any) => {
      const shipmentDetailsPayload = {
        ...data,
        secondaryEquipmentTypes: data.secondaryEquipmentTypes?.join(','),
        secondaryEquipmentTypeFullNames:
          data.secondaryEquipmentTypeFullNames?.join(','),
      };
      await onSaveNext(shipmentDetailsPayload, QUOTE_KEYS.SHIPMENT_DETAILS);
    },
    [onSaveNext]
  );

  const handleNext = useCallback(async () => {
    const isValid = await trigger();

    if (!isValid) {
      return false;
    }
    await handleSubmit(onSubmit)();
  }, [trigger, handleSubmit, onSubmit]);

  const handleBack = useCallback(() => {
    dispatch(setCreateQuoteStep(QUOTE_KEYS.DIMENSIONS));
  }, [dispatch]);

  // Handler for primary equipment type change
  const handlePrimaryEquipmentChange = (onChange: any) => (event: any) => {
    onChange(event?.label);
    setValue('primaryEquipmentType', event?.value);

    // Remove primary from secondary if it exists
    const currentSecondaryTypes = secondaryEquipmentTypes || [];
    const filteredTypes = currentSecondaryTypes.filter(
      (type: string) => type !== event?.value
    );
    setValue('secondaryEquipmentTypes', filteredTypes);

    const currentSecondaryNames =
      watch('secondaryEquipmentTypeFullNames') || [];
    const filteredNames = currentSecondaryNames.filter(
      (name: string) => name !== event?.label
    );
    setValue('secondaryEquipmentTypeFullNames', filteredNames);
  };

  // Handler for secondary equipment type checkbox change
  const handleSecondaryEquipmentChange = (vehicleType: any) => (e: any) => {
    const currentSecondaryTypes = secondaryEquipmentTypes || [];
    const currentSecondaryNames =
      watch('secondaryEquipmentTypeFullNames') || [];

    if (e.target.checked) {
      setValue('secondaryEquipmentTypes', [
        ...currentSecondaryTypes,
        e.target.value,
      ]);
      setValue('secondaryEquipmentTypeFullNames', [
        ...currentSecondaryNames,
        vehicleType.label,
      ]);
    } else {
      setValue(
        'secondaryEquipmentTypes',
        currentSecondaryTypes.filter((item: string) => item !== e.target.value)
      );
      setValue(
        'secondaryEquipmentTypeFullNames',
        currentSecondaryNames.filter(
          (item: string) => item !== vehicleType.label
        )
      );
    }
  };

  // Handler for insurance commodity change
  const handleInsuranceCommodityChange =
    (onChange: any) => (selectedOption: any) => {
      onChange(selectedOption?.value || '');
    };

  // Handler for insurance commercial value change
  const handleInsuranceCommercialValueChange = (onChange: any) => (e: any) => {
    onChange(e.target.value);
  };

  // Handler for insurance currency type change
  const handleInsuranceCurrencyChange =
    (onChange: any) => (selectedOption: any) => {
      onChange(selectedOption?.value || CURRENCY.USD);
    };

  useEffect(() => {
    setHeaderChildren?.(
      <StepperAction
        handleNext={handleNext}
        nextButtonText={t('QuotingHub.Create_Quote')}
        handleBack={handleBack}
        isNextButtonLoading={isSubmitting}
      />
    );

    return () => {
      setHeaderChildren?.(null);
    };
  }, [isSubmitting, handleNext, handleBack]);

  return (
    <>
      {/* Primary Equipment Type */}
      <div className="">
        <div className="stepper-content-container">
          <div className="stepper-lable-wrap flex">
            <label className="stepper-label-common">
              Primary Equipment Type
              <span className="text-red-600 ml-[2px] leading-4 text-xs">*</span>
            </label>
          </div>
          <div className="flex-1 space-y-3">
            <Controller
              name="primaryEquipmentTypeFullName"
              control={control}
              render={({
                field: { value, onChange },
                fieldState: { error },
              }) => (
                <SelectBox
                  required
                  name="primaryEquipmentType"
                  placeholder={t(
                    'QuotingHub.QuotingDashboard.Select_eqpt_type'
                  )}
                  label=""
                  labelClassName="form_label mb-1.5 block"
                  options={vehicleTypeOptions}
                  value={vehicleTypeOptions.find(
                    (item: any) => value === item.label
                  )}
                  isLoading={isVehicleTypeLoading}
                  isMultipleSelection={false}
                  onChangeFunc={handlePrimaryEquipmentChange(onChange)}
                  errorText={error?.message ? true : false}
                />
              )}
            />
          </div>
        </div>
      </div>

      {/* Alternate Equipment Type */}
      <div className="border-t border-utilityGray200">
        <div className="stepper-content-container">
          <div className="stepper-lable-wrap flex">
            <label className="stepper-label-common">
              Alternate Equipment Type
            </label>
          </div>
          <div className="flex-1 rounded-lg border border-utilityGray200 bg-white p-1.5 flex flex-wrap">
            {vehicleTypeOptions
              .filter(
                (vehicleType: any) => vehicleType.value !== primaryEquipmentType
              )
              .map((vehicleType: any, index: number) => (
                <div
                  className="w-1/3 p-1.5 flex items-center"
                  key={`equipment_type_${index}`}
                >
                  <CheckBox
                    id={`${vehicleType.value}`}
                    name={vehicleType.label}
                    checked={
                      primaryEquipmentType === vehicleType.value ||
                      secondaryEquipmentTypes?.includes(vehicleType.value)
                    }
                    parentClassName={`!w-3.5 !h-3.5`}
                    value={vehicleType.value}
                    onChangeFunc={handleSecondaryEquipmentChange(vehicleType)}
                    disabled={false}
                  />
                  <label
                    htmlFor={`${vehicleType.value}`}
                    className="text-textSecondary text-xs font-medium pl-1.5 cursor-pointer"
                  >
                    {vehicleType.label}
                  </label>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Load Insurance */}
      <div className="border-t border-utilityGray200">
        <div className="stepper-content-container">
          <div className="stepper-lable-wrap flex">
            <label className="stepper-label-common">Load Insurance</label>
          </div>
          <div className="flex-1 flex-wrap flex gap-x-2">
            <Controller
              name="insuranceCommodity"
              control={control}
              render={({ field: { value, onChange } }) => (
                <SelectBox
                  parentClassName="flex-1"
                  options={COMMODITIES_LIST}
                  value={COMMODITIES_LIST.find(
                    (option) => option.value === value
                  )}
                  onChangeFunc={handleInsuranceCommodityChange(onChange)}
                  placeholder="Select commodity"
                />
              )}
            />
            <Controller
              name="insuranceCommercialValue"
              control={control}
              render={({
                field: { value, onChange },
                fieldState: { error },
              }) => (
                <InputText
                  parentClassName="flex-1"
                  inputType="number"
                  value={value}
                  onChangeFunc={handleInsuranceCommercialValueChange(onChange)}
                  placeholder="Enter commercial value"
                  isError={!!error}
                />
              )}
            />

            <Controller
              name="insuranceCurrencyType"
              control={control}
              render={({ field: { value, onChange } }) => (
                <SelectBox
                  options={currencyOptions}
                  value={currencyOptions.find(
                    (option) => option.value === value
                  )}
                  onChangeFunc={handleInsuranceCurrencyChange(onChange)}
                  parentClassName="min-w-[80px]"
                />
              )}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default ShipmentDetails;
