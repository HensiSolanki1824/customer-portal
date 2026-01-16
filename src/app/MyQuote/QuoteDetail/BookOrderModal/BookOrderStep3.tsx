import { yupResolver } from '@hookform/resolvers/yup';
import React, {
  useCallback,
  useState,
  useEffect,
  forwardRef,
  useImperativeHandle,
  useMemo,
} from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import InputText from 'src/components/InputText/InputText';
import Radio from 'src/components/Radio/Radio';
import SelectBox from 'src/components/SelectBox/SelectBox';
import { MEASUREMENT, KGS, LBS } from 'src/constants/common';
import * as yup from 'yup';

import Items from './Items';
import { BookOrderStepProps } from './types';

interface BookOrderStep3FormData {
  orderDetails: {
    classification?: 'ltl' | 'ftl';
    urgency?: 'live' | 'qfr';
    equipment?: {
      primary?: {
        type?: string;
        fullName?: string;
      };
      secondary?: {
        types?: string;
        fullNames?: string;
      };
    };
    specifications?: {
      linearFootage?: string;
      totalWeight?: string;
      weightMeasurement?: string;
      lengthMeasurement?: string;
    };
    insurance?: {
      commercialValue?: string;
      currencyType?: 'CAD' | 'USD';
      commodity?: string;
    };
    services?: number[];
    dimensions?: any[];
  };
}

interface BookOrderStep3RefMethods {
  triggerValidation: () => Promise<boolean>;
  getFormData: () => BookOrderStep3FormData;
  resetForm: (data?: any) => void;
}

const createValidationSchema = (t: (key: string) => string) =>
  yup.object().shape({
    orderDetails: yup
      .object()
      .required() // <-- FIXED
      .shape({
        classification: yup
          .string()
          .required()
          .oneOf(['ltl', 'ftl'], `${t('BookOrder.Invalid_Classification')}`),
        urgency: yup
          .string()
          .required()
          .oneOf(['live', 'qfr'], `${t('BookOrder.Invalid_Urgency')}`),
        equipment: yup.object().shape({
          primary: yup.object().shape({
            type: yup.string().required(),
            fullName: yup.string().notRequired(),
          }),
          secondary: yup.object().shape({
            types: yup.string().notRequired(),
            fullNames: yup.string().notRequired(),
          }),
        }),
        specifications: yup.object().shape({
          linearFootage: yup
            .string()
            .required()
            .test(
              'is-positive',
              `${t('BookOrder.Linear_Footage_Must_Be_Greater_Than_0')}`,
              (value) => {
                if (!value) return false;
                const num = parseFloat(value);

                return !isNaN(num) && num > 0;
              }
            ),
          totalWeight: yup
            .string()
            .required()
            .test(
              'is-positive',
              `${t('BookOrder.Total_Weight_Must_Be_Greater_Than_0')}`,
              (value) => {
                if (!value) return false;
                const num = parseFloat(value);

                return !isNaN(num) && num > 0;
              }
            ),
          weightMeasurement: yup.string().required(),
          lengthMeasurement: yup.string().required(),
        }),
        insurance: yup.object().shape({
          commercialValue: yup
            .string()
            .required()
            .test(
              'is-positive',
              `${t('BookOrder.Commercial_Value_Must_Be_Greater_Than_0')}`,
              (value) => {
                if (!value) return false;
                const num = parseFloat(value);

                return !isNaN(num) && num > 0;
              }
            ),
          currencyType: yup
            .string()
            .required()
            .oneOf(['CAD', 'USD'], `${t('BookOrder.Invalid_Currency_Type')}`),
          commodity: yup.string().notRequired(),
        }),
        services: yup.array().of(yup.number()).default([]),
        dimensions: yup.array().when('classification', {
          is: 'ltl',
          then: (schema) =>
            schema
              .min(
                1,
                `${t(
                  'BookOrder.At_Least_One_Dimension_Is_Required_For_LTL_Shipments'
                )}`
              )
              .of(
                yup.object().shape({
                  handlingUnit: yup.string().required(),
                  handlingUnitNo: yup
                    .number()
                    .min(
                      1,
                      `${t(
                        'BookOrder.Handling_Unit_Number_Must_Be_At_Least_1'
                      )}`
                    )
                    .required(),
                  weight: yup
                    .number()
                    .min(0.1, `${t('BookOrder.Weight_Must_Be_Greater_Than_0')}`)
                    .required(),
                  itemLength: yup
                    .number()
                    .min(0.1, `${t('BookOrder.Length_Must_Be_Greater_Than_0')}`)
                    .required(),
                  width: yup
                    .number()
                    .min(0.1, `${t('BookOrder.Width_Must_Be_Greater_Than_0')}`)
                    .required(),
                  height: yup
                    .number()
                    .min(0.1, `${t('BookOrder.Height_Must_Be_Greater_Than_0')}`)
                    .required(),
                  freightClass: yup
                    .number()
                    .min(50, `${t('BookOrder.Freight_Class_Must_Be_Valid')}`)
                    .max(500, `${t('BookOrder.Freight_Class_Must_Be_Valid')}`)
                    .required(),
                })
              ),
          otherwise: (schema) => schema.default([]),
        }),
      }),
  });

