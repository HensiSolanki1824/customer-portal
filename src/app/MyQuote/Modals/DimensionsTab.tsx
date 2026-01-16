import {
  Cube01,
  Trash01,
  Plus,
  Copy03,
  ChevronUp,
  ChevronDown,
} from '@untitled-ui/icons-react/build/cjs';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Controller, useFieldArray, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import ButtonCmp from 'src/components/ButtonCmp';
import InputText from 'src/components/InputText/InputText';
import Radio from 'src/components/Radio/Radio';
import SelectBox from 'src/components/SelectBox/SelectBox';
import Toggle from 'src/components/Toggle/Toggle';
import TooltipCmp from 'src/components/TooltipCmp';
import { MEASUREMENT, QUOTE_CLASSIFICATION } from 'src/constants/common';
import useAddressDetails from 'src/hooks/useAddressDetails';
import { isViewQuoteData } from 'src/redux/Quoting.slice';
import {
  calculateLinearFootage,
  formatLinearFootage,
  getCalculatedFreightClass,
  getLabelByValue,
} from 'src/utils/CommonFunctions';
import WalToast from 'src/utils/WalToast';

import { MAX_DIMENSION_LIMIT } from '../quoteDetail.const';

import VisualizeUnit from './VisualizeUnit';

const DimensionsTab = () => {
  const { t } = useTranslation();
  const isViewQuote = useSelector(isViewQuoteData);
  const { handlingUnitOptions } = useAddressDetails();

  const { control, watch, setValue, trigger, formState, getValues } =
    useFormContext();
  const { isSubmitted } = formState;
  const [currentData, setCurrentData] = useState<{
    index: number;
    data: any;
  } | null>(null);
  const isInitialMount = useRef(true);

  const {
    fields: dimensionsOptionFields,
    append: appendOption,
    remove: removeOption,
  } = useFieldArray({
    control,
    name: 'dimensions',
    keyName: 'uuid',
  });

  const weightMeasurement = watch('weightMeasurement');
  const lengthMeasurement = watch('lengthMeasurement');
  const lengthMeasurementLabel = getLabelByValue(watch('lengthMeasurement'));
  const dimensions = watch('dimensions');
  const primaryEquipmentType = watch('primaryEquipmentType');
  const classification = watch('classification');
  const [openItems, setOpenItems] = useState(
    dimensions.length === 1 ? new Set([0]) : new Set([dimensions.length - 1])
  );

  const scrollToNewDimension = useCallback((targetIndex: number) => {
    setTimeout(() => {
      const element = document.querySelector(
        `[data-dimension-index="${targetIndex}"]`
      );

      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });

        const firstInput = element.querySelector(
          'input[name="handlingUnitNo"]'
        );

        if (firstInput) {
          (firstInput as HTMLInputElement).focus();
        }
      }
    }, 400);
  }, []);

  useEffect(() => {
    const currentLinearFootage = getValues('linearFootage');

    if (
      isInitialMount.current &&
      currentLinearFootage &&
      currentLinearFootage !== ''
    ) {
      return;
    }

    const calLinearFootage =
      formatLinearFootage(
        calculateLinearFootage(
          dimensions,
          primaryEquipmentType,
          false,
          MEASUREMENT.WEIGHT1.value,
          weightMeasurement
        )
      ) || '';

    setValue('linearFootage', calLinearFootage);

    if (isSubmitted) {
      trigger('linearFootage');
    }
  }, [
    primaryEquipmentType,
    weightMeasurement,
    JSON.stringify(
      dimensions?.map((item: any) => ({
        handlingUnitNo: item.handlingUnitNo,
        width: item.width,
        height: item.height,
        itemLength: item.itemLength,
        isStack: item.isStack,
        weight: item.weight,
      }))
    ),
  ]);

  useEffect(() => {
    if (dimensions && dimensions.length > 0) {
      dimensions.forEach((dimension: any, index: number) => {
        const weight = dimension.weight;
        const length = dimension.itemLength;
        const width = dimension.width;
        const height = dimension.height;

        if (weight && length && width && height) {
          const freightData = getCalculatedFreightClass({
            itemLength: length || 0,
            width: width || 0,
            height: height || 0,
            weight: weight || 0,
            lengthUnit: lengthMeasurement,
            weightUnit: weightMeasurement,
          });

          const freightClass = freightData?.freightClass || 0;

          setValue(`dimensions.${index}.freightClass`, freightClass);

          if (isSubmitted) {
            trigger(`dimensions.${index}.freightClass`);
          }
        } else {
          setValue(`dimensions.${index}.freightClass`, 0);
        }
      });
    }
  }, [
    watch('weightMeasurement'),
    watch('lengthMeasurement'),
    JSON.stringify(
      watch('dimensions')?.map((item: any) => ({
        weight: item.weight,
        length: item.length,
        width: item.width,
        height: item.height,
      }))
    ),
  ]);

  useEffect(() => {
    const currentTotalWeight = getValues('totalWeight');

    if (
      isInitialMount.current &&
      currentTotalWeight &&
      currentTotalWeight !== ''
    ) {
      isInitialMount.current = false;

      return;
    }

    isInitialMount.current = false;

    const totalDimensionsWeight = dimensions
      ? dimensions.reduce(
          (sum: any, item: any) => +sum + (+item.totalWeight || 0),
          0
        )
      : 0;
    const calTotalWeight =
      totalDimensionsWeight > 0 ? totalDimensionsWeight.toFixed(2) : '';

    setValue('totalWeight', calTotalWeight);

    if (isSubmitted) {
      trigger('totalWeight');
    }
  }, [
    JSON.stringify(
      dimensions?.map((item: any) => ({
        totalWeight: item.totalWeight,
      }))
    ),
  ]);

  const handleOption = (onChange: any) => (e: any) => {
    onChange(e?.value);
  };

  const handleRemove = (index: number) => (e: any) => {
    e.stopPropagation();

    if (dimensionsOptionFields.length > 1) {
      removeOption(index);
    } else {
      setValue('dimensions', [
        {
          id: null,
          handlingUnit: 1,
          handlingUnitNo: 0,
          weight: 0,
          itemLength: 0,
          width: 0,
          height: 0,
          totalWeight: 0,
          isStack: false,
          description: null,
          freightClass: 0,
          itemClassForDayross: 0,
        },
      ]);
    }
  };

  const handleAdd = (e: any) => {
    e.stopPropagation();

    if (dimensionsOptionFields.length >= MAX_DIMENSION_LIMIT) {
      WalToast.error(
        t('QuotingHub.QuotingDashboard.Maximum_dimensions_limit_reached')
      );

      return;
    }

    const newOption: any = {
      id: null,
      handlingUnit: 1,
      handlingUnitNo: 0,
      weight: 0,
      itemLength: 0,
      width: 0,
      height: 0,
      totalWeight: 0,
      isStack: false,
      description: null,
      freightClass: 0,
      itemClassForDayross: 0,
    };

    const newIndex = dimensionsOptionFields.length;
    setOpenItems(new Set([newIndex]));
    appendOption(newOption);
    scrollToNewDimension(newIndex);
  };

  const handleDuplicate = (index: number) => (e: any) => {
    e.stopPropagation();

    if (dimensionsOptionFields.length >= MAX_DIMENSION_LIMIT) {
      WalToast.error(
        t('QuotingHub.QuotingDashboard.Maximum_dimensions_limit_reached')
      );

      return;
    }

    const fieldValues = watch(`dimensions.${index}`);
    const newIndex = dimensionsOptionFields.length;
    setOpenItems(new Set([newIndex]));
    appendOption({ ...fieldValues, id: null });
    scrollToNewDimension(newIndex);
  };

  const toggleDetails = (index: any) => () => {
    const newOpenItems = new Set(openItems);
    setOpenItems((prev: any) => {
      if (!prev.has(index)) {
        newOpenItems.add(index);
      } else {
        newOpenItems.delete(index);
      }

      return newOpenItems;
    });
  };

  const handleInputChange = (index: number) => (event: any) => {
    const lineItemData = watch(`dimensions.${index}`);
    const { target, type: eventType } = event;
    let { name, value, type } = target;

    // eventType  change
    // type number
    // name handlingUnitNo
    // value 1

    if (type === 'number') {
      value = value ? parseFloat(value) : eventType === 'blur' ? 0 : value;
    }

    let totalWeight = lineItemData.totalWeight;
    let weight = lineItemData.weight;
    let lineItemPerUnit = lineItemData.handlingUnitNo;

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

    setValue(`dimensions.${index}.${name}`, value);
    setValue(`dimensions.${index}.totalWeight`, totalWeight);
    setValue(
      `dimensions.${index}.weight`,
      typeof weight === 'number' && !isNaN(weight)
        ? parseFloat(weight.toFixed(2))
        : weight || 0
    );

    if (isSubmitted) {
      trigger(`dimensions.${index}.${name}`);
      trigger(`dimensions.${index}.totalWeight`);
      trigger(`dimensions.${index}.weight`);
    }
  };

  const checkFreightClass = (index: number) => (event: any) => {
    const lineItemData = watch(`dimensions.${index}`);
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
    let freightClass = lineItemData.freightClass;
    let itemClassForDayross = lineItemData.itemClassForDayross;
    let weight = lineItemData.weight;
    let itemLength = lineItemData.itemLength;
    let width = lineItemData.width;
    let height = lineItemData.height;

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
    setValue(`dimensions.${index}.${name}`, value);
    setValue(`dimensions.${index}.freightClass`, freightClass);
    setValue(`dimensions.${index}.itemClassForDayross`, itemClassForDayross);

    if (isSubmitted) {
      trigger(`dimensions.${index}.${name}`);
    }
  };

  const handleVisualizeUnit = (index: number) => (e: any) => {
    e.stopPropagation();
    setCurrentData({
      ...{ index: index, data: getValues(`dimensions.${index}`) },
    });
  };

  const handleVisualizeUnitClose = () => {
    setCurrentData(null);
  };

  const handleVisualizeUnitSubmit = (index: number, data: any) => {
    const fieldArray = ['itemLength', 'width', 'height', 'handlingUnit'];
    fieldArray.forEach((field) => {
      setValue(`dimensions.${index}.${field}`, data[field]);
    });
    handleVisualizeUnitClose();
  };

  const handleMeasurementChange = (onChange: any) => (event: any) => {
    const { value } = event.target;

    if (value === MEASUREMENT.WEIGHT1.value) {
      setValue('lengthMeasurement', MEASUREMENT.LENGTH1.value);
    } else {
      setValue('lengthMeasurement', MEASUREMENT.LENGTH2.value);
    }
    onChange(value);

    if (isSubmitted) {
      trigger();
    }
  };

  return (
    <>
      <div className="space-y-1.5 pt-4">
        <h6 className="text-grayLight900 text-xs font-medium">
          {t('QuotingHub.QuotingDashboard.Quote_Details')}
        </h6>
        <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25 flex flex-wrap gap-x-2">
          <Controller
            name="totalWeight"
            control={control}
            render={({ field: { value, onChange }, fieldState: { error } }) => (
              <InputText
                parentClassName="flex-1"
                inputWrapClass={`${
                  isViewQuote ? 'transparent-disabled-input' : ''
                }`}
                label={t('Common.Total_Weight')}
                inputName="totalWeight"
                inputType="number"
                isAllowDecimal={true}
                maxLength={6}
                placeholder={t('QuotingHub.Common.Enter_total_weight')}
                labelClassName="mb-1.5 block"
                className={`${
                  error?.message ? 'border border-red-500 border-solid' : ''
                }`}
                value={value}
                shouldFormatNumber={true}
                inputValueUnitType={weightMeasurement?.toLowerCase()}
                required
                onChangeFunc={onChange}
                isShowDisableClass={false}
                disabled={isViewQuote}
              />
            )}
          />
          {classification === QUOTE_CLASSIFICATION.LTL ||
          classification === QUOTE_CLASSIFICATION.VOLUME_LTL ? (
            <Controller
              name="linearFootage"
              control={control}
              render={({
                field: { value, onChange },
                fieldState: { error },
              }) => (
                <InputText
                  parentClassName="flex-1"
                  inputWrapClass={`${
                    isViewQuote ? 'transparent-disabled-input' : ''
                  }`}
                  label={t(
                    'QuotingHub.QuotingDashboard.Linear_Footage_(Auto-calc)'
                  )}
                  inputName="linearFootage"
                  inputType="number"
                  className={`${
                    error?.message ? 'border border-red-500 border-solid' : ''
                  }`}
                  placeholder={t('QuotingHub.Common.Enter_linear_footage')}
                  labelClassName="mb-1.5 block"
                  value={value}
                  required={classification !== QUOTE_CLASSIFICATION.FTL}
                  shouldFormatNumber={true}
                  maxLength={2}
                  onChangeFunc={onChange}
                  inputValueUnitType="ft"
                  errorText={
                    error?.message && error?.type === 'max'
                      ? error?.message
                      : ''
                  }
                  disabled={isViewQuote}
                  isShowDisableClass={false}
                />
              )}
            />
          ) : (
            false
          )}
        </div>
      </div>
      {classification === QUOTE_CLASSIFICATION.LTL ||
      classification === QUOTE_CLASSIFICATION.VOLUME_LTL ? (
        <div>
          <div className="flex justify-between items-center pb-3 pt-4 sticky top-0 bg-white z-[1]">
            <h6 className="text-grayLight900 text-xs font-medium">
              {t('Common.Dimensions')}
            </h6>
            <div className={`flex items-center justify-center gap-1.5 `}>
              <Controller
                name="weightMeasurement"
                control={control}
                render={({ field: { onChange, value } }) => (
                  <div className="flex items-center gap-3">
                    <Radio
                      onChangeFunc={handleMeasurementChange(onChange)}
                      id="lbs"
                      value={MEASUREMENT.WEIGHT1.value}
                      checked={value === MEASUREMENT.WEIGHT1.value}
                      labelName={t('Common.Imperial_(lbs)')}
                      labelHtmlFor="lbs"
                      radioLabelClassName="normal-case"
                      disabled={isViewQuote}
                      inputWrapClassName={`${
                        isViewQuote ? 'pointer-events-none' : ''
                      }`}
                    />

                    <Radio
                      onChangeFunc={handleMeasurementChange(onChange)}
                      checked={value === MEASUREMENT.WEIGHT2.value}
                      value={MEASUREMENT.WEIGHT2.value}
                      id="kgs"
                      labelName={t('Common.Metric_(kgs)')}
                      labelHtmlFor="kgs"
                      radioLabelClassName={`normal-case ${
                        isViewQuote ? 'pointer-events-none' : ''
                      }`}
                      disabled={isViewQuote}
                      inputWrapClassName={`${
                        isViewQuote ? 'pointer-events-none' : ''
                      }`}
                    />
                    <hr className="w-px h-4 bg-borderPrimary" />
                    {!isViewQuote && (
                      <ButtonCmp
                        type="submit"
                        className="btn-link-outline-primary"
                        size="none"
                        onClick={handleAdd}
                        icon={<Plus className="w-4 h-4" />}
                      >
                        {t('Common.Add_Line_Item')}
                      </ButtonCmp>
                    )}
                  </div>
                )}
              />
            </div>
          </div>
          <div className="space-y-3">
            {dimensionsOptionFields.map((item: any, index) => (
              <>
                <div
                  data-dimension-index={index}
                  key={item.uuid}
                  className="rounded-lg border border-gray100 bg-gray25 p-3 space-y-1"
                >
                  <>
                    <div className="space-y-4">
                      <div
                        className="flex justify-between items-center gap-x-2.5 cursor-pointer pb-2 border-b border-gray100"
                        onClick={toggleDetails(index)}
                      >
                        <h6 className="text-xs">
                          {t('Common.Line_Item')} {index + 1}
                        </h6>
                        <div className="flex gap-x-2">
                          {!isViewQuote && (
                            <TooltipCmp message="Duplicate">
                              <Copy03
                                className="w-4 h-4 hover:text-primary"
                                onClick={handleDuplicate(index)}
                              />
                            </TooltipCmp>
                          )}
                          <TooltipCmp message="Visualize Unit">
                            <Cube01
                              className="w-4 h-4 hover:text-primary"
                              onClick={handleVisualizeUnit(index)}
                            />
                          </TooltipCmp>

                          {!isViewQuote && (
                            <TooltipCmp message={t('Common.Delete')}>
                              <Trash01
                                className="w-4 h-4 hover:text-primary"
                                onClick={handleRemove(index)}
                              />
                            </TooltipCmp>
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
                          <Controller
                            name={`dimensions.${index}.handlingUnit`}
                            control={control}
                            render={({ field: { value, onChange } }) => (
                              <SelectBox
                                parentClassName="relative w-1/3 p-1 transparent-disabled-select"
                                label={t('Common.Handling_unit')}
                                labelClassName="form_label block mb-1.5"
                                isSearchable
                                name="handlingUnit"
                                // isLoading={isHandlingUnitLoading}
                                required={true}
                                id="handlingUnit"
                                isDisabled={isViewQuote}
                                className="form_control"
                                classComp="mt-0 !bg-white"
                                options={handlingUnitOptions}
                                onChangeFunc={handleOption(onChange)}
                                value={handlingUnitOptions.find(
                                  (handlingUnitOption: any) =>
                                    handlingUnitOption.value ===
                                      parseInt(value) || ''
                                )}
                              />
                            )}
                          />

                          <Controller
                            name={`dimensions.${index}.handlingUnitNo`}
                            control={control}
                            render={({
                              field: { value, onChange },
                              fieldState: { error },
                            }) => (
                              <InputText
                                parentClassName="relative w-1/3 p-1"
                                label={t(
                                  'QuotingHub.QuotingDashboard.№_of_handling_units'
                                )}
                                labelClassName="block mb-1.5"
                                inputType="number"
                                inputName="handlingUnitNo"
                                maxLength={3}
                                isLoading={false}
                                onChangeFunc={handleInputChange(index)}
                                onBlur={(e: any) => {
                                  if (!e.target.value) {
                                    onChange(0);
                                  }
                                }}
                                placeholder="0"
                                shouldFormatNumber={true}
                                value={value || ''}
                                inputWrapClass={`${
                                  isViewQuote
                                    ? 'transparent-disabled-input'
                                    : ''
                                }`}
                                isShowDisableClass={false}
                                disabled={isViewQuote}
                                required
                                className={`${
                                  error?.message
                                    ? 'border border-red-500 border-solid'
                                    : ''
                                }`}
                              />
                            )}
                          />

                          <Controller
                            name={`dimensions.${index}.totalWeight`}
                            control={control}
                            render={({
                              field: { value },
                              fieldState: { error },
                            }) => (
                              <InputText
                                parentClassName="relative w-1/3 p-1"
                                label={`${t(
                                  'Common.Total_Weight'
                                )} (${weightMeasurement?.toLowerCase()})`}
                                labelClassName="form_label block mb-1.5"
                                inputName="totalWeight"
                                value={value || ''}
                                isLoading={false}
                                inputType="number"
                                isAllowDecimal={true}
                                maxLength={7}
                                placeholder="0"
                                onChangeFunc={handleInputChange(index)}
                                onBlur={checkFreightClass(index)}
                                disabled={isViewQuote}
                                shouldFormatNumber={true}
                                inputValueUnitType={weightMeasurement?.toLowerCase()}
                                required
                                inputWrapClass={`${
                                  isViewQuote
                                    ? 'transparent-disabled-input'
                                    : ''
                                }`}
                                isShowDisableClass={false}
                                errorText={
                                  error?.type === 'max' ? error?.message : ''
                                }
                                className={`${
                                  error?.message
                                    ? 'border border-red-500 border-solid'
                                    : ''
                                }`}
                              />
                            )}
                          />
                        </div>
                      </div>
                    </div>
                    <div
                      className={`transition-ease-in-custom block-hidden ${
                        openItems.has(index) ? 'block-visible' : ''
                      }`}
                    >
                      <div className="flex flex-wrap -m-1 !mt-0">
                        <Controller
                          name={`dimensions.${index}.itemLength`}
                          control={control}
                          render={({
                            field: { value, onChange },
                            fieldState: { error },
                          }) => (
                            <InputText
                              parentClassName="relative w-1/3 p-1"
                              label={
                                <>
                                  {t('QuotingHub.QuotingDashboard.Length')} (
                                  {lengthMeasurementLabel?.toLowerCase()})
                                </>
                              }
                              labelClassName="form_label block mb-1.5"
                              inputType="number"
                              inputName="itemLength"
                              disabled={isViewQuote}
                              isAllowDecimal={true}
                              maxLength={4}
                              isLoading={false}
                              placeholder="0"
                              shouldFormatNumber={true}
                              inputValueUnitType={lengthMeasurementLabel?.toLowerCase()}
                              value={value || ''}
                              onChangeFunc={onChange}
                              onBlur={checkFreightClass(index)}
                              required
                              inputWrapClass={`${
                                isViewQuote ? 'transparent-disabled-input' : ''
                              }`}
                              isShowDisableClass={false}
                              errorText={
                                error?.type === 'max' ? error?.message : ''
                              }
                              className={`${
                                error?.message
                                  ? 'border border-red-500 border-solid'
                                  : ''
                              }`}
                            />
                          )}
                        />

                        <Controller
                          name={`dimensions.${index}.width`}
                          control={control}
                          render={({
                            field: { value, onChange },
                            fieldState: { error },
                          }) => (
                            <InputText
                              parentClassName="relative w-1/3 p-1"
                              label={
                                <>
                                  {t('QuotingHub.QuotingDashboard.Width')} (
                                  {lengthMeasurementLabel?.toLowerCase()})
                                </>
                              }
                              labelClassName="form_label block mb-1.5"
                              inputType="number"
                              inputName="width"
                              disabled={isViewQuote}
                              isLoading={false}
                              isAllowDecimal={true}
                              maxLength={4}
                              placeholder="0"
                              shouldFormatNumber={true}
                              inputValueUnitType={lengthMeasurementLabel?.toLowerCase()}
                              value={value || ''}
                              onChangeFunc={onChange}
                              onBlur={checkFreightClass(index)}
                              required
                              inputWrapClass={`${
                                isViewQuote ? 'transparent-disabled-input' : ''
                              }`}
                              isShowDisableClass={false}
                              errorText={
                                error?.type === 'max' ? error?.message : ''
                              }
                              className={`${
                                error?.message
                                  ? 'border border-red-500 border-solid'
                                  : ''
                              }`}
                            />
                          )}
                        />

                        <Controller
                          name={`dimensions.${index}.height`}
                          control={control}
                          render={({
                            field: { value, onChange },
                            fieldState: { error },
                          }) => (
                            <InputText
                              parentClassName="relative w-1/3 p-1"
                              label={
                                <>
                                  {t('QuotingHub.QuotingDashboard.Height')} (
                                  {lengthMeasurementLabel?.toLowerCase()})
                                </>
                              }
                              isLoading={false}
                              labelClassName="form_label block mb-1.5"
                              inputType="number"
                              inputName="height"
                              disabled={isViewQuote}
                              placeholder="0"
                              isAllowDecimal={true}
                              maxLength={4}
                              shouldFormatNumber={true}
                              inputValueUnitType={lengthMeasurementLabel?.toLowerCase()}
                              value={value || ''}
                              onChangeFunc={onChange}
                              onBlur={checkFreightClass(index)}
                              required
                              inputWrapClass={`${
                                isViewQuote ? 'transparent-disabled-input' : ''
                              }`}
                              isShowDisableClass={false}
                              errorText={
                                error?.type === 'max' ? error?.message : ''
                              }
                              className={`${
                                error?.message
                                  ? 'border border-red-500 border-solid'
                                  : ''
                              }`}
                            />
                          )}
                        />

                        <Controller
                          name={`dimensions.${index}.weight`}
                          control={control}
                          render={({
                            field: { value },
                            fieldState: { error },
                          }) => (
                            <InputText
                              parentClassName="relative w-1/3 p-1"
                              label={
                                <>
                                  {t('QuotingHub.QuotingDashboard.Unit_Weight')}{' '}
                                  (
                                  {getLabelByValue(
                                    weightMeasurement
                                  )?.toLowerCase()}
                                  )
                                </>
                              }
                              labelClassName="form_label block mb-1.5"
                              inputType="number"
                              inputName="weight"
                              disabled={isViewQuote}
                              isLoading={false}
                              isAllowDecimal={true}
                              maxLength={4}
                              placeholder="0"
                              value={value || ''}
                              shouldFormatNumber={true}
                              inputValueUnitType={getLabelByValue(
                                weightMeasurement
                              )?.toLowerCase()}
                              onChangeFunc={handleInputChange(index)}
                              onBlur={checkFreightClass(index)}
                              required
                              inputWrapClass={`${
                                isViewQuote ? 'transparent-disabled-input' : ''
                              }`}
                              isShowDisableClass={false}
                              errorText={
                                error?.type === 'max' ? error?.message : ''
                              }
                              className={`${
                                error?.message
                                  ? 'border border-red-500 border-solid'
                                  : ''
                              }`}
                            />
                          )}
                        />

                        <Controller
                          name={`dimensions.${index}.freightClass`}
                          control={control}
                          render={({
                            field: { value, onChange },
                            fieldState: { error },
                          }) => (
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
                              value={value || ''}
                              placeholder="0"
                              maxLength={3}
                              onChangeFunc={onChange}
                              shouldFormatNumber={true}
                              inputWrapClass={`${
                                isViewQuote ? 'transparent-disabled-input' : ''
                              }`}
                              isShowDisableClass={false}
                              className={`${
                                error?.message
                                  ? 'border border-red-500 border-solid'
                                  : ''
                              }`}
                            />
                          )}
                        />

                        <Controller
                          name={`dimensions.${index}.description`}
                          control={control}
                          render={({ field: { value, onChange } }) => (
                            <InputText
                              parentClassName="relative w-1/3 p-1"
                              label={t('Common.Description')}
                              labelClassName="form_label block mb-1.5"
                              inputName="description"
                              inputType="text"
                              isLoading={false}
                              placeholder={t('Orders.Enter_description')}
                              disabled={isViewQuote}
                              value={value || ''}
                              onChangeFunc={onChange}
                              inputWrapClass={`${
                                isViewQuote ? 'transparent-disabled-input' : ''
                              }`}
                              isShowDisableClass={false}
                              shouldFormatNumber={false}
                              maxLength={50}
                            />
                          )}
                        />
                      </div>

                      <div className="flex justify-between items-center mt-4 w-full">
                        <Controller
                          name={`dimensions.${index}.isStack`}
                          control={control}
                          render={({ field: { value, onChange } }) => (
                            <Toggle
                              isChecked={value}
                              // onChange={handleToggle(index)}
                              onChange={onChange}
                              labelClassName={`lg:h-[36px] h-[34px] flex items-center ${
                                isViewQuote ? 'cursor-not-allowed' : ''
                              }`}
                              switchClassName={
                                isViewQuote
                                  ? 'cursor-not-allowed'
                                  : 'cursor-pointer '
                              }
                              className={
                                isViewQuote ? 'pointer-events-none' : ''
                              }
                              name="isStack"
                              label={t('QuotingHub.Common.Do_not_stack')}
                              labelPosition="right"
                              labelTextClassName={`!text-xs ${
                                isViewQuote ? 'pointer-events-none' : ''
                              }`}
                              id={`doNotStack-${index}`}
                              isDisabled={isViewQuote}
                            />
                          )}
                        />
                      </div>
                    </div>
                  </>
                </div>
              </>
            ))}
          </div>
        </div>
      ) : null}
      {currentData && (
        <VisualizeUnit
          currentData={currentData}
          handleClose={handleVisualizeUnitClose}
          weightMeasurement={weightMeasurement}
          lengthMeasurement={lengthMeasurement}
          parentFreightClass={getValues(
            `dimensions.${currentData.index}.freightClass`
          )}
          unitArr={handlingUnitOptions}
          isFormDataHaveKey={true}
          handleVisualizeUnitSubmit={handleVisualizeUnitSubmit}
        />
      )}
    </>
  );
};

export default DimensionsTab;
