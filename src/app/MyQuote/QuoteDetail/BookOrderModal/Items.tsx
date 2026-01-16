import {
  Copy04,
  Plus,
  Trash01,
  ChevronDown,
  ChevronUp,
  Cube01,
} from '@untitled-ui/icons-react/build/cjs';
import React, { useEffect, useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import ButtonCmp from 'src/components/ButtonCmp';
import InputText from 'src/components/InputText/InputText';
import SelectBox from 'src/components/SelectBox/SelectBox';
import Toggle from 'src/components/Toggle/Toggle';
import TooltipCmp from 'src/components/TooltipCmp';
import {
  getLabelByValue,
  formatNumberWithCommas,
  calculateLinearFootage,
  formatLinearFootage,
  getCalculatedFreightClass,
} from 'src/utils/CommonFunctions';

import {
  addItems,
  duplicateItems,
  removeItems,
} from '../../quotingDashboard.helpers';

interface IProps {
  formData: any;
  validForm: any;
  initFormData: any;
  initValidForm: any;
  handlingUnitOptions: any;
  isHandlingUnitLoading: any;
  setFormData: any;
  setValidForm: any;
  lengthMeasurement: any;
  weightMeasurement: any;
  currentItem: any;
  setCurrentItem: any;
  setIsShowVisualUnit: any;
  isViewQuote: any;
  isTotalWeightManuallyChanged: any;
  setTotalDimensionsWeight: any;
  setTotalDimensionsLinearFootage: any;
  validateMeasurement: any;
  setIsPrimaryBtnDisabled: any;
  isLinearFootageManuallyChanged: any;
  setQuoteFormData: any;
  openItems: any;
  setOpenItems: any;
  setTotalWeightValue: any;
  setLinearFootageValue: any;
  isEditQuoteFormDataChanged: any;
  detectChanges: any;
  initialLinearFootage: any;
  shouldShowValidation?: boolean;
  resetValidationState?: () => void;
}

/* eslint-disable max-lines-per-function */
const Items = ({
  formData,
  validForm,
  initFormData,
  initValidForm,
  handlingUnitOptions,
  isHandlingUnitLoading,
  setFormData,
  setValidForm,
  lengthMeasurement,
  weightMeasurement,
  currentItem,
  setCurrentItem,
  setIsShowVisualUnit,
  isViewQuote = false,
  isTotalWeightManuallyChanged,
  setTotalDimensionsWeight,
  setTotalDimensionsLinearFootage,
  validateMeasurement,
  setIsPrimaryBtnDisabled,
  isLinearFootageManuallyChanged,
  setQuoteFormData,
  openItems,
  setOpenItems,
  setTotalWeightValue,
  setLinearFootageValue,
  isEditQuoteFormDataChanged,
  detectChanges,
  initialLinearFootage,
  shouldShowValidation = false,
  resetValidationState,
}: IProps) => {
  const isInitialMount = useRef(true);

  const [prevLengthMeasurement, setPrevLengthMeasurement] =
    useState(lengthMeasurement);
  const { t } = useTranslation();

  const addItemFunction = () => {
    addItems(
      setFormData,
      setValidForm,
      setOpenItems,
      formData,
      initFormData,
      initValidForm
    );
    isEditQuoteFormDataChanged(true);

    if (resetValidationState) {
      resetValidationState();
    }
  };

  const duplicateItemsFunction = () => {
    duplicateItems(
      formData,
      setFormData,
      validForm,
      setValidForm,
      setOpenItems,
      initFormData,
      initValidForm
    );
    isEditQuoteFormDataChanged(true);

    if (resetValidationState) {
      resetValidationState();
    }
  };

  const removeItemsFunction = (id: any) => () => {
    removeItems(
      id,
      formData,
      setFormData,
      initFormData,
      setValidForm,
      initValidForm
    );
    isEditQuoteFormDataChanged(true);

    if (resetValidationState) {
      resetValidationState();
    }
  };

  useEffect(() => {
    if (
      !isInitialMount.current &&
      formData?.dimensions?.length > 0 &&
      !isLinearFootageManuallyChanged
    ) {
      const newLinearFootage =
        formatLinearFootage(
          calculateLinearFootage(
            formData.dimensions,
            formData?.addressDetail?.primaryEquipmentType
          )
        ) || undefined;

      setQuoteFormData((old: any) => ({
        ...old,
        linearFootage: newLinearFootage,
        addressDetail: {
          ...old.addressDetail,
          linearFootage: newLinearFootage,
        },
      }));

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
    }
  }, [
    formData?.addressDetail?.primaryEquipmentType,
    JSON.stringify(
      formData?.dimensions?.map((item: any) => ({
        handlingUnitNo: item.handlingUnitNo,
        width: item.width,
        height: item.height,
        itemLength: item.itemLength,
        isStack: item.isStack,
        weight: item.weight,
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

    if (formData?.dimensions?.length > 0) {
      if (totalDimensionsWeight > 0) {
        setTotalWeightValue(totalDimensionsWeight);
      } else if (formData.totalWeight && formData.totalWeight != '') {
        setTotalWeightValue(undefined);
      }
    } else {
      if (formData.totalWeight && formData.totalWeight != '') {
        setTotalWeightValue(undefined);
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

  useEffect(() => {
    const newLinearFootage: any =
      formatLinearFootage(
        calculateLinearFootage(
          formData?.dimensions,
          formData?.addressDetail?.primaryEquipmentType
        )
      ) || undefined;

    setTotalDimensionsLinearFootage(newLinearFootage || undefined);

    if (!isLinearFootageManuallyChanged) {
      const hasChanges = detectChanges();

      if (!hasChanges) {
        setLinearFootageValue(initialLinearFootage);

        return;
      }

      if (formData?.dimensions?.length > 0) {
        if (newLinearFootage > 0) {
          setLinearFootageValue(newLinearFootage);
        } else if (formData.linearFootage && formData.linearFootage != '') {
          setLinearFootageValue(undefined);
        }
      } else {
        if (formData.linearFootage && formData.linearFootage != '') {
          setLinearFootageValue(undefined);
        }
      }
    }
  }, [
    formData?.addressDetail?.primaryEquipmentType,
    JSON.stringify(
      formData?.dimensions?.map((item: any) => ({
        handlingUnitNo: item.handlingUnitNo,
        itemLength: item.itemLength,
        width: item.width,
        height: item.height,
        isStack: item.isStack,
        weight: item.weight,
        weightMeasurement: item.weightMeasurement,
      }))
    ),
    isLinearFootageManuallyChanged,
  ]);

  useEffect(() => {
    isInitialMount.current = false;
  }, []);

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
        } else if (formData.totalWeight && formData.totalWeight != '') {
          setFormData((old: any) => ({
            ...old,
            totalWeight: undefined,
          }));
        }
      } else {
        if (formData.totalWeight && formData.totalWeight != '') {
          setFormData((old: any) => ({
            ...old,
            totalWeight: undefined,
          }));
        }
      }
    }
  }, [formData?.dimensions, isTotalWeightManuallyChanged]);

  useEffect(() => {
    const newLinearFootage: any =
      formatLinearFootage(
        calculateLinearFootage(
          formData?.dimensions,
          formData?.addressDetail?.primaryEquipmentType
        )
      ) || undefined;

    setTotalDimensionsLinearFootage(newLinearFootage || undefined);

    if (!isLinearFootageManuallyChanged) {
      if (formData?.dimensions?.length > 0) {
        if (newLinearFootage > 0) {
          setFormData((old: any) => ({
            ...old,
            linearFootage: newLinearFootage,
          }));
        } else if (formData.linearFootage && formData.linearFootage != '') {
          setFormData((old: any) => ({
            ...old,
            linearFootage: undefined,
          }));
        }
      } else {
        if (formData.linearFootage && formData.linearFootage != '') {
          setFormData((old: any) => ({
            ...old,
            linearFootage: undefined,
          }));
        }
      }
    }
  }, [
    formData?.dimensions,
    isLinearFootageManuallyChanged,
    formData?.addressDetail?.primaryEquipmentType,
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

      const newData = [...oldData];
      newData[index] = {
        ...oldData[index],
        ...commodity,
        [name]: checked,
      };

      return {
        ...old,
        dimensions: newData,
      };
    });
    isEditQuoteFormDataChanged(true);
  };

  const handleSelectChange = (index: number, name: string) => (event: any) => {
    const value = event?.value;
    setFormData((old: any) => {
      const oldData = [...old.dimensions];
      const newData = [...oldData];
      newData[index] = {
        ...oldData[index],
        [name]: value,
      };

      if (value) {
        setValidForm((oldValidFormVal: any) => {
          const oldValidData = [...oldValidFormVal.dimensions];

          oldValidData[index] = {
            ...oldValidData[index],
            [name]: {
              ...oldValidData[index][name],
              required: Boolean(newData[index][name]),
            },
          };

          return {
            ...old,
            dimensions: oldValidData,
          };
        });
      }

      return {
        ...old,
        dimensions: newData,
      };
    });
    isEditQuoteFormDataChanged(true);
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
        } else {
          totalWeight = value;
        }
        weight = value;
      } else if (name === 'handlingUnitNo') {
        if (value > 0) {
          if (totalWeight > 0) {
            weight = totalWeight / value;
          }
        } else {
          totalWeight = 0;
          weight = 0;
        }
      } else if (name === 'totalWeight') {
        if (lineItemPerUnit > 0) {
          weight = value / lineItemPerUnit;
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

      const newData = [...oldData];
      newData[index] = {
        ...oldData[index],
        [name]: value,
        totalWeight,
        weight,
      };

      if (value) {
        setValidForm((oldValidFormVal: any) => {
          const oldValidData = [...(oldValidFormVal?.dimensions ?? [])];

          oldValidData[index] = {
            ...oldValidData[index],
            [name]: {
              ...oldValidData[index][name],
              ...{
                required: Boolean(newData[index][name]),
                valid: Boolean(newData[index][name]),
              },
            },
          };

          if (name === 'weight' && value) {
            oldValidData[index] = {
              ...oldValidData[index],
              totalWeight: {
                ...oldValidData[index].totalWeight,
                required: true,
                valid: true,
              },
            };
          } else if (name === 'totalWeight' && value) {
            oldValidData[index] = {
              ...oldValidData[index],
              weight: {
                ...oldValidData[index].weight,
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
        dimensions: newData,
      };
    });

    isEditQuoteFormDataChanged(true);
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

      const freightData = getCalculatedFreightClass({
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

    const newData = [...oldData];
    newData[index] = {
      ...oldData[index],
      [name]: value,
      freightClass,
      itemClassForDayross,
    };
    setFormData((old: any) => ({
      ...old,
      dimensions: newData,
    }));
  };

  useEffect(() => {
    if (currentItem.data) {
      setIsShowVisualUnit(true);
    }
  }, [currentItem]);

  const handleUnitChange = async () => {
    const newFormData = await Promise.all(
      formData?.dimensions.map(async (form: any) => {
        let freightClass = form.freightClass;
        let itemClassForDayross = form.itemClassForDayross;
        let weight = form.weight;
        let itemLength = form.itemLength;
        let width = form.width;
        let height = form.height;

        if (weight && itemLength && width && height) {
          const freightData = getCalculatedFreightClass({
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

        return {
          ...form,
          freightClass,
          itemClassForDayross,
        };
      })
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

  const toggleDetails = (index: any) => {
    setOpenItems((prev: any) => {
      const newOpenItems = new Set(prev);

      if (newOpenItems.has(index)) {
        newOpenItems.delete(index);
      } else {
        newOpenItems.add(index);
      }

      return newOpenItems;
    });
  };

  // Helper function to check if a dimension item has validation errors
  const hasValidationErrors = (index: number) => {
    const dimensionValidation = validForm?.dimensions?.[index];
    if (!dimensionValidation) return false;

    return (
      !dimensionValidation.handlingUnit?.valid ||
      !dimensionValidation.handlingUnit?.required ||
      !dimensionValidation.handlingUnitNo?.valid ||
      !dimensionValidation.handlingUnitNo?.required ||
      !dimensionValidation.totalWeight?.valid ||
      !dimensionValidation.totalWeight?.required ||
      !dimensionValidation.itemLength?.valid ||
      !dimensionValidation.itemLength?.required ||
      !dimensionValidation.width?.valid ||
      !dimensionValidation.width?.required ||
      !dimensionValidation.height?.valid ||
      !dimensionValidation.height?.required ||
      !dimensionValidation.weight?.valid ||
      !dimensionValidation.weight?.required ||
      !dimensionValidation.freightClass?.valid ||
      !dimensionValidation.freightClass?.required
    );
  };

  // Automatically expand accordion items that have validation errors
  React.useEffect(() => {
    if (shouldShowValidation && formData?.dimensions && validForm?.dimensions) {
      setOpenItems((prev: any) => {
        const newOpenItems = new Set(prev);

        formData.dimensions.forEach((_: any, index: number) => {
          if (hasValidationErrors(index)) {
            newOpenItems.add(index);
          }
        });

        return newOpenItems;
      });
    }
  }, [shouldShowValidation, validForm, formData?.dimensions]);

  return (
    <>
      <div className="space-y-3">
        {formData?.dimensions?.length > 0 &&
          formData?.dimensions?.map((form: any, index: number) => (
            <>
              <div
                key={index}
                className="rounded-lg border border-gray100 bg-gray25 p-3 space-y-1"
              >
                <>
                  <div className="space-y-4">
                    <div
                      className={`flex justify-between items-center gap-x-2.5 cursor-pointer pb-2 border-b  border-gray100`}
                      onClick={() => toggleDetails(index)}
                    >
                      <div className="flex items-center gap-x-2">
                        <h6 className={`text-xs `}>
                          {t('Common.Add_Line_Item')} {index + 1}
                        </h6>
                      </div>
                      <div className="flex gap-x-2">
                        <TooltipCmp message="Visualize Unit">
                          <Cube01
                            className="w-4 h-4 hover:text-primary"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCurrentItem({
                                ...{ index: index, data: form },
                              });
                            }}
                          />
                        </TooltipCmp>

                        {!isViewQuote && (
                          <Trash01
                            className="w-4 h-4 hover:text-primary"
                            onClick={(e: any) => {
                              e.stopPropagation();
                              removeItemsFunction(index)();
                            }}
                          />
                        )}

                        {openItems.has(index) ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="flex flex-wrap -m-1">
                        <SelectBox
                          parentClassName="relative w-1/3 p-1 transparent-disabled-select"
                          label={t('Common.Handling_unit')}
                          labelClassName="form_label block mb-1.5"
                          isSearchable
                          name="handlingUnit"
                          isLoading={isHandlingUnitLoading}
                          id="handlingUnit"
                          isDisabled={isViewQuote}
                          className="form_control"
                          classComp="mt-0 !bg-white"
                          options={handlingUnitOptions}
                          onChangeFunc={handleSelectChange(
                            index,
                            'handlingUnit'
                          )}
                          value={handlingUnitOptions.find(
                            (handlingUnitOption: any) =>
                              handlingUnitOption.value ===
                                parseInt(form.handlingUnit) || ''
                          )}
                          errorText={
                            shouldShowValidation &&
                            validForm?.dimensions?.[index]
                              ? !validForm?.dimensions?.[index]?.handlingUnit
                                  ?.valid
                                ? true
                                : false
                              : false
                          }
                        />

                        <InputText
                          parentClassName="relative w-1/3 p-1"
                          label={t(
                            'QuotingHub.QuotingRequest.No_of_handling_units'
                          )}
                          labelClassName="block mb-1.5"
                          inputType="number"
                          inputName="handlingUnitNo"
                          maxLength={3}
                          isLoading={false}
                          className={` ${
                            shouldShowValidation &&
                            validForm?.dimensions?.[index]
                              ? !validForm?.dimensions?.[index]?.handlingUnitNo
                                  .required ||
                                !validForm?.dimensions?.[index]?.handlingUnitNo
                                  .valid
                                ? 'border border-red-500 border-solid'
                                : ''
                              : ''
                          }`}
                          placeholder="0"
                          shouldFormatNumber={true}
                          value={form.handlingUnitNo || ''}
                          onChangeFunc={(e) => {
                            handleInputChange(index)(e);
                          }}
                          inputWrapClass={`${
                            isViewQuote ? 'transparent-disabled-input' : ''
                          }`}
                          isShowDisableClass={false}
                          disabled={isViewQuote}
                          required
                        />

                        <InputText
                          parentClassName="relative w-1/3 p-1"
                          label={`${t(
                            'Common.Total_Weight'
                          )} (${getLabelByValue(
                            weightMeasurement
                          )?.toLowerCase()})`}
                          labelClassName="form_label block mb-1.5"
                          inputName="totalWeight"
                          value={form?.totalWeight || ''}
                          isLoading={false}
                          inputType="number"
                          className={`${
                            shouldShowValidation &&
                            validForm?.dimensions?.[index]
                              ? !validForm?.dimensions?.[index]?.totalWeight
                                  .required ||
                                !validForm?.dimensions?.[index]?.totalWeight
                                  .valid
                                ? 'border border-red-500 border-solid'
                                : ''
                              : ''
                          }`}
                          isAllowDecimal={true}
                          maxLength={7}
                          placeholder="0"
                          onChangeFunc={handleInputChange(index)}
                          onBlur={(e: any) => {
                            setIsPrimaryBtnDisabled(false);

                            checkFreightClass(index)(e);
                          }}
                          disabled={isViewQuote}
                          shouldFormatNumber={true}
                          inputValueUnitType={getLabelByValue(
                            weightMeasurement
                          )?.toLowerCase()}
                          errorText={
                            shouldShowValidation &&
                            validForm?.dimensions?.[index]
                              ? !validForm?.dimensions?.[index]?.totalWeight
                                  ?.valid
                                ? form?.totalWeight >
                                  validateMeasurement.maxTotalWeight
                                  ? `Max weight: ${formatNumberWithCommas(
                                      validateMeasurement.maxTotalWeight
                                    )}`
                                  : null
                                : null
                              : null
                          }
                          required
                          inputWrapClass={`${
                            isViewQuote ? 'transparent-disabled-input' : ''
                          }`}
                          isShowDisableClass={false}
                        />
                      </div>
                    </div>
                  </div>
                  <div
                    className={`transition-all duration-300 ease-in-out overflow-hidden ${
                      openItems.has(index)
                        ? 'max-h-screen opacity-100'
                        : 'max-h-0 opacity-0'
                    }`}
                  >
                    <div className="flex flex-wrap -m-1 !mt-0">
                      <InputText
                        parentClassName="relative w-1/3 p-1"
                        label={
                          <>
                            {t('QuotingHub.QuotingDashboard.Length')} (
                            {getLabelByValue(lengthMeasurement)?.toLowerCase()})
                          </>
                        }
                        labelClassName="form_label block mb-1.5"
                        inputType="number"
                        inputName="itemLength"
                        disabled={isViewQuote}
                        className={`${
                          shouldShowValidation && validForm?.dimensions?.[index]
                            ? !validForm?.dimensions?.[index]?.itemLength
                                ?.required
                              ? 'border border-red-500 border-solid'
                              : !validForm?.dimensions?.[index]?.itemLength
                                  ?.valid &&
                                'border border-red-500 border-solid'
                            : ''
                        }`}
                        isAllowDecimal={true}
                        maxLength={4}
                        isLoading={false}
                        placeholder="0"
                        shouldFormatNumber={true}
                        inputValueUnitType={getLabelByValue(
                          lengthMeasurement
                        )?.toLowerCase()}
                        value={form.itemLength || ''}
                        onChangeFunc={handleInputChange(index)}
                        onBlur={(e: any) => {
                          checkFreightClass(index)(e);
                        }}
                        required
                        inputWrapClass={`${
                          isViewQuote ? 'transparent-disabled-input' : ''
                        }`}
                        isShowDisableClass={false}
                        errorText={
                          shouldShowValidation && validForm?.dimensions?.[index]
                            ? !validForm?.dimensions?.[index]?.itemLength?.valid
                              ? form.itemLength > validateMeasurement.length
                                ? `${t('QuotingHub.Common.Max_length')}: ${
                                    validateMeasurement.length
                                  }`
                                : null
                              : null
                            : null
                        }
                      />

                      <InputText
                        parentClassName="relative w-1/3 p-1"
                        label={
                          <>
                            {t('QuotingHub.QuotingDashboard.Width')} (
                            {getLabelByValue(lengthMeasurement)?.toLowerCase()})
                          </>
                        }
                        labelClassName="form_label block mb-1.5"
                        inputType="number"
                        inputName="width"
                        disabled={isViewQuote}
                        isLoading={false}
                        className={`${
                          shouldShowValidation && validForm?.dimensions?.[index]
                            ? !validForm?.dimensions?.[index]?.width?.required
                              ? 'border border-red-500 border-solid'
                              : !validForm?.dimensions?.[index]?.width?.valid &&
                                'border border-red-500 border-solid'
                            : ''
                        }`}
                        isAllowDecimal={true}
                        maxLength={4}
                        placeholder="0"
                        shouldFormatNumber={true}
                        inputValueUnitType={getLabelByValue(
                          lengthMeasurement
                        )?.toLowerCase()}
                        value={form.width || ''}
                        onChangeFunc={handleInputChange(index)}
                        onBlur={(e: any) => {
                          checkFreightClass(index)(e);
                        }}
                        errorText={
                          shouldShowValidation && validForm?.dimensions?.[index]
                            ? !validForm?.dimensions?.[index]?.width?.valid
                              ? form.width > validateMeasurement.width
                                ? `${t('QuotingHub.Common.Max_width')}: ${
                                    validateMeasurement.width
                                  }`
                                : null
                              : null
                            : null
                        }
                        required
                        inputWrapClass={`${
                          isViewQuote ? 'transparent-disabled-input' : ''
                        }`}
                        isShowDisableClass={false}
                      />

                      <InputText
                        parentClassName="relative w-1/3 p-1"
                        label={
                          <>
                            {t('QuotingHub.QuotingDashboard.Height')} (
                            {getLabelByValue(lengthMeasurement)?.toLowerCase()})
                          </>
                        }
                        isLoading={false}
                        labelClassName="form_label block mb-1.5"
                        inputType="number"
                        inputName="height"
                        disabled={isViewQuote}
                        className={`${
                          shouldShowValidation && validForm?.dimensions?.[index]
                            ? !validForm?.dimensions?.[index]?.height?.required
                              ? 'border border-red-500 border-solid'
                              : !validForm?.dimensions?.[index]?.height
                                  ?.valid &&
                                'border border-red-500 border-solid'
                            : ''
                        }`}
                        placeholder="0"
                        isAllowDecimal={true}
                        maxLength={4}
                        shouldFormatNumber={true}
                        inputValueUnitType={getLabelByValue(
                          lengthMeasurement
                        )?.toLowerCase()}
                        value={form.height || ''}
                        onChangeFunc={handleInputChange(index)}
                        onBlur={(e: any) => {
                          checkFreightClass(index)(e);
                        }}
                        required
                        inputWrapClass={`${
                          isViewQuote ? 'transparent-disabled-input' : ''
                        }`}
                        isShowDisableClass={false}
                        errorText={
                          shouldShowValidation && validForm?.dimensions?.[index]
                            ? !validForm?.dimensions?.[index]?.height?.valid
                              ? form.height > validateMeasurement.height
                                ? `${t('QuotingHub.Common.Max_height')}: ${
                                    validateMeasurement.height
                                  }`
                                : null
                              : null
                            : null
                        }
                      />

                      <InputText
                        parentClassName="relative w-1/3 p-1"
                        label={
                          <>
                            {t('QuotingHub.QuotingDashboard.Unit_Weight')} (
                            {getLabelByValue(weightMeasurement)?.toLowerCase()})
                          </>
                        }
                        labelClassName="form_label block mb-1.5"
                        inputType="number"
                        inputName="weight"
                        disabled={isViewQuote}
                        isLoading={false}
                        className={`${
                          shouldShowValidation && validForm?.dimensions?.[index]
                            ? !validForm?.dimensions?.[index]?.weight?.required
                              ? 'border border-red-500 border-solid'
                              : !validForm?.dimensions?.[index]?.weight
                                  ?.valid &&
                                'border border-red-500 border-solid'
                            : ''
                        }`}
                        isAllowDecimal={true}
                        maxLength={4}
                        placeholder="0"
                        value={form.weight || ''}
                        shouldFormatNumber={true}
                        inputValueUnitType={getLabelByValue(
                          weightMeasurement
                        )?.toLowerCase()}
                        onChangeFunc={handleInputChange(index)}
                        onBlur={(e: any) => {
                          checkFreightClass(index)(e);
                        }}
                        required
                        inputWrapClass={`${
                          isViewQuote ? 'transparent-disabled-input' : ''
                        }`}
                        isShowDisableClass={false}
                      />

                      <InputText
                        parentClassName="relative w-1/3 p-1"
                        label={
                          <div className="flex">
                            {t('QuotingHub.Common.Freight_Class')}
                            <span
                              className={`text-red-600 ms-[2px] leading-4 text-xs `}
                            >
                              *
                            </span>
                          </div>
                        }
                        isLoading={false}
                        labelClassName="form_label block mb-1.5"
                        inputName="freightClass"
                        inputType="number"
                        disabled={isViewQuote}
                        value={form.freightClass || ''}
                        placeholder="0"
                        maxLength={3}
                        onChangeFunc={handleInputChange(index)}
                        className={`${
                          shouldShowValidation && validForm?.dimensions?.[index]
                            ? !validForm?.dimensions?.[index]?.freightClass
                                .required
                              ? 'border border-red-500 border-solid'
                              : !validForm?.dimensions?.[index]?.freightClass
                                  .valid && 'border border-red-500 border-solid'
                            : ''
                        }`}
                        shouldFormatNumber={true}
                        inputWrapClass={`${
                          isViewQuote ? 'transparent-disabled-input' : ''
                        }`}
                        isShowDisableClass={false}
                      />

                      <InputText
                        parentClassName="relative w-1/3 p-1"
                        label={t('Common.Description')}
                        labelClassName="form_label block mb-1.5"
                        inputName="description"
                        inputType="text"
                        isLoading={false}
                        placeholder={t('Orders.Enter_description')}
                        disabled={isViewQuote}
                        value={form.description || ''}
                        onChangeFunc={handleInputChange(index)}
                        onBlur={handleInputChange(index)}
                        inputWrapClass={`${
                          isViewQuote ? 'transparent-disabled-input' : ''
                        }`}
                        isShowDisableClass={false}
                        shouldFormatNumber={false}
                        maxLength={50}
                      />
                    </div>

                    <div className="flex justify-between items-center mt-4 w-full">
                      <Toggle
                        isChecked={form.isStack}
                        onChange={handleToggle(index)}
                        labelClassName={`lg:h-[36px] h-[34px] flex items-center ${
                          isViewQuote ? 'cursor-not-allowed' : ''
                        }`}
                        switchClassName={
                          isViewQuote ? 'cursor-not-allowed' : 'cursor-pointer '
                        }
                        className={isViewQuote ? 'pointer-events-none' : ''}
                        name="isStack"
                        label={t('QuotingHub.Common.Do_not_stack')}
                        labelPosition="right"
                        labelTextClassName={`!text-xs ${
                          isViewQuote ? 'pointer-events-none' : ''
                        }`}
                        id={`doNotStack-${index}`}
                        isDisabled={isViewQuote}
                      />
                    </div>
                  </div>
                </>
              </div>
            </>
          ))}
      </div>
      {!isViewQuote && (
        <div className="flex flex-wrap gap-2 mt-4">
          <ButtonCmp
            type="submit"
            className="btn-outline-primary flex-1"
            onClick={addItemFunction}
            icon={<Plus className="w-4 h-4" />}
          >
            {t('Common.Add_Line_Item')}
          </ButtonCmp>
          <ButtonCmp
            type="submit"
            className="btn_secondary_black flex-1"
            onClick={duplicateItemsFunction}
            icon={<Copy04 className="w-4 h-4" />}
          >
            {t('Common.Duplicate')}
          </ButtonCmp>
        </div>
      )}
    </>
  );
};

export default Items;