interface BookOrderStep3Props extends BookOrderStepProps {
  onValidation: (isValid: boolean) => void;
  primaryEquipmentTypes?: any[];
  isPrimaryEquipmentLoading?: boolean;
  secondaryEquipmentTypes?: any[];
  isSecondaryEquipmentLoading?: boolean;
  handlingUnitOptions?: any[];
  isHandlingUnitLoading?: boolean;
  currentItem?: any;
  setCurrentItem?: (item: any) => void;
  setIsShowVisualUnit?: (show: boolean) => void;
  validateMeasurement?: any;
}

const BookOrderStep3 = forwardRef<
  BookOrderStep3RefMethods,
  BookOrderStep3Props
>(
  (
    {
      formData,
      onFormDataChange,
      onValidation,
      primaryEquipmentTypes,
      isPrimaryEquipmentLoading,
      secondaryEquipmentTypes,
      isSecondaryEquipmentLoading,
      handlingUnitOptions = [],
      isHandlingUnitLoading = false,
      currentItem: parentCurrentItem,
      setCurrentItem: parentSetCurrentItem,
      setIsShowVisualUnit: parentSetIsShowVisualUnit,
      validateMeasurement: parentValidateMeasurement,
    },
    ref
  ) => {
    const { t } = useTranslation();

    const {
      control,
      watch,
      setValue,
      trigger,
      reset,
      formState: { isValid },
    } = useForm<BookOrderStep3FormData>({
      resolver: yupResolver(createValidationSchema(t)) as any,
      mode: 'onSubmit',
      reValidateMode: 'onChange',
      defaultValues: {
        orderDetails: {
          classification: formData?.orderDetails?.classification || 'ltl',
          urgency: formData?.orderDetails?.urgency || 'live',
          equipment: {
            primary: {
              type: formData?.orderDetails?.equipment?.primary?.type || '',
              fullName:
                formData?.orderDetails?.equipment?.primary?.fullName || '',
            },
            secondary: {
              types: formData?.orderDetails?.equipment?.secondary?.types || '',
              fullNames:
                formData?.orderDetails?.equipment?.secondary?.fullNames || '',
            },
          },
          specifications: {
            linearFootage:
              formData?.orderDetails?.specifications?.linearFootage || '',
            totalWeight:
              formData?.orderDetails?.specifications?.totalWeight || '',
            weightMeasurement:
              formData?.orderDetails?.specifications?.weightMeasurement ||
              MEASUREMENT.WEIGHT1.value,
            lengthMeasurement:
              formData?.orderDetails?.specifications?.lengthMeasurement ||
              MEASUREMENT.LENGTH1.value,
          },
          insurance: {
            commercialValue:
              formData?.orderDetails?.insurance?.commercialValue || '',
            currencyType:
              formData?.orderDetails?.insurance?.currencyType || 'CAD',
            commodity: formData?.orderDetails?.insurance?.commodity || '',
          },
          services: formData?.orderDetails?.services || [],
          dimensions: formData?.orderDetails?.dimensions || [],
        },
      },
    });

    const currentFormValues = watch();

    const [openItems, setOpenItems] = useState(new Set([0]));
    const [shouldShowValidation, setShouldShowValidation] = useState(false);

    // Function to reset validation state when items are added/removed
    const resetValidationState = useCallback(() => {
      setShouldShowValidation(false);
    }, []);

    const currentItem = parentCurrentItem || { index: null, data: null };
    const setCurrentItem = parentSetCurrentItem || (() => {});
    const setIsShowVisualUnit = parentSetIsShowVisualUnit || (() => {});

    const initValidForm = {
      dimensions: (currentFormValues.orderDetails.dimensions || []).map(() => ({
        handlingUnit: { required: true, valid: true },
        handlingUnitNo: { required: true, valid: true },
        weight: { required: true, valid: true },
        itemLength: { required: true, valid: true },
        width: { required: true, valid: true },
        height: { required: true, valid: true },
        totalWeight: { required: true, valid: true },
        freightClass: { required: true, valid: true },
        description: { required: false, valid: true },
      })),
    };

    const [validForm, setValidForm] = useState(initValidForm);

    const initValidateMeasurement = {
      weight:
        currentFormValues.orderDetails.specifications.weightMeasurement ===
        MEASUREMENT.WEIGHT2.value
          ? KGS.WEIGHT
          : LBS.WEIGHT,
      length:
        currentFormValues.orderDetails.specifications.weightMeasurement ===
        MEASUREMENT.WEIGHT2.value
          ? KGS.LENGTH
          : LBS.LENGTH,
      width:
        currentFormValues.orderDetails.specifications.weightMeasurement ===
        MEASUREMENT.WEIGHT2.value
          ? KGS.WIDTH
          : LBS.WIDTH,
      height:
        currentFormValues.orderDetails.specifications.weightMeasurement ===
        MEASUREMENT.WEIGHT2.value
          ? KGS.HEIGHT
          : LBS.HEIGHT,
      maxTotalWeight: 100000,
    };

    const [validateMeasurement, setValidateMeasurement] = useState(
      parentValidateMeasurement || initValidateMeasurement
    );

    const validateDimensions = useCallback(
      (triggerValidation: boolean = false): boolean => {
        const classification = currentFormValues.orderDetails.classification;
        const dimensions = currentFormValues.orderDetails.dimensions || [];

        if (classification === 'ftl') {
          return true;
        }

        if (classification === 'ltl' && dimensions.length === 0) {
          return false;
        }

        if (triggerValidation && classification === 'ltl') {
          setShouldShowValidation(true);
          const newValidForm = {
            dimensions: dimensions.map((dim: any) => ({
              handlingUnit: {
                required: true,
                valid:
                  dim.handlingUnit && dim.handlingUnit.toString().trim() !== '',
              },
              handlingUnitNo: {
                required: true,
                valid: dim.handlingUnitNo && Number(dim.handlingUnitNo) >= 1,
              },
              weight: {
                required: true,
                valid:
                  dim.weight &&
                  Number(dim.weight) > 0 &&
                  Number(dim.weight) <= validateMeasurement.weight,
              },
              itemLength: {
                required: true,
                valid:
                  dim.itemLength &&
                  Number(dim.itemLength) > 0 &&
                  Number(dim.itemLength) <= validateMeasurement.length,
              },
              width: {
                required: true,
                valid:
                  dim.width &&
                  Number(dim.width) > 0 &&
                  Number(dim.width) <= validateMeasurement.width,
              },
              height: {
                required: true,
                valid:
                  dim.height &&
                  Number(dim.height) > 0 &&
                  Number(dim.height) <= validateMeasurement.height,
              },
              totalWeight: {
                required: true,
                valid:
                  dim.totalWeight &&
                  Number(dim.totalWeight) > 0 &&
                  Number(dim.totalWeight) <= validateMeasurement.maxTotalWeight,
              },
              freightClass: {
                required: true,
                valid:
                  dim.freightClass &&
                  Number(dim.freightClass) >= 50 &&
                  Number(dim.freightClass) <= 500,
              },
              description: {
                required: false,
                valid: true,
              },
            })),
          };
          setValidForm(newValidForm);

          return newValidForm.dimensions.every(
            (dimValidation: any) =>
              dimValidation.handlingUnit.valid &&
              dimValidation.handlingUnitNo.valid &&
              dimValidation.weight.valid &&
              dimValidation.itemLength.valid &&
              dimValidation.width.valid &&
              dimValidation.height.valid &&
              dimValidation.freightClass.valid
          );
        }

        // For non-trigger validations, just check if we have the minimum required data
        // without updating validForm state unless shouldShowValidation is true
        if (classification === 'ltl') {
          return dimensions.every(
            (dim: any) =>
              dim.handlingUnit &&
              dim.handlingUnit.toString().trim() !== '' &&
              dim.handlingUnitNo &&
              Number(dim.handlingUnitNo) >= 1 &&
              dim.weight &&
              Number(dim.weight) > 0 &&
              Number(dim.weight) <= validateMeasurement.weight &&
              dim.itemLength &&
              Number(dim.itemLength) > 0 &&
              Number(dim.itemLength) <= validateMeasurement.length &&
              dim.width &&
              Number(dim.width) > 0 &&
              Number(dim.width) <= validateMeasurement.width &&
              dim.height &&
              Number(dim.height) > 0 &&
              Number(dim.height) <= validateMeasurement.height &&
              dim.totalWeight &&
              Number(dim.totalWeight) > 0 &&
              Number(dim.totalWeight) <= validateMeasurement.maxTotalWeight &&
              dim.freightClass &&
              Number(dim.freightClass) >= 50 &&
              Number(dim.freightClass) <= 500
          );
        }

        return true;
      },
      [
        currentFormValues.orderDetails.classification,
        currentFormValues.orderDetails.dimensions,
        setShouldShowValidation,
        setValidForm,
        validateMeasurement,
      ]
    );

    useEffect(() => {
      if (onValidation) {
        const dimensionsValid = validateDimensions();
        const overallValid = isValid && dimensionsValid;
        onValidation(overallValid);
      }
    }, [isValid, onValidation, validateDimensions, shouldShowValidation]);

    useEffect(() => {
      if (!onFormDataChange) return;

      const timeoutId = setTimeout(() => {
        const formattedData = {
          orderDetails: currentFormValues.orderDetails as any,
          classification: currentFormValues.orderDetails.classification,
          urgency: currentFormValues.orderDetails.urgency,
          primaryEquipmentType:
            currentFormValues.orderDetails.equipment.primary.type,
          primaryEquipmentTypeFullName:
            currentFormValues.orderDetails.equipment.primary.fullName,
          secondaryEquipmentTypes:
            currentFormValues.orderDetails.equipment.secondary.types,
          secondaryEquipmentTypeFullNames:
            currentFormValues.orderDetails.equipment.secondary.fullNames,
          linearFootage:
            currentFormValues.orderDetails.specifications.linearFootage,
          totalWeight:
            currentFormValues.orderDetails.specifications.totalWeight,
          weightMeasurement:
            currentFormValues.orderDetails.specifications.weightMeasurement,
          lengthMeasurement:
            currentFormValues.orderDetails.specifications.lengthMeasurement,
          insuranceCommercialValue:
            currentFormValues.orderDetails.insurance.commercialValue,
          insuranceCurrencyType:
            currentFormValues.orderDetails.insurance.currencyType,
          insuranceCommodity:
            currentFormValues.orderDetails.insurance.commodity,
          selectedServices: currentFormValues.orderDetails.services,
          dimensions: currentFormValues.orderDetails.dimensions,
        };

        const hasChanges =
          JSON.stringify(formattedData.orderDetails) !==
          JSON.stringify(formData?.orderDetails);

        if (hasChanges) {
          onFormDataChange(formattedData);
        }
      }, 100);

      return () => clearTimeout(timeoutId);
    }, [currentFormValues, onFormDataChange]);

    useEffect(() => {
      if (!formData?.id || !formData?.orderDetails) return;

      const newFormData = {
        orderDetails: {
          classification: formData.orderDetails.classification || 'ltl',
          urgency: formData.orderDetails.urgency || 'live',
          equipment: {
            primary: {
              type: formData.orderDetails.equipment?.primary?.type || '',
              fullName:
                formData.orderDetails.equipment?.primary?.fullName || '',
            },
            secondary: {
              types: formData.orderDetails.equipment?.secondary?.types || '',
              fullNames:
                formData.orderDetails.equipment?.secondary?.fullNames || '',
            },
          },
          specifications: {
            linearFootage:
              formData.orderDetails.specifications?.linearFootage || '',
            totalWeight:
              formData.orderDetails.specifications?.totalWeight || '',
            weightMeasurement:
              formData.orderDetails.specifications?.weightMeasurement ||
              MEASUREMENT.WEIGHT1.value,
            lengthMeasurement:
              formData.orderDetails.specifications?.lengthMeasurement ||
              MEASUREMENT.LENGTH1.value,
          },
          insurance: {
            commercialValue:
              formData.orderDetails.insurance?.commercialValue || '',
            currencyType:
              formData.orderDetails.insurance?.currencyType || 'CAD',
            commodity: formData.orderDetails.insurance?.commodity || '',
          },
          services: formData.orderDetails.services || [],
          dimensions: formData.orderDetails.dimensions || [],
        },
      };

      const currentValues = watch();
      const needsReset =
        JSON.stringify(newFormData.orderDetails) !==
        JSON.stringify(currentValues.orderDetails);

      if (needsReset) {
        reset(newFormData);
      }
    }, [formData?.id]);

    useImperativeHandle(ref, () => ({
      triggerValidation: async () => {
        const formValid = await trigger();
        const dimensionsValid = validateDimensions(true);

        return formValid && dimensionsValid;
      },
      getFormData: () => watch(),
      resetForm: (data?: any) => reset(data),
    }));

    useEffect(() => {
      const validateMeasurementValue = {
        weight:
          currentFormValues.orderDetails.specifications.weightMeasurement ===
          MEASUREMENT.WEIGHT2.value
            ? KGS.WEIGHT
            : LBS.WEIGHT,
        length:
          currentFormValues.orderDetails.specifications.weightMeasurement ===
          MEASUREMENT.WEIGHT2.value
            ? KGS.LENGTH
            : LBS.LENGTH,
        width:
          currentFormValues.orderDetails.specifications.weightMeasurement ===
          MEASUREMENT.WEIGHT2.value
            ? KGS.WIDTH
            : LBS.WIDTH,
        height:
          currentFormValues.orderDetails.specifications.weightMeasurement ===
          MEASUREMENT.WEIGHT2.value
            ? KGS.HEIGHT
            : LBS.HEIGHT,
        maxTotalWeight: 100000,
      };

      setValidateMeasurement((old: any) => ({
        ...old,
        ...validateMeasurementValue,
      }));
    }, [currentFormValues.orderDetails.specifications.weightMeasurement]);

    useEffect(() => {
      const dimensions = currentFormValues.orderDetails.dimensions;

      if (dimensions && dimensions.length > 0) {
        const needsUpdate = dimensions.some(
          (dim: any) =>
            dim.weightMeasurement !==
              currentFormValues.orderDetails.specifications.weightMeasurement ||
            !dim.weightMeasurement
        );

        if (needsUpdate) {
          const updatedDimensions = dimensions.map((dim: any) => ({
            ...dim,
            weightMeasurement:
              currentFormValues.orderDetails.specifications.weightMeasurement,
            lengthMeasurement:
              currentFormValues.orderDetails.specifications.lengthMeasurement,
          }));

          setValue('orderDetails.dimensions', updatedDimensions);
        }
      }
    }, [
      currentFormValues.orderDetails.specifications.weightMeasurement,
      currentFormValues.orderDetails.specifications.lengthMeasurement,
      setValue,
    ]);

    const itemsFormData = useMemo(
      () => ({
        linearFootage:
          Number(currentFormValues.orderDetails.specifications.linearFootage) ||
          0,
        totalWeight:
          Number(currentFormValues.orderDetails.specifications.totalWeight) ||
          0,
        dimensions: currentFormValues.orderDetails.dimensions || [],
        addressDetail: {
          primaryEquipmentType:
            currentFormValues.orderDetails.equipment.primary.type || '',
        },
      }),
      [
        currentFormValues.orderDetails.specifications.linearFootage,
        currentFormValues.orderDetails.specifications.totalWeight,
        currentFormValues.orderDetails.dimensions,
        currentFormValues.orderDetails.equipment.primary.type,
      ]
    );

    const setFormData = useCallback(
      (updateFn: any) => {
        if (typeof updateFn === 'function') {
          const newFormData = updateFn(itemsFormData);
          const currentDimensions =
            currentFormValues.orderDetails.dimensions || [];

          if (
            JSON.stringify(newFormData.dimensions) !==
            JSON.stringify(currentDimensions)
          ) {
            setValue('orderDetails.dimensions', newFormData.dimensions);
          }
        } else if (updateFn && updateFn.dimensions) {
          const currentDimensions =
            currentFormValues.orderDetails.dimensions || [];

          if (
            JSON.stringify(updateFn.dimensions) !==
            JSON.stringify(currentDimensions)
          ) {
            setValue('orderDetails.dimensions', updateFn.dimensions);
          }
        }
      },
      [itemsFormData, setValue, currentFormValues.orderDetails.dimensions]
    );

    const mockSetQuoteFormData = useCallback(() => {}, []);
    const mockSetTotalDimensionsWeight = useCallback(() => {}, []);
    const mockSetTotalDimensionsLinearFootage = useCallback(() => {}, []);
    const mockSetIsPrimaryBtnDisabled = useCallback(() => {}, []);
    const mockSetTotalWeightValue = useCallback(() => {}, []);
    const mockSetLinearFootageValue = useCallback(() => {}, []);
    const mockIsEditQuoteFormDataChanged = useCallback(() => {}, []);
    const mockDetectChanges = useCallback(() => false, []);

    const initFormData = useMemo(
      () => ({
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
            weightMeasurement:
              currentFormValues.orderDetails.specifications.weightMeasurement ||
              MEASUREMENT.WEIGHT1.value,
            commodityId: null,
            commodityName: null,
            sub: null,
            description: null,
          },
        ],
      }),
      [currentFormValues.orderDetails.specifications.weightMeasurement]
    );

    const handlePrimaryEquipmentSelect = useCallback(
      (selectedOption: any) => {
        if (selectedOption) {
          setValue(
            'orderDetails.equipment.primary.type',
            selectedOption.value || ''
          );
          setValue(
            'orderDetails.equipment.primary.fullName',
            selectedOption.label || ''
          );
          // Always trigger validation to clear any existing errors
          trigger(['orderDetails.equipment.primary.type']);
        }
      },
      [setValue, trigger]
    );

    const handleSecondaryEquipmentChange = useCallback(
      (selectedOptions: any) => {
        const options = selectedOptions || [];
        const types = options.map((opt: any) => opt.value).join(',');
        const fullNames = options.map((opt: any) => opt.label).join(',');

        setValue('orderDetails.equipment.secondary.types', types);
        setValue('orderDetails.equipment.secondary.fullNames', fullNames);
      },
      [setValue]
    );

    // Handler for measurement unit change
    const handleMeasurementChange = useCallback(
      (lengthMeasurementValue: string) => (event: any) => {
        const { value } = event.target;
        setValue('orderDetails.specifications.weightMeasurement', value);
        setValue(
          'orderDetails.specifications.lengthMeasurement',
          lengthMeasurementValue
        );

        // Update dimensions with new measurement
        const updatedDimensions = currentFormValues.orderDetails.dimensions.map(
          (dim: any) => ({
            ...dim,
            weightMeasurement: value,
            lengthMeasurement: lengthMeasurementValue,
          })
        );

        setValue('orderDetails.dimensions', updatedDimensions);
        trigger([
          'orderDetails.specifications.weightMeasurement',
          'orderDetails.specifications.lengthMeasurement',
        ]);
      },
      [setValue, trigger, currentFormValues.orderDetails.dimensions]
    );

    return (
      <div className="space-y-6">
        <div className="space-y-1.5">
          <h6 className="text-grayLight900 text-xs font-medium">
            {t('BookOrder.Order_Details')}
          </h6>
          <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25">
            <div className="flex flex-wrap [&>*]:px-1 -mx-1 [&>*]:py-1.5 -my-1.5">
              <Controller
                name="orderDetails.specifications.totalWeight"
                control={control}
                render={({ field, fieldState }) => (
                  <InputText
                    label={t('BookOrder.Total_Weight')}
                    labelClassName="block mb-1.5"
                    inputName="totalWeight"
                    placeholder={t('BookOrder.Enter_Total_Weight')}
                    parentClassName="w-1/2"
                    value={field.value}
                    onChangeFunc={(e: any) => {
                      field.onChange(e.target.value);

                      if (e.target.value && fieldState.error) {
                        trigger('orderDetails.specifications.totalWeight');
                      }
                    }}
                    className={`form_control ${
                      fieldState.error
                        ? 'border border-red-500 border-solid'
                        : ''
                    }`}
                    inputType="number"
                    required
                  />
                )}
              />
              <Controller
                name="orderDetails.specifications.linearFootage"
                control={control}
                render={({ field, fieldState }) => (
                  <InputText
                    label={t('BookOrder.Linear_Footage')}
                    labelClassName="block mb-1.5"
                    inputName="linearFootage"
                    placeholder={t('BookOrder.Enter_Linear_Footage')}
                    parentClassName="w-1/2"
                    value={field.value}
                    onChangeFunc={(e: any) => {
                      field.onChange(e.target.value);

                      if (e.target.value && fieldState.error) {
                        trigger('orderDetails.specifications.linearFootage');
                      }
                    }}
                    className={`form_control ${
                      fieldState.error
                        ? 'border border-red-500 border-solid'
                        : ''
                    }`}
                    inputType="number"
                    required
                  />
                )}
              />
              <Controller
                name="orderDetails.equipment.primary.type"
                control={control}
                render={({ field, fieldState }) => (
                  <SelectBox
                    parentClassName="w-1/2"
                    label={t('BookOrder.Primary_Equipment_Type')}
                    labelClassName="form_label mb-1.5 block"
                    className={`form_control ${
                      fieldState.error
                        ? 'border border-red-500 border-solid'
                        : ''
                    }`}
                    value={
                      field.value
                        ? primaryEquipmentTypes?.find(
                            (val: any) => val.value === field.value
                          )
                        : ''
                    }
                    options={primaryEquipmentTypes || []}
                    onChangeFunc={handlePrimaryEquipmentSelect}
                    placeholder={t('BookOrder.Select_Equipment_Type')}
                    isClearable
                    isSearchable
                    isLoading={isPrimaryEquipmentLoading}
                    required
                  />
                )}
              />
              <Controller
                name="orderDetails.equipment.secondary.types"
                control={control}
                render={({ field, fieldState }) => (
                  <SelectBox
                    parentClassName="w-1/2"
                    label={t('BookOrder.Secondary_Equipment_Type')}
                    labelClassName="form_label mb-1.5 block"
                    isClearable
                    name="secondaryEquipmentTypes"
                    options={(secondaryEquipmentTypes || []).filter(
                      (eto: any) =>
                        eto.value !==
                        currentFormValues.orderDetails.equipment.primary.type
                    )}
                    value={
                      field.value
                        ? field.value
                            .split(',')
                            .map((val: any) => {
                              const findValue = secondaryEquipmentTypes?.find(
                                (v: any) => v.value === val
                              );

                              return findValue || null;
                            })
                            .filter(Boolean)
                        : []
                    }
                    isLoading={isSecondaryEquipmentLoading}
                    isMultipleSelection={true}
                    onChangeFunc={handleSecondaryEquipmentChange}
                    className={`form_control ${
                      fieldState.error
                        ? 'border border-red-500 border-solid'
                        : ''
                    }`}
                  />
                )}
              />
              <Controller
                name="orderDetails.insurance.commercialValue"
                control={control}
                render={({ field, fieldState }) => (
                  <InputText
                    label={t('BookOrder.Commercial_Value')}
                    labelClassName="block mb-0"
                    labelWrapClass="mb-1.5"
                    labelIconRight={
                      <div className="flex gap-2">
                        <Controller
                          name="orderDetails.insurance.currencyType"
                          control={control}
                          render={({ field: currencyField }) => (
                            <>
                              <Radio
                                id="commercial_value_currency_cad"
                                onChangeFunc={(e: any) =>
                                  currencyField.onChange(e.target.value)
                                }
                                inputName="insuranceCurrencyType"
                                value="CAD"
                                labelName={t('BookOrder.Currency_CAD')}
                                labelHtmlFor="commercial_value_currency_cad"
                                checked={currencyField.value === 'CAD'}
                              />
                              <Radio
                                id="commercial_value_currency_usd"
                                onChangeFunc={(e: any) =>
                                  currencyField.onChange(e.target.value)
                                }
                                inputName="insuranceCurrencyType"
                                value="USD"
                                labelName={t('BookOrder.Currency_USD')}
                                labelHtmlFor="commercial_value_currency_usd"
                                checked={currencyField.value === 'USD'}
                              />
                            </>
                          )}
                        />
                      </div>
                    }
                    inputName="insuranceCommercialValue"
                    placeholder={t('BookOrder.Enter_Commercial_Value')}
                    parentClassName="w-full"
                    value={field.value}
                    onChangeFunc={(e: any) => {
                      field.onChange(e.target.value);

                      if (e.target.value && fieldState.error) {
                        trigger('orderDetails.insurance.commercialValue');
                      }
                    }}
                    className={`form_control ${
                      fieldState.error
                        ? 'border border-red-500 border-solid'
                        : ''
                    }`}
                    inputType="number"
                    required
                  />
                )}
              />
              <Controller
                name="orderDetails.insurance.commodity"
                control={control}
                render={({ field, fieldState }) => (
                  <InputText
                    label="Commodity"
                    labelClassName="block mb-1.5"
                    inputName="insuranceCommodity"
                    placeholder="Enter commodity description"
                    parentClassName="w-full"
                    value={field.value}
                    onChangeFunc={(e: any) => field.onChange(e.target.value)}
                    className={`form_control ${
                      fieldState.error
                        ? 'border border-red-500 border-solid'
                        : ''
                    }`}
                  />
                )}
              />
            </div>
          </div>
        </div>

        {/* Dimensions Section - Only show for LTL classification */}
        {currentFormValues.orderDetails.classification === 'ltl' && (
          <div className="space-y-1.5">
            <div className="flex justify-between items-center mb-3">
              <h6 className="text-grayLight900 text-xs font-medium">
                {t('Common.Dimensions')}
              </h6>
              {/* Measurement Unit Selection */}
              <div className="flex justify-end">
                <div className="flex items-center justify-center gap-1.5">
                  <Controller
                    name="orderDetails.specifications.weightMeasurement"
                    control={control}
                    render={({ field }) => (
                      <>
                        <Radio
                          onChangeFunc={handleMeasurementChange(
                            MEASUREMENT.LENGTH1.value
                          )}
                          id="dimensions_lbs"
                          value={MEASUREMENT.WEIGHT1.value}
                          checked={field.value === MEASUREMENT.WEIGHT1.value}
                          labelName={t('Common.Imperial_(lbs)')}
                          labelHtmlFor="dimensions_lbs"
                          radioLabelClassName="normal-case"
                        />
                        <Radio
                          onChangeFunc={handleMeasurementChange(
                            MEASUREMENT.LENGTH2.value
                          )}
                          checked={field.value === MEASUREMENT.WEIGHT2.value}
                          value={MEASUREMENT.WEIGHT2.value}
                          id="dimensions_kgs"
                          labelName={t('Common.Metric_(kgs)')}
                          labelHtmlFor="dimensions_kgs"
                          radioLabelClassName="normal-case"
                        />
                      </>
                    )}
                  />
                </div>
              </div>
            </div>
            <div className="space-y-4">
              {/* Items Component */}
              <Items
                formData={itemsFormData}
                validForm={validForm}
                initFormData={initFormData}
                initValidForm={initValidForm}
                handlingUnitOptions={handlingUnitOptions}
                isHandlingUnitLoading={isHandlingUnitLoading}
                setFormData={setFormData}
                setValidForm={setValidForm}
                lengthMeasurement={
                  currentFormValues.orderDetails.specifications
                    .lengthMeasurement
                }
                weightMeasurement={
                  currentFormValues.orderDetails.specifications
                    .weightMeasurement
                }
                currentItem={currentItem}
                setCurrentItem={setCurrentItem}
                setIsShowVisualUnit={setIsShowVisualUnit}
                isViewQuote={false}
                isTotalWeightManuallyChanged={false}
                setTotalDimensionsWeight={mockSetTotalDimensionsWeight}
                setTotalDimensionsLinearFootage={
                  mockSetTotalDimensionsLinearFootage
                }
                validateMeasurement={validateMeasurement}
                setIsPrimaryBtnDisabled={mockSetIsPrimaryBtnDisabled}
                isLinearFootageManuallyChanged={false}
                setQuoteFormData={mockSetQuoteFormData}
                openItems={openItems}
                setOpenItems={setOpenItems}
                setTotalWeightValue={mockSetTotalWeightValue}
                setLinearFootageValue={mockSetLinearFootageValue}
                isEditQuoteFormDataChanged={mockIsEditQuoteFormDataChanged}
                detectChanges={mockDetectChanges}
                initialLinearFootage={undefined}
                shouldShowValidation={shouldShowValidation}
                resetValidationState={resetValidationState}
              />
            </div>
          </div>
        )}
      </div>
    );
  }
);

BookOrderStep3.displayName = 'BookOrderStep3';

export default BookOrderStep3;
