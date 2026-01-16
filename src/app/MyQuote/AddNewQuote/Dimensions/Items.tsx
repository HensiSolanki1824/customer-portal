/* eslint-disable max-lines-per-function */
import { Container, Copy04, Trash01 } from '@untitled-ui/icons-react/build/cjs';
import React, { useEffect, useState } from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import ButtonCmp from 'src/components/ButtonCmp';
import InputText from 'src/components/InputText/InputText';
import SelectBox from 'src/components/SelectBox/SelectBox';
import Toggle from 'src/components/Toggle/Toggle';
import TooltipCmp from 'src/components/TooltipCmp';
import { RootState } from 'src/redux/store';
import {
  calculateLinearFootage,
  formatLinearFootage,
  getCalculatedFreightClass,
  getLabelByValue,
} from 'src/utils/CommonFunctions';

import VisualizeUnit from '../../VisualizeUnit';

interface IProps {
  formData: any;
  validForm: any;
  initFormData: any;
  initValidForm: any;
  isDimensionLoading: boolean;
  setFormData: (value: any) => void;
  setValidForm: (value: any) => void;
  lengthMeasurement: any;
  weightMeasurement: any;
  validateMeasurement: any;
  isTotalWeightManuallyChanged: boolean;
  setTotalDimensionsWeight: (value: any) => void;
  setTotalDimensionsLinearFootage: (value: any) => void;
  setTotalWeightValue: (value: any) => void;
  isLinearFootageManuallyChanged: boolean;
  control?: any;
  errors?: any;
  setValue?: any;
  watch?: any;
}

