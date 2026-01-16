import { yupResolver } from '@hookform/resolvers/yup';
import { TFunction } from 'i18next';
import moment from 'moment';
import React, { useEffect, useCallback, FC, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import ButtonCmp from 'src/components/ButtonCmp';
import DateSelect from 'src/components/DateSelect/DateSelect';
import SelectBox from 'src/components/SelectBox/SelectBox';
import { useAppSelector } from 'src/redux/hooks';
import { RootState } from 'src/redux/store';
import {
  createDateWithoutTimezoneConversion,
  getDateWithSuffixFormat,
  getFormattedDateIgnoringTime,
} from 'src/utils/CommonFunctions';
import * as yup from 'yup';

import { QUOTE_KEYS } from '../createQuote.const';
import { quoteDetails as quoteDetailsSelector } from '../CreateQuote.slice';

import StepperAction from './StepperAction';
import {
  AVAILABILITY_OPTIONS,
  SENSITIVITY_OPTIONS,
  SENSITIVITY,
  SERVICE_TYPES,
  URGENCY_OPTIONS,
  FLEXIBLE_OPTIONS,
} from './Steps.const';
import { useSaveNextStep } from './useSaveNextStep';

interface IQuoteDetails {
  setHeaderChildren?: (children: React.ReactNode) => void;
}

interface IQuoteDetailsForm {
  classification: string;
  urgency: string;
  pickupDate: Date | null;
  pickupSensitivity: string;
  pickupTimeFrame: string | null;
  deliveryDate: Date | null;
  deliverySensitivity: string;
  deliveryTimeFrame: string | null;
}

const validationSchema = (t: TFunction, appearance: any) =>
  yup.object().shape({
    classification: yup
      .string()
      .required(t('ValidationMessages.Service_Type_is_required')),
    urgency: yup.string().required(t('ValidationMessages.Urgency_is_required')),
    pickupDate: yup
      .date()
      .nullable()
      .required(t('ValidationMessages.Pickup_Date_is_required'))
      .test(
        'not-in-past',
        t('QuotingHub.QuotingDashboard.Pickup_date_alert'),
        function (value) {
          if (!value) return true;

          const currentDateString = moment()
            .tz(appearance?.timezone || 'UTC')
            .format('YYYY-MM-DD');
          const pickupDateString = moment(value)
            .startOf('day')
            .format('YYYY-MM-DD');

          const currentDate = moment(currentDateString);
          const pickupDate = moment(pickupDateString);

          return !pickupDate.isBefore(currentDate);
        }
      ),
    pickupSensitivity: yup
      .string()
      .required(t('QuotingHub.CreateQuote.pickup_sensitivity_required')),
    pickupTimeFrame: yup
      .string()
      .nullable()
      .when('pickupSensitivity', {
        is: (value: string) => value !== 'rigid',
        then: (schema) =>
          schema.required(
            t('QuotingHub.CreateQuote.pickupSensitivityValue_required')
          ),
        otherwise: (schema) => schema.notRequired(),
      }),
    deliverySensitivity: yup
      .string()
      .required(t('QuotingHub.CreateQuote.delivery_sensitivity_required')),
    deliveryDate: yup
      .date()
      .nullable()
      .required(t('QuotingHub.CreateQuote.delivery_date_is_required'))
      .test(
        'not-before-pickup',
        t('QuotingHub.CreateQuote.delivery_date_error_message'),
        function (value) {
          const { pickupDate } = this.parent;
          if (!value || !pickupDate) return true;

          const pickup = moment(pickupDate).startOf('day').format('YYYY-MM-DD');
          const delivery = moment(value).startOf('day').format('YYYY-MM-DD');

          const pickupMoment = moment(pickup);
          const deliveryMoment = moment(delivery);

          return !deliveryMoment.isBefore(pickupMoment, 'day');
        }
      ),
    deliveryTimeFrame: yup
      .string()
      .nullable()
      .when('deliverySensitivity', {
        is: (value: string) => value !== 'rigid',
        then: (schema) =>
          schema.required(
            t('QuotingHub.CreateQuote.deliverySensitivityValue_required')
          ),
        otherwise: (schema) => schema.notRequired(),
      }),
  });

const QuoteDetails: FC<IQuoteDetails> = ({ setHeaderChildren }) => {
  const { t } = useTranslation();
  const { appearance } = useAppSelector((state: RootState) => state.basic);
  const { onSaveNext } = useSaveNextStep();
  const quoteDetails = useAppSelector(quoteDetailsSelector);

  const defaultValues = useMemo(
    () => ({
      classification: quoteDetails?.classification || 'ftl',
      urgency: quoteDetails?.urgency || 'live',
      pickupDate: quoteDetails?.pickupDate || null,
      pickupSensitivity:
        quoteDetails?.pickupSensitivity || SENSITIVITY.FLEXIBLE,
      pickupTimeFrame:
        quoteDetails?.pickupTimeFrame || FLEXIBLE_OPTIONS.TODAY_OR_TOMORROW,
      deliveryDate: quoteDetails?.deliveryDate || null,
      deliverySensitivity:
        quoteDetails?.deliverySensitivity || SENSITIVITY.FLEXIBLE,
      deliveryTimeFrame:
        quoteDetails?.deliveryTimeFrame || FLEXIBLE_OPTIONS.TODAY_OR_TOMORROW,
    }),
    [quoteDetails]
  );

  const methods = useForm<IQuoteDetailsForm>({
    resolver: yupResolver(validationSchema(t, appearance)) as any,
    defaultValues,
  });

  useEffect(() => {
    console.log('appearance', appearance);
  }, [appearance]);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { isSubmitted },
  } = methods;

  const onSubmit = (formData: IQuoteDetailsForm) => {
    const updatedFormData = {
      ...formData,
      pickupDate: moment(formData.pickupDate).format('YYYY-MM-DD 00:00:00'),
      deliveryDate: moment(formData.deliveryDate).format('YYYY-MM-DD 00:00:00'),
    };
    onSaveNext(updatedFormData, QUOTE_KEYS.QUOTE_DETAILS);
  };

  const handleNext = useCallback(async () => {
    const isValid = await trigger();

    if (!isValid) {
      return false;
    }

    // Update Redux with the form data
    handleSubmit(onSubmit)();

    return true;
  }, [trigger, handleSubmit]);

  useEffect(() => {
    setHeaderChildren?.(
      <StepperAction
        // ref={stepperFooterRef}
        handleNext={handleSubmit(handleNext)}
      />
    );

    return () => {
      setHeaderChildren?.(null);
    };
  }, []);

  const pickupSensitivity = watch('pickupSensitivity');
  const deliverySensitivity = watch('deliverySensitivity');
  const deliveryDate = watch('deliveryDate');
  const pickupDate = watch('pickupDate');
  const pickupTimeFrame = watch('pickupTimeFrame');

  const getMaximumPickupDate = () => {
    if (deliveryDate && moment(deliveryDate).isValid()) {
      return deliveryDate;
    }

    return undefined;
  };

  const getMinimumDate = () =>
    createDateWithoutTimezoneConversion(
      moment.tz(appearance?.timezone || 'UTC')
    );

  const getMinimumDeliveryDate = (overridePickupSensitivityValue?: string) => {
    const currentPickupSensitivityValue =
      overridePickupSensitivityValue ?? pickupTimeFrame;

    if (pickupDate && pickupSensitivity && currentPickupSensitivityValue) {
      if (pickupSensitivity === SENSITIVITY.FLEXIBLE) {
        switch (currentPickupSensitivityValue) {
          case FLEXIBLE_OPTIONS.ANYTIME_THIS_WEEK:
            return createDateWithoutTimezoneConversion(
              moment
                .tz(appearance?.timezone || 'UTC')
                .add(1, 'week')
                .startOf('week')
            );
          case FLEXIBLE_OPTIONS.NEXT_WEEK:
            return createDateWithoutTimezoneConversion(
              moment
                .tz(appearance?.timezone || 'UTC')
                .add(2, 'weeks')
                .startOf('week')
            );
          default:
            return pickupDate;
        }
      }
    } else if (
      (pickupDate && !currentPickupSensitivityValue) ||
      (pickupDate && !pickupSensitivity)
    ) {
      return pickupDate;
    } else {
      return getMinimumDate();
    }
  };

  const handleDateChange = (onChange: any) => (event: any) => {
    const { value } = event;
    onChange(value);
  };

  const handleOptionChange =
    (
      optionVal: string,
      onChange: any,
      pickupSensitivityTypeChange: boolean = false
    ) =>
    () => {
      onChange(optionVal);

      if (pickupSensitivityTypeChange) {
        const newMinimumDeliveryDate = getMinimumDeliveryDate(optionVal);

        if (
          deliveryDate &&
          moment.utc(deliveryDate).isBefore(newMinimumDeliveryDate, 'day')
        ) {
          setValue('deliveryDate', null);

          if (isSubmitted) {
            trigger('deliveryDate');
          }
        }
      }
    };

  const handleSensitivityChange =
    (sensitivityVal: string, onChange: any, sensitivityType: string) => () => {
      if (sensitivityVal === 'rigid') {
        setValue(sensitivityType as keyof IQuoteDetailsForm, null);
      }

      onChange(sensitivityVal);
    };

  return (
    <>
      {/* Service Type */}
      <div className="">
        <div className="stepper-content-container">
          <div className="stepper-lable-wrap flex">
            <label className="stepper-label-common">
              {t('QuotingHub.CreateQuote.Service_Type')}
              <span className="text-red-600 ml-[2px] leading-4 text-xs">*</span>
            </label>
          </div>
          <div className="flex-1 space-y-3">
            <Controller
              name="classification"
              control={control}
              render={({ field: { onChange, value } }) => (
                <div className="flex flex-wrap gap-2">
                  {SERVICE_TYPES.map((option) => {
                    const IconComponent = option.icon;
                    const isSelected = value === option.value;

                    return (
                      <ButtonCmp
                        key={option.value}
                        type="button"
                        className={
                          isSelected
                            ? 'btn-outline-primary'
                            : 'btn_secondary_black'
                        }
                        onClick={handleOptionChange(option.value, onChange)}
                      >
                        <IconComponent className="w-4 h-4" />
                        {option.label}
                      </ButtonCmp>
                    );
                  })}
                </div>
              )}
            />
          </div>
        </div>
      </div>

      {/* Urgency */}
      <div className="border-t border-utilityGray200">
        <div className="stepper-content-container">
          <div className="stepper-lable-wrap flex">
            <label className="stepper-label-common">
              {t('QuotingHub.CreateQuote.Urgency')}
              <span className="text-red-600 ml-[2px] leading-4 text-xs">*</span>
            </label>
          </div>
          <div className="flex-1 space-y-3">
            <Controller
              name="urgency"
              control={control}
              render={({ field: { onChange, value } }) => (
                <div className="flex flex-wrap gap-2">
                  {URGENCY_OPTIONS.map((option) => {
                    const IconComponent = option.icon;
                    const isSelected = value === option.value;

                    return (
                      <ButtonCmp
                        key={option.value}
                        type="button"
                        className={
                          isSelected
                            ? 'btn-outline-primary'
                            : 'btn_secondary_black'
                        }
                        onClick={handleOptionChange(option.value, onChange)}
                      >
                        <IconComponent className="w-4 h-4" />
                        {option.label}
                      </ButtonCmp>
                    );
                  })}
                </div>
              )}
            />
          </div>
        </div>
      </div>

      {/* Pickup Date */}
      <div className="border-t border-utilityGray200">
        <div className="stepper-content-container">
          <div className="stepper-lable-wrap flex">
            <label className="stepper-label-common">
              {t('QuotingHub.CreateQuote.Pickup_Date')}
              <span className="text-red-600 ml-[2px] leading-4 text-xs">*</span>
            </label>
          </div>
          <div className="flex-1 space-y-3">
            <Controller
              name="pickupDate"
              control={control}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <DateSelect
                    label=""
                    inputName="pickupDate"
                    className={`form_control`}
                    errorText={error?.message ? true : false}
                    placeholder="Select pickup date"
                    dateFormat="dddd, MMMM Do, YYYY"
                    minDate={createDateWithoutTimezoneConversion(
                      moment.tz(appearance.timezone)
                    )}
                    selected={value}
                    value={getDateWithSuffixFormat(
                      getFormattedDateIgnoringTime(value, 'MMMM Do, YYYY')
                    )}
                    maxDate={getMaximumPickupDate()}
                    onChangeFunc={handleDateChange(onChange)}
                    parentClassName="w-full"
                    isDisplayIcon={true}
                  />
                </>
              )}
            />
          </div>
        </div>
      </div>

      {/* Pickup Rigidity */}
      <div className="border-t border-utilityGray200">
        <div className="stepper-content-container">
          <div className="stepper-lable-wrap flex">
            <label className="stepper-label-common">
              {t('QuotingHub.CreateQuote.Pickup_Sensitivity')}
              <span className="text-red-600 ml-[2px] leading-4 text-xs">*</span>
            </label>
          </div>
          <div className="flex-1 space-y-6">
            <Controller
              name="pickupSensitivity"
              control={control}
              render={({ field: { onChange, value } }) => (
                <div className="flex flex-wrap gap-2">
                  {SENSITIVITY_OPTIONS.map((option) => {
                    const IconComponent = option.icon;
                    const isSelected = value === option.value;

                    return (
                      <ButtonCmp
                        key={option.value}
                        type="button"
                        className={
                          isSelected
                            ? 'btn-outline-primary'
                            : 'btn_secondary_black'
                        }
                        onClick={handleSensitivityChange(
                          option.value,
                          onChange,
                          'pickupTimeFrame'
                        )}
                      >
                        <IconComponent className="w-4 h-4" />
                        {option.label}
                      </ButtonCmp>
                    );
                  })}
                </div>
              )}
            />

            <div className="w-full">
              <Controller
                name="pickupTimeFrame"
                control={control}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <SelectBox
                    options={AVAILABILITY_OPTIONS}
                    value={
                      value
                        ? AVAILABILITY_OPTIONS.find(
                            (option) => option.value === value
                          )
                        : null
                    }
                    onChangeFunc={(selectedOption: any) => {
                      handleOptionChange(
                        selectedOption?.value,
                        onChange,
                        true
                      )();
                    }}
                    className="w-full"
                    isError={!!error}
                    isDisabled={pickupSensitivity === 'rigid'}
                    placeholder={t(
                      'QuotingHub.CreateQuote.Select_Pickup_Sensitivity'
                    )}
                  />
                )}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Target Delivery Date */}
      <div className="border-t border-utilityGray200">
        <div className="stepper-content-container">
          <div className="stepper-lable-wrap flex">
            <label className="stepper-label-common">
              {t('QuotingHub.CreateQuote.Target_Delivery_Date')}
              <span className="text-red-600 ml-[2px] leading-4 text-xs">*</span>
            </label>
          </div>
          <div className="flex-1 space-y-6">
            <Controller
              name="deliveryDate"
              control={control}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <DateSelect
                  label=""
                  inputName="deliveryDate"
                  className={`form_control `}
                  placeholder="Select delivery date"
                  dateFormat="dddd, MMMM Do, YYYY"
                  selected={value}
                  value={getDateWithSuffixFormat(
                    getFormattedDateIgnoringTime(value, 'MMMM Do, YYYY')
                  )}
                  minDate={getMinimumDeliveryDate()}
                  onChangeFunc={handleDateChange(onChange)}
                  parentClassName="w-full"
                  isDisplayIcon={true}
                  errorText={error?.message ? true : false}
                />
              )}
            />
          </div>
        </div>
      </div>

      <div className="border-t border-utilityGray200">
        <div className="stepper-content-container">
          <div className="stepper-lable-wrap flex">
            <label className="stepper-label-common">
              {t('QuotingHub.CreateQuote.Delivery_Sensitivity')}
              <span className="text-red-600 ml-[2px] leading-4 text-xs">*</span>
            </label>
          </div>
          <div className="flex-1 space-y-3">
            <Controller
              name="deliverySensitivity"
              control={control}
              render={({ field: { onChange, value } }) => (
                <div className="flex gap-2">
                  {SENSITIVITY_OPTIONS.map((option) => {
                    const IconComponent = option.icon;
                    const isSelected = value === option.value;

                    return (
                      <ButtonCmp
                        key={option.value}
                        type="button"
                        className={
                          isSelected
                            ? 'btn-outline-primary'
                            : 'btn_secondary_black'
                        }
                        onClick={handleSensitivityChange(
                          option.value,
                          onChange,
                          'deliveryTimeFrame'
                        )}
                      >
                        <IconComponent className="w-4 h-4" />
                        {option.label}
                      </ButtonCmp>
                    );
                  })}
                </div>
              )}
            />
            <div className="w-full">
              <Controller
                name="deliveryTimeFrame"
                control={control}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <SelectBox
                    options={AVAILABILITY_OPTIONS}
                    value={
                      value
                        ? AVAILABILITY_OPTIONS.find(
                            (option) => option.value === value
                          )
                        : null
                    }
                    onChangeFunc={(selectedOption: any) =>
                      handleOptionChange(selectedOption?.value, onChange)()
                    }
                    className="w-full"
                    isError={!!error}
                    isDisabled={deliverySensitivity === 'rigid'}
                    placeholder={t(
                      'QuotingHub.CreateQuote.Select_Delivery_Sensitivity'
                    )}
                  />
                )}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default QuoteDetails;
