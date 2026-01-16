import { yupResolver } from '@hookform/resolvers/yup';
import moment from 'moment';
import React, { useState, useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import ButtonCmp from 'src/components/ButtonCmp';
import DateSelect from 'src/components/DateSelect/DateSelect';
import SelectBox from 'src/components/SelectBox/SelectBox';
import { RootState } from 'src/redux/store';
import { formatDateValue } from 'src/utils/CommonFunctions';
import * as yup from 'yup';

import {
  serviceTypes,
  urgencyOptions,
  pickupRigidityOptions,
  deliveryConstraintOptions,
  pickupDateOptions,
} from '../constants/quoteStepper.cont';
import { useStepperForm } from '../context/StepperFormContext';

const validationSchema = yup.object().shape({
  serviceType: yup.string().required('Service type is required'),
  urgency: yup.string().required('Urgency is required'),
  pickupDate: yup.date().required('Pickup date is required'),
  pickupRigidity: yup.string().required('Pickup rigidity is required'),
  pickupRigidityValue: yup.string().required('Pickup date option is required'),
  deliveryConstraint: yup.string().required('Delivery constraint is required'),
  deliveryDate: yup.date().required('Delivery date is required'),
});

interface StepQuoteDetailsProps {
  onNext: (handleSubmit?: any) => void;
  quoteFormData: any;
  setQuoteFormData: any;
}

const StepQuoteDetails: React.FC<StepQuoteDetailsProps> = ({
  onNext,
  quoteFormData,
  setQuoteFormData,
}) => {
  const { appearance } = useSelector((state: RootState) => state.basic);
  const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const context = useStepperForm();

  const quoteDetails = context.state.quoteDetails;

  const [serviceType, setServiceType] = useState(
    quoteFormData?.classification || 'ltl'
  );
  const [urgency, setUrgency] = useState(quoteFormData?.urgency || 'Live');
  const [pickupDate, setPickupDate] = useState(
    quoteFormData?.pickupDate || moment().toDate()
  );

  const [pickupRigidity, setPickupRigidity] = useState(
    quoteDetails?.pickupRigidity || 'flexible'
  );
  const [pickupDateOption, setPickupDateOption] = useState(
    quoteDetails?.pickupRigidityValue || 'today-tomorrow'
  );
  const [deliveryConstraint, setDeliveryConstraint] = useState(
    quoteDetails?.deliveryConstraint || 'must-deliver'
  );
  const [deliveryDate, setDeliveryDate] = useState(
    quoteDetails?.deliveryDate || moment().add(8, 'days').toDate()
  );

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<any>({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      serviceType: quoteDetails?.serviceType || serviceType,
      urgency: quoteDetails?.urgency || urgency,
      pickupDate: quoteDetails?.pickupDate || pickupDate,
      pickupRigidity:
        quoteDetails?.pickupRigidity || pickupRigidity || 'flexible',
      pickupRigidityValue:
        quoteDetails?.pickupRigidityValue ||
        pickupDateOption ||
        'today-tomorrow',
      deliveryConstraint:
        quoteDetails?.deliveryConstraint || deliveryConstraint,
      deliveryDate: quoteDetails?.deliveryDate || deliveryDate,
    },
  });

  // Sync form values with selected states
  useEffect(() => {
    setValue('serviceType', serviceType);
  }, [serviceType]);

  useEffect(() => {
    setValue('urgency', urgency);
  }, [urgency]);

  useEffect(() => {
    setValue('pickupDate', pickupDate);
  }, [pickupDate]);

  useEffect(() => {
    setValue('pickupRigidity', pickupRigidity);
  }, [pickupRigidity]);

  useEffect(() => {
    setValue('pickupRigidityValue', pickupDateOption);
  }, [pickupDateOption]);

  useEffect(() => {
    setValue('deliveryConstraint', deliveryConstraint);
  }, [deliveryConstraint]);

  useEffect(() => {
    setValue('deliveryDate', deliveryDate);
  }, [deliveryDate]);

  // Pass handleSubmit to parent component
  useEffect(() => {
    onNext(handleSubmit);
  }, [
    watch('serviceType'),
    watch('urgency'),
    watch('pickupDate'),
    watch('pickupRigidity'),
    watch('pickupRigidityValue'),
    watch('deliveryConstraint'),
    watch('deliveryDate'),
  ]);

  useEffect(() => {
    setQuoteFormData({
      classification: serviceType,
      urgency: urgency,
      pickupDate: pickupDate,
    });

    context.actions.setGlobalData({
      quoteDetails: {
        pickupRigidity: pickupRigidity,
        pickupRigidityValue: pickupDateOption,
        deliveryConstraint: deliveryConstraint,
        deliveryDate: deliveryDate,
        serviceType: serviceType || 'ltl',
        urgency: urgency,
        pickupDate: pickupDate,
      },
    });
  }, [
    serviceType,
    urgency,
    pickupDate,
    pickupRigidity,
    pickupDateOption,
    deliveryConstraint,
    deliveryDate,
  ]);

  // Handle delivery date change
  const handleDeliveryDateChange = (event: any) => {
    setDeliveryDate(event.value);
  };

  const handlePickupDateChange = (event: any) => {
    setPickupDate(event.value);
  };

  return (
    <>
      {/* Service Type */}
      <div className="">
        <div className="stepper-content-container">
          <div className="stepper-lable-wrap flex">
            <label className="stepper-label-common">
              Service Type
              <span className="text-red-600 ml-[2px] leading-4 text-xs">*</span>
            </label>
          </div>
          <div className="flex-1 space-y-3">
            <Controller
              name="serviceType"
              control={control}
              render={({ field: { onChange, value } }) => (
                <div className="flex flex-wrap gap-2">
                  {serviceTypes.map((type) => {
                    const IconComponent = type.icon;
                    const isSelected =
                      value?.toLowerCase() === type.value?.toLowerCase();

                    return (
                      <ButtonCmp
                        key={type.value}
                        type="button"
                        className={
                          isSelected
                            ? 'btn-outline-primary'
                            : 'btn_secondary_black'
                        }
                        onClick={() => {
                          onChange(type.value);
                          setServiceType(type.value);
                        }}
                      >
                        <IconComponent className="w-4 h-4" />
                        {type.label}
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
              Urgency
              <span className="text-red-600 ml-[2px] leading-4 text-xs">*</span>
            </label>
          </div>
          <div className="flex-1 space-y-3">
            <Controller
              name="urgency"
              control={control}
              render={({ field: { onChange, value } }) => (
                <div className="flex flex-wrap gap-2">
                  {urgencyOptions.map((option) => {
                    const IconComponent = option.icon;
                    const isSelected =
                      value?.toLowerCase() === option.value?.toLowerCase();

                    return (
                      <ButtonCmp
                        key={option.value}
                        type="button"
                        className={
                          isSelected
                            ? 'btn-outline-primary'
                            : 'btn_secondary_black'
                        }
                        onClick={() => {
                          onChange(option?.value || '');
                          setUrgency(option?.value || '');
                        }}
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
              Pickup Date
              <span className="text-red-600 ml-[2px] leading-4 text-xs">*</span>
            </label>
          </div>
          <div className="flex-1 space-y-3">
            <Controller
              name="pickupDate"
              control={control}
              render={({ field: { onChange, value } }) => (
                <DateSelect
                  label=""
                  selected={
                    value && moment(value).isValid()
                      ? moment(value)
                          .tz(appearance?.timezone ?? browserTimezone)
                          .toDate()
                      : null
                  }
                  value={formatDateValue(value)}
                  onChangeFunc={(event: any) => {
                    onChange(event.value);
                    handlePickupDateChange(event);
                  }}
                  placeholder="Select date"
                  parentClassName="w-full"
                  dateFormat="dddd, MMMM Do, YYYY"
                  minDate={moment().toDate()}
                  isDisplayIcon={true}
                />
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
              Pickup Sensitivity
              <span className="text-red-600 ml-[2px] leading-4 text-xs">*</span>
            </label>
          </div>
          <div className="flex-1 space-y-6">
            <Controller
              name="pickupRigidity"
              control={control}
              render={({ field: { onChange, value } }) => (
                <div className="flex flex-wrap gap-2">
                  {pickupRigidityOptions.map((option) => {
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
                        onClick={() => {
                          if (option.value === 'flexible') {
                            setPickupDateOption('today-tomorrow');
                          } else {
                            setPickupDateOption('today');
                          }

                          onChange(option.value);
                          setPickupRigidity(option.value);
                        }}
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
                name="pickupRigidityValue"
                control={control}
                render={({ field: { onChange, value } }) => (
                  <SelectBox
                    options={
                      pickupRigidity === 'flexible'
                        ? pickupDateOptions.flexible
                        : pickupDateOptions.mustPickup
                    }
                    value={
                      pickupRigidity === 'flexible'
                        ? pickupDateOptions.flexible.find(
                            (option) => option.value === value
                          )
                        : pickupDateOptions.mustPickup.find(
                            (option) => option.value === value
                          )
                    }
                    onChangeFunc={(selectedOption: any) => {
                      onChange(selectedOption?.value || '');
                      setPickupDateOption(selectedOption?.value || '');
                    }}
                    className="w-full"
                    isError={!!errors.pickupRigidityValue}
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
              Target Delivery Date
              <span className="text-red-600 ml-[2px] leading-4 text-xs">*</span>
            </label>
          </div>
          <div className="flex-1 space-y-6">
            <Controller
              name="deliveryDate"
              control={control}
              render={({ field: { onChange, value } }) => (
                <DateSelect
                  label=""
                  selected={
                    value && moment(value).isValid()
                      ? moment(value)
                          .tz(appearance?.timezone ?? browserTimezone)
                          .toDate()
                      : null
                  }
                  value={formatDateValue(value)}
                  onChangeFunc={(event: any) => {
                    onChange(event.value);
                    handleDeliveryDateChange(event);
                  }}
                  placeholder="Select date"
                  parentClassName="w-full"
                  dateFormat="dddd, MMMM Do, YYYY"
                  minDate={moment().toDate()}
                  isDisplayIcon={true}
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
              Delivery Constraint
              <span className="text-red-600 ml-[2px] leading-4 text-xs">*</span>
            </label>
          </div>
          <div className="flex-1 space-y-3">
            <Controller
              name="deliveryConstraint"
              control={control}
              render={({ field: { onChange, value } }) => (
                <div className="flex gap-2">
                  {deliveryConstraintOptions.map((option) => {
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
                        onClick={() => {
                          onChange(option.value);
                          setDeliveryConstraint(option.value);
                        }}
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
    </>
  );
};

export default StepQuoteDetails;