const Items = (props: IProps) => {
  const { handlingUnitOptions } = useSelector(
    (state: RootState) => state.basic
  );
  const [currentItem, setCurrentItem] = useState<any>({
    index: null,
    data: null,
  });
  const [isShowVisualUnit, setIsShowVisualUnit] = useState(false);
  const {
    formData,
    validForm,
    initFormData,
    initValidForm,
    isDimensionLoading,
    setFormData,
    setValidForm,
    lengthMeasurement,
    weightMeasurement,
    validateMeasurement,
    isTotalWeightManuallyChanged,
    setTotalDimensionsWeight,
    setTotalWeightValue,
    isLinearFootageManuallyChanged,
    setTotalDimensionsLinearFootage,
    control,
    errors,
    setValue,
  } = props;

  const { t } = useTranslation();

  const [prevLengthMeasurement, setPrevLengthMeasurement] =
    useState(lengthMeasurement);

  const duplicateItems = () => {
    if (formData?.dimensions?.length > 0) {
      const lastItem = formData?.dimensions[formData?.dimensions?.length - 1];

      delete lastItem?.id;

      const newDimensions = [...formData.dimensions, lastItem];

      setFormData((old: any) => ({
        ...old,
        dimensions: newDimensions,
      }));

      // Update react-hook-form values
      if (setValue) {
        setValue('dimensions', newDimensions);
      }

      const lastValidItem =
        validForm?.dimensions[formData?.dimensions?.length - 1];

      setValidForm((old: any) => ({
        ...old,
        dimensions: [...old.dimensions, lastValidItem],
      }));
    } else {
      const newDimensions = [
        ...formData.dimensions,
        ...initFormData.dimensions,
      ];

      setFormData((old: any) => ({
        ...old,
        dimensions: newDimensions,
      }));

      // Update react-hook-form values
      if (setValue) {
        setValue('dimensions', newDimensions);
      }

      setValidForm((old: any) => ({
        ...old,
        dimensions: [...old.dimensions, ...initValidForm.dimensions],
      }));
    }
  };

  const removeItems = (id: any) => () => {
    if (formData?.dimensions?.length > 1) {
      const form = formData.dimensions?.filter(
        (formDataField: any, index: number) => index !== id
      );

      setFormData((old: any) => ({
        ...old,
        dimensions: form,
      }));

      // Update react-hook-form values
      if (setValue) {
        setValue('dimensions', form);
      }
    } else {
      const newDimensions = [...initFormData.dimensions];

      setFormData((old: any) => ({
        ...old,
        dimensions: newDimensions,
      }));

      // Update react-hook-form values
      if (setValue) {
        setValue('dimensions', newDimensions);
      }

      setValidForm((old: any) => ({
        ...old,
        dimensions: [...initValidForm.dimensions],
      }));
    }
  };

  useEffect(() => {
    if (formData?.dimensions?.length > 0) {
      const newLinearFootage =
        formatLinearFootage(
          calculateLinearFootage(
            formData.dimensions,
            formData.primaryEquipmentType
          )
        ) || undefined;

      setTotalDimensionsLinearFootage(newLinearFootage);

      if (setValue) {
        setValue('linearFootage', newLinearFootage);
      }

      if (!isLinearFootageManuallyChanged) {
        setFormData((old: any) => ({
          ...old,
          linearFootage: newLinearFootage,
        }));

        if (newLinearFootage) {
          setValidForm((old: any) => ({
            ...old,
            linearFootage: true,
          }));
        }

        if (setFormData) {
          setFormData((old: any) => ({
            ...old,
            linearFootage: newLinearFootage,
          }));
        }
      }
    }
  }, [
    formData.primaryEquipmentType,
    JSON.stringify(
      formData?.dimensions?.map((item: any) => ({
        handlingUnitNo: item.handlingUnitNo,
        width: item.width,
        weight: item.weight,
        height: item.height,
        itemLength: item.itemLength,
        isStack: item.isStack,
        weightMeasurement: item.weightMeasurement,
      }))
    ),
  ]);

  useEffect(() => {
    const totalDimensionsWeight = formData?.dimensions.reduce(
      (sum: any, item: any) => +sum + (+item.totalWeight || 0),
      0
    );

    setTotalDimensionsWeight(totalDimensionsWeight || undefined);

    if (!isTotalWeightManuallyChanged) {
      if (formData?.dimensions?.length > 0) {
        if (totalDimensionsWeight > 0) {
          setFormData((old: any) => ({
            ...old,
            totalWeight: totalDimensionsWeight,
          }));

          setTotalWeightValue(totalDimensionsWeight);

          if (setValue) {
            setValue('totalWeight', totalDimensionsWeight);
          }

          setValidForm((old: any) => ({
            ...old,
            totalWeight: true,
          }));
        } else if (formData.totalWeight && formData.totalWeight != '') {
          setFormData((old: any) => ({
            ...old,
            totalWeight: undefined,
          }));

          setTotalWeightValue(undefined);

          if (setValue) {
            setValue('totalWeight', undefined);
          }
        }
      } else {
        if (formData.totalWeight && formData.totalWeight != '') {
          setFormData((old: any) => ({
            ...old,
            totalWeight: undefined,
          }));

          setTotalWeightValue(undefined);

          if (setValue) {
            setValue('totalWeight', undefined);
          }
        }
      }
    }
  }, [
    JSON.stringify(
      formData?.dimensions?.map((item: any) => ({
        weight: item.weight,
        handlingUnitNo: item.handlingUnitNo,
        totalWeight: item.totalWeight,
      }))
    ),
    isTotalWeightManuallyChanged,
  ]);

  const handleToggle = (index: number) => (event: any) => {
    const { name, checked } = event.target;
    setFormData((old: any) => {
      const oldData = [...old.dimensions];
      const commodity = {
        commodityId: oldData[index].commodityId,
        sub: oldData[index].sub,
        description: oldData[index].description,
      };

      if (name === 'isCommodity' && !checked) {
        commodity.commodityId = null;
        commodity.sub = null;
        commodity.description = null;
      }
      oldData[index] = {
        ...oldData[index],
        ...commodity,
        [name]: checked,
      };

      return {
        ...old,
        dimensions: oldData,
      };
    });
  };

  const handleSelectChange = (index: number, name: string) => (event: any) => {
    const value = event?.value;
    setFormData((old: any) => {
      const oldData = [...old.dimensions];

      oldData[index] = {
        ...oldData[index],
        [name]: value,
      };

      // Update react-hook-form values
      if (setValue) {
        setValue(`dimensions.${index}.${name}`, value);
      }

      if (value) {
        setValidForm((oldValidFormVal: any) => {
          const oldValidData = [...(oldValidFormVal.dimensions ?? [])];

          oldValidData[index] = {
            ...oldValidData[index],
            [name]: {
              ...oldValidData[index][name],
              required: Boolean(oldData[index][name]),
            },
          };

          return {
            ...oldValidFormVal,
            dimensions: oldValidData,
          };
        });
      }

      return {
        ...old,
        dimensions: oldData,
      };
    });
  };

  const handleInputChange = (index: number) => (event: any) => {
    const { target, type: eventType } = event;
    let { name, value, type } = target;

    if (type === 'number') {
      value = value ? parseFloat(value) : eventType === 'blur' ? 0 : value;
    }

    setFormData((old: any) => {
      const oldData = [...old.dimensions];

      let totalWeight = oldData[index].totalWeight;
      let weight = oldData[index].weight;
      let lineItemPerUnit = oldData[index].handlingUnitNo;

      if (
        name !== 'description' &&
        (isNaN(value) || value === null || value === undefined)
      ) {
        value = 0;
      }

      if (name === 'weight') {
        if (lineItemPerUnit > 0) {
          totalWeight = value * lineItemPerUnit;

          if (Number.isInteger(totalWeight)) {
            totalWeight = parseInt(totalWeight);
          } else {
            totalWeight = Math.floor(totalWeight * 100) / 100;
          }
        } else {
          totalWeight = value;
        }
        weight = value;
      } else if (name === 'handlingUnitNo') {
        if (value > 0) {
          if (totalWeight > 0) {
            weight = totalWeight / value;

            if (Number.isInteger(weight)) {
              weight = parseInt(weight);
            } else {
              weight = Math.floor(weight * 100) / 100;
            }
          }
        } else {
          totalWeight = 0;
          weight = 0;
        }
      } else if (name === 'totalWeight') {
        if (lineItemPerUnit > 0) {
          weight = value / lineItemPerUnit;

          if (Number.isInteger(weight)) {
            weight = parseInt(weight);
          } else {
            weight = Math.floor(weight * 100) / 100;
          }
        } else {
          weight = value;
        }
        totalWeight = value;
      }

      if (isNaN(totalWeight) || !isFinite(totalWeight)) {
        totalWeight = 0;
      }

      if (isNaN(weight) || !isFinite(weight)) {
        weight = 0;
      }

      oldData[index] = {
        ...oldData[index],
        [name]: value,
        totalWeight,
        weight,
      };

      // Update react-hook-form values
      if (setValue) {
        setValue(`dimensions.${index}.${name}`, value);
        setValue(`dimensions.${index}.totalWeight`, totalWeight);
        setValue(`dimensions.${index}.weight`, weight);
      }

      if (value) {
        setValidForm((oldValidFormVal: any) => {
          const oldValidData = [...(oldValidFormVal?.dimensions ?? [])];

          oldValidData[index] = {
            ...oldValidData[index],
            [name]: {
              ...oldValidData[index][name],
              ...{
                required: Boolean(oldData[index][name]),
                valid: Boolean(oldData[index][name]),
              },
            },
          };

          if (oldData[index].weight && oldData[index].handlingUnitNo) {
            oldValidData[index] = {
              ...oldValidData[index],
              totalWeight: {
                ...oldValidData[index].totalWeight,
                required: true,
                valid: true,
              },
            };
          }

          return {
            ...oldValidFormVal,
            dimensions: oldValidData,
          };
        });
      }

      return {
        ...old,
        dimensions: oldData,
      };
    });
  };

  const checkFreightClass = (index: number) => async (event: any) => {
    const { target, type: eventType } = event;
    let { name, value, type } = target;
    value =
      type === 'number'
        ? value
          ? parseFloat(value)
          : eventType === 'blur'
          ? 0
          : value
        : value;

    const oldData = [...formData.dimensions];
    let freightClass = oldData[index].freightClass;
    let itemClassForDayross = oldData[index].itemClassForDayross;
    let weight = oldData[index].weight;
    let itemLength = oldData[index].itemLength;
    let width = oldData[index].width;
    let height = oldData[index].height;

    if (weight && itemLength && width && height) {
      setValidForm((oldValidFormVal: any) => {
        const oldValidData = [...(oldValidFormVal?.dimensions ?? [])];
        oldValidData[index] = {
          ...oldValidData[index],
          freightClass: {
            ...oldValidData[index].freightClass,
            required: true,
            valid: true,
          },
        };

        return {
          ...oldValidFormVal,
          dimensions: oldValidData,
        };
      });

      let freightData = getCalculatedFreightClass({
        itemLength: itemLength || 0,
        width: width || 0,
        height: height || 0,
        weight: weight || 0,
        lengthUnit: lengthMeasurement,
        weightUnit: weightMeasurement,
      });

      freightClass = freightData?.freightClass;
      itemClassForDayross = freightData?.itemClassForDayross;
    } else {
      freightClass = 0;
    }

    oldData[index] = {
      ...oldData[index],
      [name]: value,
      freightClass,
      itemClassForDayross,
    };

    // Update react-hook-form values
    if (setValue) {
      setValue(`dimensions.${index}.${name}`, value);
      setValue(`dimensions.${index}.freightClass`, freightClass);
      setValue(`dimensions.${index}.itemClassForDayross`, itemClassForDayross);
    }

    setFormData((old: any) => ({
      ...old,
      dimensions: oldData,
    }));
  };

  useEffect(() => {
    if (currentItem.data) {
      setIsShowVisualUnit(true);
    }
  }, [currentItem]);

  const handleUnitChange = async () => {
    const newFormData = formData?.dimensions.map(
      async (form: any, index: number) => {
        const oldData = [...formData.dimensions];
        let freightClass = form.freightClass;
        let itemClassForDayross = form.itemClassForDayross;
        let weight = form.weight;
        let itemLength = form.itemLength;
        let width = form.width;
        let height = form.height;

        if (weight && itemLength && width && height) {
          let freightData = getCalculatedFreightClass({
            itemLength: itemLength || 0,
            width: width || 0,
            height: height || 0,
            weight: weight || 0,
            lengthUnit: lengthMeasurement,
            weightUnit: weightMeasurement,
          });
          freightClass = freightData?.freightClass;
          itemClassForDayross = freightData?.itemClassForDayross;
        } else {
          freightClass = 0;
        }

        oldData[index] = {
          ...oldData[index],
          freightClass,
          itemClassForDayross,
        };

        return oldData[index];
      }
    );

    setFormData((old: any) => ({
      ...old,
      dimensions: newFormData,
    }));
  };

  useEffect(() => {
    if (prevLengthMeasurement !== lengthMeasurement) handleUnitChange();
    setPrevLengthMeasurement(lengthMeasurement);
  }, [lengthMeasurement]);

  return (
    <>
      {formData.dimensions?.map((form: any, index: number) => (
        <div key={index} className="stepper-content-container">
          <div className="stepper-lable-wrap flex">
            <label className="stepper-label-common">
              Line Item {index + 1}
            </label>
          </div>
          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex-wrap items-center gap-3 grid grid-cols-4">
                <Controller
                  name={`dimensions.${index}.handlingUnit`}
                  control={control}
                  render={({ field }) => (
                    <SelectBox
                      placeholder="Pallet"
                      label={t('Common.Handling_unit')}
                      labelClassName="form_label mb-1.5 block text-[12px] leading-[18px] font-medium text-gray-700"
                      isSearchable
                      name="handlingUnit"
                      id="handlingUnit"
                      className="form_control"
                      menuPlaceOption="auto"
                      menuPosition="fixed"
                      classComp={`mt-0`}
                      options={handlingUnitOptions}
                      onChangeFunc={(event: any) => {
                        field.onChange(event?.value);
                        handleSelectChange(index, 'handlingUnit')(event);
                      }}
                      value={handlingUnitOptions.find(
                        (handlingUnitOption: any) =>
                          handlingUnitOption.value == (field.value || '1')
                      )}
                      isLoading={isDimensionLoading}
                      isError={!!errors?.dimensions?.[index]?.handlingUnit}
                    />
                  )}
                />

                <Controller
                  name={`dimensions.${index}.handlingUnitNo`}
                  control={control}
                  render={({ field }) => (
                    <InputText
                      placeholder="Nº of HU"
                      labelClassName="block mb-1.5 text-[12px] leading-[18px] font-medium text-gray-700"
                      label="№ of HU*"
                      required
                      inputType="number"
                      inputName="handlingUnitNo"
                      isError={!!errors?.dimensions?.[index]?.handlingUnitNo}
                      shouldFormatNumber={true}
                      value={field.value || ''}
                      maxLength={3}
                      onChangeFunc={(e: any) => {
                        field.onChange(e.target.value);
                        handleInputChange(index)(e);
                      }}
                      onBlur={(e: any) => {
                        field.onBlur();
                        handleInputChange(index)(e);
                      }}
                    />
                  )}
                />

                <Controller
                  name={`dimensions.${index}.freightClass`}
                  control={control}
                  render={({ field }) => (
                    <InputText
                      placeholder="FC"
                      label="FC"
                      labelClassName="block mb-1.5 text-[12px] leading-[18px] font-medium text-gray-700"
                      inputName="freightClass"
                      inputType="number"
                      value={field.value || ''}
                      maxLength={3}
                      onChangeFunc={(e: any) => {
                        field.onChange(e.target.value);
                        handleInputChange(index)(e);
                      }}
                      shouldFormatNumber={true}
                      isError={!!errors?.dimensions?.[index]?.freightClass}
                    />
                  )}
                />

                <Controller
                  name={`dimensions.${index}.itemLength`}
                  control={control}
                  render={({ field }) => (
                    <InputText
                      placeholder={`Length (${getLabelByValue(
                        lengthMeasurement
                      )?.toLowerCase()})`}
                      label={`${t(
                        'QuotingHub.QuotingDashboard.Length'
                      )} (${getLabelByValue(
                        lengthMeasurement
                      )?.toLowerCase()})`}
                      labelClassName="block mb-1.5 text-[12px] leading-[18px] font-medium text-gray-700"
                      required
                      inputType="number"
                      inputName="itemLength"
                      shouldFormatNumber={true}
                      inputValueUnitType={getLabelByValue(
                        lengthMeasurement
                      )?.toLowerCase()}
                      value={field.value || ''}
                      onBlur={(e: any) => {
                        field.onBlur();
                        checkFreightClass(index)(e);
                      }}
                      isAllowDecimal={true}
                      maxLength={4}
                      onChangeFunc={(e: any) => {
                        field.onChange(e.target.value);
                        handleInputChange(index)(e);
                      }}
                      isError={!!errors?.dimensions?.[index]?.itemLength}
                    />
                  )}
                />
              </div>
              <div className="flex-wrap items-center gap-3 grid grid-cols-4">
                <Controller
                  name={`dimensions.${index}.width`}
                  control={control}
                  render={({ field }) => (
                    <InputText
                      placeholder={`Width (${getLabelByValue(
                        lengthMeasurement
                      )?.toLowerCase()})`}
                      labelClassName="block mb-1.5 text-[12px] leading-[18px] font-medium text-gray-700"
                      required
                      inputType="number"
                      label={`${t(
                        'QuotingHub.QuotingDashboard.Width'
                      )} (${getLabelByValue(
                        lengthMeasurement
                      )?.toLowerCase()})`}
                      inputName="width"
                      isError={!!errors?.dimensions?.[index]?.width}
                      shouldFormatNumber={true}
                      inputValueUnitType={getLabelByValue(
                        lengthMeasurement
                      )?.toLowerCase()}
                      value={field.value || ''}
                      isAllowDecimal={true}
                      maxLength={4}
                      onChangeFunc={(e: any) => {
                        field.onChange(e.target.value);
                        handleInputChange(index)(e);
                      }}
                      onBlur={(e: any) => {
                        field.onBlur();
                        checkFreightClass(index)(e);
                      }}
                    />
                  )}
                />

                <Controller
                  name={`dimensions.${index}.height`}
                  control={control}
                  render={({ field }) => (
                    <InputText
                      placeholder={`Height (${getLabelByValue(
                        lengthMeasurement
                      )?.toLowerCase()})`}
                      label={`${t(
                        'QuotingHub.QuotingDashboard.Height'
                      )} (${getLabelByValue(
                        lengthMeasurement
                      )?.toLowerCase()})`}
                      labelClassName="block mb-1.5 text-[12px] leading-[18px] font-medium text-gray-700"
                      required
                      inputType="number"
                      inputName="height"
                      isError={!!errors?.dimensions?.[index]?.height}
                      shouldFormatNumber={true}
                      inputValueUnitType={getLabelByValue(
                        lengthMeasurement
                      )?.toLowerCase()}
                      value={field.value || ''}
                      isAllowDecimal={true}
                      maxLength={4}
                      onChangeFunc={(e: any) => {
                        field.onChange(e.target.value);
                        handleInputChange(index)(e);
                      }}
                      onBlur={(e: any) => {
                        field.onBlur();
                        checkFreightClass(index)(e);
                      }}
                    />
                  )}
                />

                <Controller
                  name={`dimensions.${index}.weight`}
                  control={control}
                  render={({ field }) => (
                    <InputText
                      placeholder={`Unit weight (${getLabelByValue(
                        weightMeasurement
                      )?.toLowerCase()})`}
                      label={`${t(
                        'QuotingHub.QuotingDashboard.Unit_Weight'
                      )} (${getLabelByValue(
                        weightMeasurement
                      )?.toLowerCase()})`}
                      labelClassName="block mb-1.5 text-[12px] leading-[18px] font-medium text-gray-700"
                      required
                      inputType="number"
                      inputName="weight"
                      value={field.value || ''}
                      shouldFormatNumber={true}
                      inputValueUnitType={getLabelByValue(
                        weightMeasurement
                      )?.toLowerCase()}
                      isAllowDecimal={true}
                      maxLength={4}
                      onChangeFunc={(e: any) => {
                        field.onChange(e.target.value);
                        handleInputChange(index)(e);
                      }}
                      onBlur={(e: any) => {
                        field.onBlur();
                        checkFreightClass(index)(e);
                      }}
                      isError={!!errors?.dimensions?.[index]?.weight}
                    />
                  )}
                />

                <Controller
                  name={`dimensions.${index}.totalWeight`}
                  control={control}
                  render={({ field }) => (
                    <InputText
                      placeholder={`Total weight (${getLabelByValue(
                        weightMeasurement
                      )?.toLowerCase()})`}
                      label={`${t('Common.Total_Weight')} (${getLabelByValue(
                        weightMeasurement
                      )?.toLowerCase()})`}
                      labelClassName="block mb-1.5 text-[12px] leading-[18px] font-medium text-gray-700"
                      inputName="totalWeight"
                      value={field.value || ''}
                      isAllowDecimal={true}
                      maxLength={7}
                      onChangeFunc={(e: any) => {
                        field.onChange(e.target.value);
                        handleInputChange(index)(e);
                      }}
                      onBlur={(e: any) => {
                        field.onBlur();
                        checkFreightClass(index)(e);
                      }}
                      inputType="number"
                      shouldFormatNumber={true}
                      inputValueUnitType={getLabelByValue(
                        weightMeasurement
                      )?.toLowerCase()}
                      required={true}
                      isError={
                        !field.value && !!errors?.dimensions?.[index]?.weight
                      }
                    />
                  )}
                />
              </div>
              <div className="flex-wrap items-center gap-3 grid grid-cols-2 w-full">
                <Controller
                  name={`dimensions.${index}.description`}
                  control={control}
                  render={({ field }) => (
                    <InputText
                      placeholder="Enter description"
                      label={t('Common.Description')}
                      labelClassName="block mb-1.5 text-[12px] leading-[18px] font-medium text-gray-700"
                      inputName="description"
                      inputType="text"
                      value={field.value || ''}
                      onChangeFunc={(e: any) => {
                        field.onChange(e.target.value);
                        handleInputChange(index)(e);
                      }}
                      onBlur={(e: any) => {
                        field.onBlur();
                        handleInputChange(index)(e);
                      }}
                      shouldFormatNumber={false}
                      maxLength={50}
                    />
                  )}
                />
                <Controller
                  name={`dimensions.${index}.unitPrice`}
                  control={control}
                  render={({ field }) => (
                    <InputText
                      placeholder="Enter unit price"
                      label="Unit Price"
                      labelClassName="block mb-1.5 text-[12px] leading-[18px] font-medium text-gray-700"
                      inputName="unitPrice"
                      inputType="number"
                      value={field.value || ''}
                      onChangeFunc={(e: any) => {
                        field.onChange(e.target.value);
                        handleInputChange(index)(e);
                      }}
                      onBlur={(e: any) => {
                        field.onBlur();
                        handleInputChange(index)(e);
                      }}
                      shouldFormatNumber={true}
                      maxLength={50}
                    />
                  )}
                />
              </div>
            </div>
            {/* Row 4 - Actions */}
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-normal text-gray500">
                    Do Not Stack
                  </label>
                  <Controller
                    name={`dimensions.${index}.isStack`}
                    control={control}
                    render={({ field }) => (
                      <Toggle
                        isChecked={field.value}
                        onChange={(e: any) => {
                          field.onChange(e.target.checked);
                          handleToggle(index)(e);
                        }}
                        labelClassName="h-[32px] flex items-center"
                        name="isStack"
                      />
                    )}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-xs font-normal text-gray500">
                    F.D.A
                  </label>
                  <Controller
                    name={`dimensions.${index}.isFDA`}
                    control={control}
                    render={({ field }) => (
                      <Toggle
                        isChecked={field.value}
                        onChange={(e: any) => {
                          field.onChange(e.target.checked);
                          handleToggle(index)(e);
                        }}
                        labelClassName="h-[32px] flex items-center"
                        name="isFDA"
                      />
                    )}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <TooltipCmp message="Copy">
                  <ButtonCmp
                    className="btn_secondary_black"
                    size="square-md"
                    onClick={duplicateItems}
                    icon={<Copy04 className="w-4 h-4 text-gray-600" />}
                  >
                    <></>
                  </ButtonCmp>
                </TooltipCmp>

                <TooltipCmp message="Visualize Unit">
                  <ButtonCmp
                    className="btn_secondary_black"
                    size="square-md"
                    onClick={() => {
                      setCurrentItem({ ...{ index: index, data: form } });
                    }}
                    icon={<Container className="w-4 h-4 text-gray-600" />}
                  >
                    <></>
                  </ButtonCmp>
                </TooltipCmp>

                <TooltipCmp message="Delete">
                  <ButtonCmp
                    className="btn_secondary_black"
                    size="square-md"
                    onClick={removeItems(index)}
                    icon={<Trash01 className="w-4 h-4 text-gray-600" />}
                  >
                    <></>
                  </ButtonCmp>
                </TooltipCmp>
              </div>
            </div>

            {Boolean(form.isCommodity) && (
              <div className="flex gap-4">
                <div className="w-1/3 relative">
                  <Controller
                    name={`dimensions.${index}.commodityId`}
                    control={control}
                    render={() => (
                      <div
                        className={`bg-white py-2 pl-5 px-3 leading-none border rounded-full border-borderDark`}
                      >
                        <label className="text-[12px] block">
                          {t('QuotingHub.QuotingAnalytics.NMFC_Class')} *
                        </label>
                        <input
                          readOnly
                          type="text"
                          name="commodityId"
                          placeholder={t('Common.Select')}
                          value={form.commodityName || ''}
                          className="w-full text-sm focus:ring-0 focus:shadow-none text-blue800"
                        />
                      </div>
                    )}
                  />
                </div>
                <div className="w-1/3 relative">
                  <Controller
                    name={`dimensions.${index}.sub`}
                    control={control}
                    render={({ field }) => (
                      <div
                        className={`bg-white py-2 pl-5 px-3 leading-none border rounded-full border-borderDark`}
                      >
                        <label className="text-[12px] block">Sub *</label>
                        <input
                          type="text"
                          name="sub"
                          placeholder={t('Common.Enter_here')}
                          value={field.value || ''}
                          onChange={(e: any) => {
                            field.onChange(e.target.value);
                            handleInputChange(index)(e);
                          }}
                          className="w-full text-sm focus:ring-0 focus:shadow-none text-blue800"
                        />
                      </div>
                    )}
                  />
                </div>
                <div className="w-1/3 relative">
                  <Controller
                    name={`dimensions.${index}.description`}
                    control={control}
                    render={({ field }) => (
                      <div
                        className={`bg-white py-2 pl-5 px-3 leading-none border rounded-full border-borderDark`}
                      >
                        <label className="text-[12px] block">
                          {t('Common.Description')}
                        </label>
                        <input
                          type="text"
                          name="description"
                          placeholder={t('Common.Enter_here')}
                          value={field.value || ''}
                          onChange={(e: any) => {
                            field.onChange(e.target.value);
                            handleInputChange(index)(e);
                          }}
                          className="w-full text-sm focus:ring-0 focus:shadow-none text-blue800"
                        />
                      </div>
                    )}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
      {isShowVisualUnit && currentItem && (
        <VisualizeUnit
          setDimensionsFormData={setFormData}
          currentItem={currentItem}
          unitArr={handlingUnitOptions}
          handleClose={() => {
            setIsShowVisualUnit(false);
            setCurrentItem({ index: null, data: null });
          }}
          weightMeasurement={weightMeasurement}
          lengthMeasurement={lengthMeasurement}
          isFormDataHaveKey={true}
          validateMeasurement={validateMeasurement}
          parentFreightClass={
            formData?.dimensions?.[currentItem?.index]?.freightClass
          }
        />
      )}
    </>
  );
};

export default Items;
