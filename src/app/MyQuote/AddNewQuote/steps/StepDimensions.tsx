import { Plus } from '@untitled-ui/icons-react/build/cjs';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import ButtonCmp from 'src/components/ButtonCmp';
import CheckBox from 'src/components/CheckBox';
import InputText from 'src/components/InputText/InputText';
import Radio from 'src/components/Radio/Radio';
import { LBS, MEASUREMENT, QUOTE_CLASSIFICATION } from 'src/constants/common';
import { formatLinearFootage } from 'src/utils/CommonFunctions';

import { StepperFormData } from '../context';
import Dimensions from '../Dimensions';

const PICKUP_ADDITIONAL_SERVICES = [
  { value: 'tailgate_pickup', label: 'Tailgate Pickup' },
  { value: 'pickup_appointment', label: 'Pickup Appointment' },
  { value: 'residential_pickup', label: 'Residential Pickup' },
  { value: 'trade_show_pickup', label: 'Trade Show Pickup' },
  { value: 'threshold_pickup', label: 'Threshold Pickup' },
  { value: 'after_hours_pickup', label: 'After Hours Pickup' },
  { value: 'hold_for_pickup', label: 'Hold For Pickup' },
  { value: 'flatbed_pickup', label: 'Flatbed Pickup' },
  { value: 'limited_access_pickup', label: 'Limited Access Pickup' },
];

const DELIVERY_ADDITIONAL_SERVICES = [
  { value: 'tailgate_delivery', label: 'Tailgate Delivery' },
  { value: 'limited_access_delivery', label: 'Limited Access Delivery' },
  { value: 'trade_show_delivery', label: 'Trade Show Delivery' },
  { value: 'handbomb_delivery', label: 'Handbomb Delivery' },
  { value: 'delivery_appointment', label: 'Delivery Appointment' },
  { value: 'threshold', label: 'Threshold' },
  { value: 'after_hours_delivery', label: 'After Hours Delivery' },
  { value: 'flatbed_delivery', label: 'Flatbed Delivery' },
  { value: 'construction_site_delivery', label: 'Construction Site Delivery' },
];

interface StepDimensionsProps {
  onNext: (handleSubmit: any) => void;
  onBack: () => void;
  quoteFormData: StepperFormData;
  setQuoteFormData: (data: StepperFormData) => void;
}

const initValidateMeasurement = {
  weight: LBS.WEIGHT,
  length: LBS.LENGTH,
  width: LBS.WIDTH,
  height: LBS.HEIGHT,
  maxTotalWeight: 100000,
};

const initFormData: any = {
  linearFootage: '',
  totalWeight: '',
  primaryEquipmentType: '',
  secondaryEquipmentTypes: [],
  secondaryEquipmentTypeFullNames: [],
  deliveryServices: [],
  deliveryServiceFullNames: [],
  dimensions: [
    {
      id: null,
      handlingUnit: '1',
      handlingUnitNo: 0,
      weight: 0,
      itemLength: 0,
      width: 0,
      height: 0,
      totalWeight: 0,
      freightClass: 0,
      isCommodity: false,
      isStack: true,
      weightMeasurement: MEASUREMENT.WEIGHT1.value,
      commodityId: null,
      commodityName: null,
      sub: null,
      description: null,
    },
  ],
};

