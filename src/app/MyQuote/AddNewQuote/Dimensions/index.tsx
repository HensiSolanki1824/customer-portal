/* eslint-disable max-lines-per-function */
import { isEqual } from 'lodash';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  LBS,
  KGS,
  HANDLING_UNIT_NUMBER,
  MEASUREMENT,
  CURRENCY,
  QUOTE_CLASSIFICATION,
} from 'src/constants/common';

import { requiredFields } from './dimensions.const';
import Items from './Items';

interface IFormData {
  totalWeight: string | number | undefined;
  linearFootage: string | number | undefined;
  classification: string | null;
  insuranceCommercialValue: string | number | undefined;
  primaryEquipmentType: any;
  insuranceCurrencyType: string;
  insuranceCommodity: string | undefined | null;
  primaryEquipmentTypeFullName: string;
  secondaryEquipmentTypeFullNames: any[];
  secondaryEquipmentTypes: any;
  urgency: string;
  dimensions: [
    {
      id: number | null;
      handlingUnit: string | null;
      handlingUnitNo: number;
      weight: number;
      itemLength: number;
      width: number;
      height: number;
      totalWeight: number;
      freightClass: number;
      isCommodity: boolean;
      isStack: boolean;
      weightMeasurement: string;
      commodityId: string | null;
      commodityName: string | null;
      sub: string | null;
      description: string | null;
    }
  ];
}

