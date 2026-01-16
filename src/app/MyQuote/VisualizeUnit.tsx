import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import CommonModal from 'src/components/CommonModal';
import InputText from 'src/components/InputText/InputText';
import SelectBox from 'src/components/SelectBox/SelectBox';
import {
  getCalculatedFreightClass,
  getFormattedNumber,
  getLabelByValue,
} from 'src/utils/CommonFunctions';
import * as yup from 'yup';

import ThreeJsScene from './ThreeJsScene';

interface IProps {
  handleClose: any;
  lengthMeasurement: any;
  weightMeasurement: any;
  unitArr: any;
  currentItem: any;
  setDimensionsFormData: any;
  isFormDataHaveKey?: boolean;
  isViewQuote?: boolean;
  validateMeasurement: any;
  setIsEditQuoteDisabled?: any;
  isStatusWonOrLost?: boolean;
  parentFreightClass?: any;
}

const VisualizeUnit = ({
  handleClose,
  lengthMeasurement,
  weightMeasurement,
  unitArr,
  currentItem,
  setDimensionsFormData,
  isFormDataHaveKey = false,
  isViewQuote = false,
  validateMeasurement,
  setIsEditQuoteDisabled,
  isStatusWonOrLost = false,
  parentFreightClass,
}: IProps) => {
  const [isInitialRender, setIsInitialRender] = useState(true);
  const [isSaveDisable, setIsSaveDisable] = useState(true);
  const [totalObj, setTotalObj] = useState({
    cubicFeet: 0,
    density: 0,
    freightClass: 0,
  });
  const { t } = useTranslation();
  const validationSchema = yup.object().shape({
    handlingUnit: yup.string().required('Unit is required.'),
    totalWeight: yup.number().required('Total_weight is required.'),
    itemLength: yup
      .number()
      .required('QuotingHub.ValidationMessages.Length_is_required')
      .test('max', `Max length: ${validateMeasurement?.length}`, (value) => {
        if (!value) return true;

        return value <= validateMeasurement?.length;
      }),
    height: yup
      .number()
      .required(t('QuotingHub.ValidationMessages.Height_is_required'))
      .test('max', `Max height: ${validateMeasurement?.height}`, (value) => {
        if (!value) return true;

        return value <= validateMeasurement?.height;
      }),
    width: yup
      .number()
      .required(t('QuotingHub.ValidationMessages.Width_is_required'))
      .test('max', `Max width: ${validateMeasurement?.width}`, (value) => {
        if (!value) return true;

        return value <= validateMeasurement?.width;
      }),
  });

  const {
    handleSubmit,
    control,
    formState: { errors },
    getValues,
    watch,
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      handlingUnit: currentItem.data.handlingUnit || '',
      totalWeight: currentItem.data.totalWeight || 0,
      itemLength: currentItem.data.itemLength || '',
      height: currentItem.data.height || '',
      width: currentItem.data.width || '',
    },
  });

  useEffect(() => {
    const weight = Number(currentItem.data.weight);
    const length = Number(getValues('itemLength'));
    const width = Number(getValues('width'));
    const height = Number(getValues('height'));

    let freightClass = 0;

    if (weight && length && width && height) {
      const calculatedFreightClass = getCalculatedFreightClass({
        itemLength: length,
        width: width,
        height: height,
        weight: weight,
        lengthUnit: lengthMeasurement,
        weightUnit: weightMeasurement,
      });

      freightClass = calculatedFreightClass?.freightClass || 0;
    }

    const cubicFeet =
      (Number(getValues('itemLength')) *
        Number(getValues('width')) *
        Number(getValues('height'))) /
      1728;
    const density =
      cubicFeet > 0 ? Number(currentItem.data.weight) / cubicFeet : 0;

    setTotalObj((old: any) => ({
      ...old,
      cubicFeet: cubicFeet,
      density: density,
      freightClass: isInitialRender
        ? parentFreightClass
          ? parentFreightClass
          : freightClass
        : freightClass,
    }));

    if (isInitialRender) {
      setIsInitialRender(false);
    }
  }, [watch('itemLength'), watch('width'), watch('height')]);

  const onSubmit = async (data: any) => {
    const index = currentItem.index;

    if (isFormDataHaveKey) {
      setDimensionsFormData((oldState: any) => {
        const newState = [...oldState.dimensions]; // Create a copy of the state array
        newState[index] = {
          ...newState[index],
          ...data,
          freightClass: totalObj.freightClass,
        }; // Update the specific index

        return {
          ...oldState, // Preserve other state data
          dimensions: newState, // Update the dimension key with the modified data
        };
      });
    } else {
      setDimensionsFormData((oldState: any) => {
        const newState = [...oldState];
        newState[index] = {
          ...newState[index],
          ...data,
          freightClass: totalObj.freightClass,
        };

        return newState;
      });
    }

    if (setIsEditQuoteDisabled) {
      setIsEditQuoteDisabled(false);
    }
    handleClose();
  };

  const isFormDataChanged = () => {
    if (isSaveDisable) {
      setIsSaveDisable(false);
    }
  };

  return (
    <CommonModal
      size={'max-w-[954px]'}
      handleClose={handleClose}
      title={t('QuotingHub.QuotingDashboard.Visualize_Unit')}
      primaryBtnText={isStatusWonOrLost ? '' : t('Common.Save_Changes')}
      modalPrimaryBtnClass={isViewQuote ? 'btn_primary_disabled' : ''}
      secondaryBtnText={t('Common.Cancel')}
      secondaryBtnOnClick={handleClose}
      primaryBtnOnClick={handleSubmit(onSubmit)}
      primaryBtnDisabled={isSaveDisable}
    >
      <div className="p-5">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex md:flex-row flex-col items-center w-full"
        >
          <div className="flex flex-col gap-5 md:flex-1 md:mr-5 w-full md:mb-0 mb-5">
            <Controller
              name="handlingUnit"
              control={control}
              render={({ field: { onChange, value } }) => (
                <SelectBox
                  parentClassName="transparent-disabled-select"
                  name="handlingUnit"
                  label={t('QuotingHub.QuotingDashboard.Select_Unit')}
                  className={`form_control`}
                  labelClassName="form_label block mb-1.5"
                  id="handlingUnit"
                  size="sm"
                  options={unitArr}
                  onChangeFunc={(data: any) => {
                    onChange(data.value);
                    isFormDataChanged();
                  }}
                  isSearchable={false}
                  isDisabled={isViewQuote}
                  value={unitArr.find(
                    (handlingUnitOption: any) =>
                      handlingUnitOption.value === parseInt(value) || ''
                  )}
                  errorText={
                    errors.handlingUnit ? errors.handlingUnit.message : null
                  }
                  required={true}
                />
              )}
            />

            <Controller
              name="totalWeight"
              control={control}
              render={({ field: { onChange, value } }) => (
                <InputText
                  label={`${t('Common.Total_Weight')} (${getLabelByValue(
                    weightMeasurement
                  )?.toLowerCase()})`}
                  inputName="totalWeight"
                  placeholder={t('QuotingHub.Common.Enter_total_weight')}
                  parentClassName="flex-1"
                  className="p-2 flex-1 h-[unset]"
                  inputWrapClass={`transparent-disabled-input`}
                  isShowDisableClass={false}
                  disabled={true || isViewQuote}
                  value={value ?? 0}
                  readOnly
                  inputType="number"
                  isAllowDecimal={true}
                  maxLength={7}
                  onChangeFunc={(e: any) => {
                    onChange(e);
                  }}
                  shouldFormatNumber={true}
                  inputValueUnitType={getLabelByValue(
                    weightMeasurement
                  )?.toLowerCase()}
                  errorText={
                    errors.totalWeight ? errors.totalWeight.message : null
                  }
                  labelClassName="form_label block mb-1.5"
                />
              )}
            />

            <Controller
              name="itemLength"
              control={control}
              render={({ field: { onChange, value } }) => (
                <InputText
                  label={`${t(
                    'QuotingHub.QuotingDashboard.Length'
                  )} (${getLabelByValue(lengthMeasurement)?.toLowerCase()})`}
                  inputName="itemLength"
                  inputType="number"
                  placeholder={t('QuotingHub.QuotingDashboard.Enter_length')}
                  parentClassName="flex-1"
                  className="p-2 flex-1 h-[unset]"
                  value={value}
                  inputWrapClass={`${
                    isViewQuote ? 'transparent-disabled-input' : ''
                  }`}
                  isShowDisableClass={false}
                  disabled={isViewQuote}
                  maxLength={4}
                  isAllowDecimal={true}
                  onChangeFunc={(e: any) => {
                    onChange(e);
                    isFormDataChanged();
                  }}
                  shouldFormatNumber={true}
                  inputValueUnitType={getLabelByValue(
                    lengthMeasurement
                  )?.toLowerCase()}
                  isError={!!errors.itemLength}
                  labelClassName="form_label block mb-1.5"
                  errorText={
                    errors.itemLength
                      ? errors.itemLength.type == 'max'
                        ? errors.itemLength.message
                        : true
                      : false
                  }
                  required={true}
                />
              )}
            />

            <Controller
              name="width"
              control={control}
              render={({ field: { onChange, value } }) => (
                <InputText
                  label={`${t(
                    'QuotingHub.QuotingDashboard.Width'
                  )} (${getLabelByValue(lengthMeasurement)?.toLowerCase()})`}
                  inputName="width"
                  inputType="number"
                  placeholder={t('QuotingHub.QuotingDashboard.Enter_width')}
                  parentClassName="flex-1"
                  className="p-2 flex-1 h-[unset]"
                  value={value}
                  shouldFormatNumber={true}
                  inputWrapClass={`${
                    isViewQuote ? 'transparent-disabled-input' : ''
                  }`}
                  isAllowDecimal={true}
                  maxLength={4}
                  isShowDisableClass={false}
                  disabled={isViewQuote}
                  inputValueUnitType={getLabelByValue(
                    lengthMeasurement
                  )?.toLowerCase()}
                  onChangeFunc={(e: any) => {
                    onChange(e);
                    isFormDataChanged();
                  }}
                  isError={!!errors.width}
                  labelClassName="form_label block mb-1.5"
                  errorText={
                    errors.width
                      ? errors.width.type == 'max'
                        ? errors.width.message
                        : true
                      : false
                  }
                  required={true}
                />
              )}
            />

            <Controller
              name="height"
              control={control}
              render={({ field: { onChange, value } }) => (
                <InputText
                  label={`${t(
                    'QuotingHub.QuotingDashboard.Height'
                  )} (${getLabelByValue(lengthMeasurement)?.toLowerCase()})`}
                  inputName="height"
                  inputType="number"
                  placeholder={t('QuotingHub.QuotingDashboard.Enter_height')}
                  parentClassName="flex-1"
                  className="p-2 flex-1 h-[unset]"
                  value={value}
                  isAllowDecimal={true}
                  maxLength={4}
                  onChangeFunc={(e: any) => {
                    onChange(e);
                    isFormDataChanged();
                  }}
                  shouldFormatNumber={true}
                  inputWrapClass={`${
                    isViewQuote ? 'transparent-disabled-input' : ''
                  }`}
                  isShowDisableClass={false}
                  disabled={isViewQuote}
                  inputValueUnitType={getLabelByValue(
                    lengthMeasurement
                  )?.toLowerCase()}
                  isError={!!errors.height}
                  labelClassName="form_label block mb-1.5"
                  errorText={
                    errors.height
                      ? errors.height.type == 'max'
                        ? errors.height.message
                        : true
                      : false
                  }
                  required={true}
                />
              )}
            />
          </div>
          <div className="md:w-[50%] w-full h-auto px-5">
            <div className="md:h-full w-full">
              <Controller
                name="height"
                control={control}
                render={() => (
                  <ThreeJsScene
                    height={Number(getValues('height') ?? 0) / 10}
                    width={Number(getValues('width') ?? 0) / 10}
                    depth={Number(getValues('itemLength') ?? 0) / 10}
                  />
                )}
              />
            </div>
          </div>
        </form>
        <div className="w-full flex sm:flex-row flex-col -mx-2.5 sm:my-4">
          <div
            className={`sm:w-1/3 rounded-lg border border-borderPrimary shadow-xs px-6 py-2 text-center mx-2.5 sm:my-0 my-2 w-full`}
          >
            <h6 className="text-textSecondary text-xs font-normal mb-1">
              {t('QuotingHub.QuotingDashboard.Total_Volume_of_Shipment')}
            </h6>
            <p className="text-primary text-xs font-semibold">
              {getFormattedNumber(totalObj.cubicFeet)}{' '}
              {t('QuotingHub.QuotingDashboard.cubic_ft')}
            </p>
          </div>
          <div
            className={`sm:w-1/3 rounded-lg border border-borderPrimary shadow-xs px-6 py-2 text-center mx-2.5 sm:my-0 my-2 w-full`}
          >
            <h6 className="text-textSecondary text-xs font-normal mb-1">
              {t('QuotingHub.QuotingDashboard.Total_Density_of_Shipment')}
            </h6>
            <p className="text-primary text-xs font-semibold">
              {getFormattedNumber(totalObj.density)}{' '}
              {getLabelByValue(weightMeasurement)?.toLowerCase()}/
              {t('QuotingHub.QuotingDashboard.cubic_ft')}
            </p>
          </div>
          <div
            className={`sm:w-1/3 rounded-lg border border-borderPrimary shadow-xs px-6 py-2 text-center mx-2.5 sm:my-0 my-2 w-full`}
          >
            <h6 className="text-textSecondary text-xs font-normal mb-1">
              {t('QuotingHub.QuotingDashboard.Freight_Density_Class')}
            </h6>
            <p className="text-primary text-xs font-semibold">
              {getFormattedNumber(totalObj.freightClass)}
            </p>
          </div>
        </div>
      </div>
    </CommonModal>
  );
};

export default VisualizeUnit;