const StepDimensions: React.FC<StepDimensionsProps> = ({
  onNext,
  quoteFormData,
  setQuoteFormData,
}) => {
  const { t } = useTranslation();

  const [classification] = useState(
    quoteFormData?.classification ?? QUOTE_CLASSIFICATION.LTL
  );

  const {
    setValue,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      totalWeight: quoteFormData?.totalWeight ?? '',
      linearFootage: quoteFormData?.linearFootage ?? '',
      classification: quoteFormData?.classification ?? QUOTE_CLASSIFICATION.LTL,
      dimensions: quoteFormData?.dimensions ?? initFormData.dimensions,
    },
  });

  const [formData, setFormData] = useState<any>({
    ...initFormData,
    linearFootage: quoteFormData?.linearFootage ?? '',
    totalWeight: quoteFormData?.totalWeight ?? '',
    primaryEquipmentType: quoteFormData?.primaryEquipmentType ?? '',
    secondaryEquipmentTypes: quoteFormData?.secondaryEquipmentTypes ?? [],
    secondaryEquipmentTypeFullNames:
      quoteFormData?.secondaryEquipmentTypeFullNames ?? [],
    deliveryServices: quoteFormData?.deliveryServices ?? [],
    deliveryServiceFullNames: quoteFormData?.deliveryServiceFullNames ?? [],
    dimensions: quoteFormData?.dimensions ?? initFormData.dimensions,
  });

  const [weightMeasurement, setWeightMeasurement] = useState(
    MEASUREMENT.WEIGHT1.value
  );
  const [lengthMeasurement, setLengthMeasurement] = useState(
    MEASUREMENT.LENGTH1.value
  );

  const [totalWeightValue, setTotalWeightValue] = useState(null);

  const [validateMeasurement, setValidateMeasurement] = useState(
    initValidateMeasurement
  );

  // Handle form submission and validation
  useEffect(() => {
    onNext(handleSubmit);
  }, [watch('totalWeight'), watch('linearFootage'), watch('dimensions')]);

  // Sync form data with react-hook-form
  useEffect(() => {
    const subscription = watch((value) => {
      setFormData((old: any) => ({
        ...old,
        totalWeight: value.totalWeight || '',
        linearFootage: value.linearFootage || '',
        dimensions: (value.dimensions || []) as any,
      }));

      setQuoteFormData({
        ...quoteFormData,
        totalWeight: value.totalWeight || '',
        linearFootage: value.linearFootage || '',
        dimensions: (value.dimensions || []) as any,
      });
    });

    return () => subscription.unsubscribe();
  }, [watch, quoteFormData, setQuoteFormData]);

  const handleLinearFootageBlur = (value: any) => {
    if (!isNaN(value) && value > 0) {
      const roundedValue = formatLinearFootage(value);
      setValue('linearFootage', roundedValue);
    }
  };

  const handleMeasurement =
    (lengthMeasurementValue: string) => (event: any) => {
      const { value } = event.target;
      setWeightMeasurement(value);
      setLengthMeasurement(lengthMeasurementValue);
    };

  const addItems = () => {
    const currentDimensions = watch('dimensions') || [];
    const newDimensions = [...currentDimensions, ...initFormData.dimensions];
    setValue('dimensions', newDimensions as any);
  };

  useEffect(() => {
    if (formData.linearFootage) {
      // clearErrors('linearFootage');
    }

    if (formData.totalWeight) {
      // clearErrors('totalWeight');
    }
  }, [formData]);

  return (
    <>
      {/* Load Dimensions */}
      <div>
        <div className="stepper-content-container">
          <div className="stepper-lable-wrap flex flex-col">
            <label className="stepper-label-common">
              {t('Common.Load_Overview')}
              <span className="text-red-600 ml-[2px] leading-4 text-xs">*</span>
            </label>
            <span className="text-textSecondary text-[12px] leading-[18px] font-normal">
              Auto-Calculated
            </span>
          </div>
          <div className="flex-1 flex flex-wrap gap-x-2">
            <InputText
              parentClassName="flex-1"
              label=""
              inputName="totalWeight"
              inputType="number"
              placeholder={t('QuotingHub.Common.Enter_total_weight')}
              labelClassName="mb-1.5 block"
              value={totalWeightValue ?? watch('totalWeight')}
              shouldFormatNumber={true}
              inputValueUnitType={weightMeasurement.toLowerCase()}
              required
              onChangeFunc={(e) => {
                const newValue = e?.target?.value;

                if (Number(newValue) >= 0 || newValue === '') {
                  setValue('totalWeight', newValue);
                  setTotalWeightValue(newValue);

                  // Manual weight change tracking removed for static design
                } else {
                  setTotalWeightValue(newValue || 0);
                }
              }}
              isAllowDecimal={true}
              maxLength={6}
              isError={!!errors.totalWeight?.message}
            />

            <InputText
              parentClassName="flex-1"
              label=""
              inputName="linearFootage"
              inputType="number"
              placeholder={t('QuotingHub.Common.Enter_linear_footage')}
              labelClassName="mb-1.5 block"
              value={formData.linearFootage}
              required={classification !== QUOTE_CLASSIFICATION.FTL}
              shouldFormatNumber={true}
              maxLength={2}
              isError={!!errors.linearFootage?.message}
              onChangeFunc={(e) => {
                let newValue = e?.target?.value;

                if (/^\d*\.?\d*$/.test(newValue)) {
                  setValue('linearFootage', newValue);

                  // Manual linear footage change tracking removed for static design
                }
              }}
              onBlur={(event) => {
                if (event?.target?.value) {
                  let value = parseFloat(event.target.value);

                  if (value > 53) value = 53;
                  handleLinearFootageBlur(value);
                }
              }}
              inputValueUnitType="ft"
            />
          </div>
        </div>
      </div>
      <div className="border-t border-utilityGray200 space-y-5 mb-6">
        <div className="stepper-content-container">
          <div className="stepper-lable-wrap flex">
            <label className="stepper-label-common">
              {'Dimensions'}
              <span className="text-red-600 ml-[2px] leading-4 text-xs">*</span>
            </label>
          </div>
          <div className="flex-1 flex items-center gap-x-2">
            <div className={`flex items-center gap-2 flex-1 `}>
              <Radio
                onChangeFunc={handleMeasurement(MEASUREMENT.LENGTH1.value)}
                id="lbs"
                value={MEASUREMENT.WEIGHT1.value}
                checked={weightMeasurement === MEASUREMENT.WEIGHT1.value}
                labelName={t('Common.Imperial_(lbs)')}
                labelHtmlFor="lbs"
                radioLabelClassName="normal-case"
                disabled={false}
              />

              <Radio
                onChangeFunc={handleMeasurement(MEASUREMENT.LENGTH2.value)}
                checked={weightMeasurement === MEASUREMENT.WEIGHT2.value}
                value={MEASUREMENT.WEIGHT2.value}
                id="kgs"
                labelName={t('Common.Metric_(kgs)')}
                labelHtmlFor="kgs"
                radioLabelClassName="normal-case"
              />
            </div>

            <ButtonCmp
              className="btn-link-outline-primary"
              size="none"
              type="button"
              onClick={addItems}
              icon={<Plus className="w-4 h-4" />}
            >
              {t('Common.Add_Line_Item')}
            </ButtonCmp>
          </div>
        </div>

        <Dimensions
          quoteFormData={quoteFormData}
          setQuoteFormData={setQuoteFormData}
          formData={formData}
          setFormData={setFormData}
          weightMeasurement={weightMeasurement}
          lengthMeasurement={lengthMeasurement}
          validateMeasurement={validateMeasurement}
          setValidateMeasurement={setValidateMeasurement}
          initValidateMeasurement={initValidateMeasurement}
          isCrossBorderOrUSA={false}
          setHasReturnedToPreviousStep={() => {}}
          isLinearFootageManuallyChanged={false}
          isTotalWeightManuallyChanged={false}
          setTotalWeightValue={setTotalWeightValue}
          control={useForm().control}
          errors={errors}
          setValue={setValue}
          watch={watch}
        />
      </div>
      <div className="border-t border-utilityGray200">
        <div className="stepper-content-container">
          <div className="stepper-lable-wrap flex">
            <label className="stepper-label-common">
              Pickup Additional Services
            </label>
          </div>
          <div className="flex-1 rounded-lg border border-utilityGray200 bg-white p-1.5 flex flex-wrap">
            {PICKUP_ADDITIONAL_SERVICES.map((service: any, index: number) => (
              <div
                className="w-1/3 p-1.5 flex items-center"
                key={`pickup_service_${index}`}
              >
                <CheckBox
                  id={`${service.value}`}
                  name={service.label}
                  checked={formData.secondaryEquipmentTypes.includes(
                    service.value
                  )}
                  parentClassName={`!w-3.5 !h-3.5`}
                  value={service.value}
                  onChangeFunc={(e: any) => {
                    if (e.target.checked) {
                      setFormData((old) => ({
                        ...old,
                        secondaryEquipmentTypes: [
                          ...old.secondaryEquipmentTypes,
                          e.target.value,
                        ],
                        secondaryEquipmentTypeFullNames: [
                          ...old.secondaryEquipmentTypeFullNames,
                          service.label,
                        ],
                      }));
                    } else {
                      setFormData((old) => ({
                        ...old,
                        secondaryEquipmentTypes:
                          old.secondaryEquipmentTypes.filter(
                            (item: any) => item !== e.target.value
                          ),
                        secondaryEquipmentTypeFullNames:
                          old.secondaryEquipmentTypeFullNames.filter(
                            (item: any) => item !== service.label
                          ),
                      }));
                    }
                  }}
                />
                <label
                  htmlFor={`${service.value}`}
                  className={`text-textSecondary text-xs font-medium pl-1.5 ${'cursor-pointer'}`}
                >
                  {service.label}
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-utilityGray200">
        <div className="stepper-content-container">
          <div className="stepper-lable-wrap flex">
            <label className="stepper-label-common">
              Delivery Additional Services
            </label>
          </div>
          <div className="flex-1 rounded-lg border border-utilityGray200 bg-white p-1.5 flex flex-wrap">
            {DELIVERY_ADDITIONAL_SERVICES.map((service: any, index: number) => (
              <div
                className="w-1/3 p-1.5 flex items-center"
                key={`delivery_service_${index}`}
              >
                <CheckBox
                  id={`${service.value}`}
                  name={service.label}
                  checked={formData.deliveryServices.includes(service.value)}
                  parentClassName={`!w-3.5 !h-3.5`}
                  value={service.value}
                  onChangeFunc={(e: any) => {
                    if (e.target.checked) {
                      setFormData((old) => ({
                        ...old,
                        deliveryServices: [
                          ...old.deliveryServices,
                          e.target.value,
                        ],
                        deliveryServiceFullNames: [
                          ...old.deliveryServiceFullNames,
                          service.label,
                        ],
                      }));
                    } else {
                      setFormData((old) => ({
                        ...old,
                        deliveryServices: old.deliveryServices.filter(
                          (item: any) => item !== e.target.value
                        ),
                        deliveryServiceFullNames:
                          old.deliveryServiceFullNames.filter(
                            (item: any) => item !== service.label
                          ),
                      }));
                    }
                  }}
                />
                <label
                  htmlFor={`${service.value}`}
                  className={`text-textSecondary text-xs font-medium pl-1.5 ${'cursor-pointer'}`}
                >
                  {service.label}
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default StepDimensions;