const initFormData: IFormData = {
  linearFootage: '',
  totalWeight: '',
  classification: '',
  insuranceCurrencyType: CURRENCY.CAD,
  insuranceCommodity: undefined,
  insuranceCommercialValue: '',
  primaryEquipmentType: 'V',
  primaryEquipmentTypeFullName: 'Dry Van',
  secondaryEquipmentTypes: '',
  secondaryEquipmentTypeFullNames: [],
  urgency: 'live',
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

const getInitFormData = (isCrossBorder: boolean): IFormData => ({
  ...initFormData,
  insuranceCurrencyType: isCrossBorder ? CURRENCY.USD : CURRENCY.CAD,
});

const initValidForm = {
  totalWeight: true,
  linearFootage: true,
  totalWeightMax: true,
  totalWeightMin: true,
  linearFootageMax: true,
  linearFootageMin: true,
  dimensions: [
    {
      handlingUnit: {
        required: true,
        valid: true,
      },
      handlingUnitNo: {
        required: true,
        valid: true,
      },
      weight: {
        required: true,
        valid: true,
      },
      itemLength: {
        required: true,
        valid: true,
      },
      freightClass: {
        required: true,
        valid: true,
      },
      width: {
        required: true,
        valid: true,
      },
      height: {
        required: true,
        valid: true,
      },
      totalWeight: {
        required: true,
        valid: true,
      },
      isCommodity: {
        required: true,
        valid: true,
      },
      isStack: {
        required: true,
        valid: true,
      },
      commodityId: {
        required: true,
        valid: true,
      },
      commodityName: {
        required: true,
        valid: true,
      },
      sub: {
        required: true,
        valid: true,
      },
    },
  ],
};

interface IProps {
  setQuoteFormData?: (data: any) => void;
  quoteFormData: any;
  formData: any;
  setFormData: any;
  weightMeasurement: string;
  lengthMeasurement: string;
  validateMeasurement: any;
  setValidateMeasurement: (value: any) => void;
  initValidateMeasurement: any;
  isCrossBorderOrUSA: boolean;
  setHasReturnedToPreviousStep: (value: boolean) => void;
  isLinearFootageManuallyChanged: any;
  isTotalWeightManuallyChanged: any;
  setTotalWeightValue: any;
  control: any;
  errors: any;
  setValue: any;
  watch: any;
}

const Dimensions = ({
  formData,
  setFormData,
  weightMeasurement,
  lengthMeasurement,
  validateMeasurement,
  setValidateMeasurement,
  initValidateMeasurement,
  isCrossBorderOrUSA,
  isTotalWeightManuallyChanged,
  isLinearFootageManuallyChanged,
  setTotalWeightValue,
  control,
  errors,
  setValue,
  watch,
}: IProps) => {
  const { handlingUnitOptions, isHandlingUnitLoading } = useSelector(
    (state: any) => state.basic
  );

  const [isLoading] = useState(false);
  const [isDimensionLoading, setIsDimensionLoading] = useState(true);
  const [validForm, setValidForm] = useState(initValidForm);

  const [allowHandleChecked, setAllowHandleChecked] = useState<any>(true);
  const [isTotalWeightOver, setIsTotalWeightOver] = useState<boolean>(false);
  const [isItemLengthOver, setIsItemLengthOver] = useState<boolean>(false);

  const [totalDimensionsWeight, setTotalDimensionsWeight] = useState(null);
  const [totalDimensionsLinearFootage, setTotalDimensionsLinearFootage] =
    useState<number | null>(null);

  useEffect(() => {
    console.log('Dimensions :: formData :: ', {
      isTotalWeightOver,
      isItemLengthOver,
      totalDimensionsWeight,
      totalDimensionsLinearFootage,
    });
  }, []);

  useEffect(() => {
    if (!allowHandleChecked && !isLoading) {
      setTimeout(() => {
        setAllowHandleChecked(true);
      }, 1500);
    }
  }, [allowHandleChecked, isLoading]);

  useEffect(() => {
    if (handlingUnitOptions && handlingUnitOptions.length) {
      if (formData?.dimensions && formData.dimensions.length > 0) {
        const newDataArray = [...formData.dimensions];
        newDataArray[0].handlingUnit =
          handlingUnitOptions.length > 0 && newDataArray[0].handlingUnit === '1'
            ? handlingUnitOptions[0].value
            : newDataArray[0].handlingUnit ?? '1';

        setFormData((old: any) => ({
          ...old,
          dimensions: newDataArray,
        }));
      }
    }
  }, [handlingUnitOptions]);

  useEffect(() => {
    if (!isHandlingUnitLoading) {
      setIsDimensionLoading(false);
    }
  }, [isHandlingUnitLoading]);

  useEffect(() => {
    let totalWeight: number | string = 0;
    let weightMeasurementValue = '';
    formData.dimensions.forEach((form: any) => {
      totalWeight += form.totalWeight;
      weightMeasurementValue = form.weightMeasurement;
      const maxLengthOver =
        formData?.dimensions?.[0].weightMeasurement ===
        MEASUREMENT.WEIGHT1.value
          ? LBS.ITEM_LENGTH_OVER
          : KGS.ITEM_LENGTH_OVER;

      if (form.itemLength >= maxLengthOver) {
        setIsItemLengthOver(true);
      }
    });
    totalWeight = totalWeight ? Number(totalWeight).toFixed() : '0';
    const isTotalWeightOverBool =
      weightMeasurementValue === MEASUREMENT.WEIGHT1.value
        ? parseFloat(totalWeight) >= LBS.MAX_WEIGHT
        : parseFloat(totalWeight) >= KGS.MAX_WEIGHT;
    setIsTotalWeightOver(isTotalWeightOverBool);
  }, [formData]);

  useEffect(() => {
    const form = formData?.dimensions.map((formDataField: any) => {
      formDataField.weightMeasurement = weightMeasurement;

      return formDataField;
    });

    setFormData((old: any) => ({
      ...old,
      dimensions: form,
    }));

    const validateMeasurementValue = {
      weight:
        weightMeasurement === MEASUREMENT.WEIGHT2.value
          ? KGS.WEIGHT
          : LBS.WEIGHT,
      length:
        weightMeasurement === MEASUREMENT.WEIGHT2.value
          ? KGS.LENGTH
          : LBS.LENGTH,
      width:
        weightMeasurement === MEASUREMENT.WEIGHT2.value ? KGS.WIDTH : LBS.WIDTH,
      height:
        weightMeasurement === MEASUREMENT.WEIGHT2.value
          ? KGS.HEIGHT
          : LBS.HEIGHT,
    };
    setValidateMeasurement((old: any) => ({
      ...old,
      ...validateMeasurementValue,
    }));
  }, [weightMeasurement]);

  useEffect(() => {
    setAllowHandleChecked(false);
  }, []);

  const dimensionItemHasSomeValue = (dimItem: any) => {
    const hasSomeValueAvailable = Boolean(
      dimItem.weight ||
        dimItem.totalWeight ||
        dimItem.handlingUnitNo ||
        dimItem.itemLength ||
        dimItem.width ||
        dimItem.height ||
        dimItem.freightClass ||
        (dimItem.isCommodity && (dimItem.commodityId || dimItem.sub))
    );

    return hasSomeValueAvailable;
  };

  const isValidDimensions = () => {
    let isValidForm = true;
    let validData: any = [];

    if (formData?.classification === QUOTE_CLASSIFICATION.LTL) {
      formData.dimensions?.forEach((form: any) => {
        const hasSomeValue = dimensionItemHasSomeValue(form);

        let validation = {};

        if (hasSomeValue) {
          validation = {
            ...initValidForm.dimensions?.[0],
            handlingUnit: {
              required: Boolean(form.handlingUnit),
              valid: Boolean(form.handlingUnit),
            },
            weight: {
              required: Boolean(form.weight),
              valid: Boolean(form.weight),
            },
            totalWeight: {
              required: Boolean(form.totalWeight),
              valid: form.totalWeight <= validateMeasurement.maxTotalWeight,
            },
            handlingUnitNo: {
              required: Boolean(form.handlingUnitNo),
              valid: form.handlingUnitNo <= HANDLING_UNIT_NUMBER,
            },
            itemLength: {
              required: Boolean(form.itemLength),
              valid: form.itemLength <= validateMeasurement.length,
            },
            width: {
              required: Boolean(form.width),
              valid: form.width <= validateMeasurement.width,
            },
            height: {
              required: Boolean(form.height),
              valid: form.height <= validateMeasurement.height,
            },
            freightClass: {
              required: Boolean(form.freightClass),
              valid: form.freightClass > 0,
            },
            commodityId: {
              required: form.isCommodity ? Boolean(form.commodityId) : true,
              valid: form.isCommodity ? Boolean(form.commodityId) : true,
            },
            sub: {
              required: form.isCommodity ? Boolean(form.sub) : true,
              valid: form.isCommodity ? Boolean(form.sub) : true,
            },
          };
        } else {
          validation = {
            handlingUnit: {
              required: true,
              valid: true,
            },
            handlingUnitNo: {
              required: true,
              valid: true,
            },
            weight: {
              required: true,
              valid: true,
            },
            itemLength: {
              required: true,
              valid: true,
            },
            freightClass: {
              required: true,
              valid: true,
            },
            width: {
              required: true,
              valid: true,
            },
            height: {
              required: true,
              valid: true,
            },
            totalWeight: {
              required: true,
              valid: true,
            },
            isCommodity: {
              required: true,
              valid: true,
            },
            isStack: {
              required: true,
              valid: true,
            },
            commodityId: {
              required: true,
              valid: true,
            },
            commodityName: {
              required: true,
              valid: true,
            },
            sub: {
              required: true,
              valid: true,
            },
          };
        }
        validData.push(validation);
      });

      isValidForm = validData.every((form: any) =>
        requiredFields.every(
          (requiredField) =>
            form[requiredField].required && form[requiredField].valid
        )
      );
    }

    return { isValidForm, validData };
  };

  const isFormValid = () => {
    let valid = true;
    const validFormData = {
      totalWeightMax: true,
      totalWeightMin: true,
      totalWeight: true,
      linearFootage: true,
      linearFootageMax: true,
      linearFootageMin: true,
      dimensions: [],
    };

    if (
      formData.totalWeight !== '' &&
      (formData.totalWeight || formData.totalWeight === 0)
    ) {
      if (Number(formData.totalWeight) > 100000) {
        validFormData.totalWeightMax = false;
        valid = false;
      }

      if (Number(formData.totalWeight) <= 0) {
        validFormData.totalWeightMin = false;
        valid = false;
      }
    }

    if (formData?.classification !== QUOTE_CLASSIFICATION.FTL) {
      if (
        formData.linearFootage !== '' &&
        (formData.linearFootage || formData.linearFootage === 0)
      ) {
        if (Number(formData.linearFootage) > 53) {
          validFormData.linearFootageMax = false;
          valid = false;
        }

        if (Number(formData.linearFootage) <= 0) {
          validFormData.linearFootageMin = false;
          valid = false;
        }
      }

      if (!formData.linearFootage || formData.linearFootage === '') {
        validFormData.linearFootage = false;
        valid = false;
      }
    }

    if (!formData.totalWeight) {
      validFormData.totalWeight = false;
      valid = false;
    }

    const { isValidForm } = isValidDimensions();

    return isValidForm && valid;
  };

  useEffect(() => {
    if (
      !isEqual(validateMeasurement, initValidateMeasurement) &&
      !weightMeasurement
    ) {
      isFormValid();
    }
  }, [validateMeasurement]);

  return (
    <>
      <Items
        formData={formData}
        validForm={validForm}
        initFormData={getInitFormData(isCrossBorderOrUSA)}
        initValidForm={initValidForm}
        validateMeasurement={validateMeasurement}
        lengthMeasurement={lengthMeasurement}
        weightMeasurement={weightMeasurement}
        setFormData={setFormData}
        setValidForm={setValidForm}
        isDimensionLoading={isDimensionLoading}
        isTotalWeightManuallyChanged={isTotalWeightManuallyChanged}
        setTotalDimensionsWeight={setTotalDimensionsWeight}
        setTotalWeightValue={setTotalWeightValue}
        isLinearFootageManuallyChanged={isLinearFootageManuallyChanged}
        setTotalDimensionsLinearFootage={setTotalDimensionsLinearFootage}
        control={control}
        errors={errors}
        setValue={setValue}
        watch={watch}
      />
    </>
  );
};

export default Dimensions;
