import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import CommonModal from 'src/components/CommonModal';
import Radio from 'src/components/Radio/Radio';
import TabButton from 'src/components/TabButton';
import { KGS, LBS, MEASUREMENT } from 'src/constants/common';

import VisualizeUnit from '../VisualizeUnit';

import Items from './Items';
import DimensionLoading from './skeletons/DimensionLoading';
import { initValidForm, isValidDimension } from './validation.helpers';

interface IFormData {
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

interface IProps {
  quoteFormData: any;
  setSubmitAction: any;
  isQuoteLoading: any;
  setQuoteFormData: any;
  updateQuoteDetail: any;
  isUpdateLoading: any;
  setIsUpdateLoading: any;
  quoteId: any;
  tabArray: any;
  activeTab: any;
  setActiveTab: any;
  handlingUnitOptions: any;
  quoteData: any;
  handleClose: any;
  lengthMeasurement: any;
  setLengthMeasurement: any;
  setValidateMeasurement: any;
  validateMeasurement: any;
  validFormDetail: any;
  isViewQuote: any;
  setIsDisplayDimensionsDetail: any;
  isTotalWeightManuallyChanged: any;
  setTotalDimensionsWeight: any;
  setTotalDimensionsLinearFootage: any;
  isHandlingUnitLoading: any;
  isLinearFootageManuallyChanged: any;
  openItems: any;
  setOpenItems: any;
  setTotalWeightValue: any;
  weightMeasurement: any;
  setWeightMeasurement: any;
  setLinearFootageValue: any;
  setIsDimensionsChanged: any;
  isEditQuoteDisabled: boolean;
  setIsEditQuoteDisabled: any;
  isEditQuoteFormDataChanged: any;
  isStatusWonOrLost?: boolean;
  initialFormDataRef: any;
  isAddressOrQuoteDetailChanged?: any;
}

const DimensionTab = ({
  quoteFormData,
  setSubmitAction,
  isQuoteLoading,
  setQuoteFormData,
  updateQuoteDetail,
  isUpdateLoading,
  setIsUpdateLoading,
  quoteId,
  tabArray,
  activeTab,
  setActiveTab,
  handlingUnitOptions,
  quoteData,
  handleClose,
  lengthMeasurement,
  setLengthMeasurement,
  setValidateMeasurement,
  validateMeasurement,
  validFormDetail,
  isViewQuote = false,
  setIsDisplayDimensionsDetail = () => {},
  isTotalWeightManuallyChanged,
  setTotalDimensionsWeight,
  setTotalDimensionsLinearFootage,
  isHandlingUnitLoading,
  isLinearFootageManuallyChanged,
  openItems,
  setOpenItems,
  setTotalWeightValue,
  weightMeasurement = MEASUREMENT.WEIGHT2.value,
  setWeightMeasurement,
  setLinearFootageValue,
  setIsDimensionsChanged,
  isEditQuoteDisabled,
  setIsEditQuoteDisabled,
  isEditQuoteFormDataChanged,
  isStatusWonOrLost = false,
  initialFormDataRef,
  isAddressOrQuoteDetailChanged,
}: IProps) => {
  const [formData, setFormData] = useState<IFormData>(
    quoteFormData ?? initFormData
  );
  const [validForm, setValidForm] = useState(initValidForm);

  const [isDimensionLoading, setIsDimensionLoading] = useState(
    isQuoteLoading ?? false
  );
  const [isLoading] = useState(isQuoteLoading ?? false);
  const [isPrimaryBtnDisabled, setIsPrimaryBtnDisabled] = useState(false);

  const [currentItem, setCurrentItem] = useState<any>({
    index: null,
    data: null,
  });
  const [isShowVisualUnit, setIsShowVisualUnit] = useState(false);
  const { t } = useTranslation();

  const isFormValid = () => {
    let dimensionValidObj: any = isValidDimension(
      quoteFormData?.dimensions,
      validateMeasurement
    );

    setValidForm((old: any) => ({
      ...old,
      dimensions: dimensionValidObj?.validFormData,
    }));

    setOpenItems((prev: any) => {
      const newOpenItems = new Set(prev);

      if (
        dimensionValidObj?.invalidIndexes &&
        Array.isArray(dimensionValidObj.invalidIndexes)
      ) {
        dimensionValidObj.invalidIndexes.forEach((index: number) => {
          newOpenItems.add(index);
        });
      }

      return newOpenItems;
    });

    return dimensionValidObj?.valid;
  };

  useEffect(() => {
    const form = formData?.dimensions.map((formDataField: any) => ({
      ...formDataField,
      quoteId: quoteId,
    }));

    const hasChanged =
      JSON.stringify(form) !== JSON.stringify(quoteFormData?.dimensions);

    setQuoteFormData((old: any) => ({
      ...old,
      dimensions: form,
    }));

    if (hasChanged) {
      setIsDimensionsChanged(true);
    }

    if (!isViewQuote) {
      const detectChanges = () => {
        if (!initialFormDataRef?.current?.dimensions) {
          for (const currentDimension of form) {
            for (const key of [
              'handlingUnitNo',
              'weight',
              'itemLength',
              'width',
              'height',
              'totalWeight',
              'freightClass',
            ]) {
              if (currentDimension[key]) {
                return true;
              }
            }
          }

          return false;
        }

        const initialDimensions = initialFormDataRef.current.dimensions;
        const currentDimensions = form;

        if (initialDimensions.length !== currentDimensions.length) {
          return true;
        }

        if (initialDimensions.length === 0 && currentDimensions.length > 0) {
          return true;
        }

        for (let i = 0; i < currentDimensions.length; i++) {
          const initialDim = initialDimensions[i];
          const currentDim = currentDimensions[i];

          if (!initialDim || !currentDim) continue;

          const normalizeValue = (value: any, fieldName: string) => {
            if (value === null || value === undefined || value === '') {
              if (
                [
                  'handlingUnitNo',
                  'weight',
                  'itemLength',
                  'width',
                  'height',
                  'totalWeight',
                  'freightClass',
                ].includes(fieldName)
              ) {
                return 0;
              }

              return '';
            }

            if (
              [
                'handlingUnitNo',
                'weight',
                'itemLength',
                'width',
                'height',
                'totalWeight',
                'freightClass',
              ].includes(fieldName)
            ) {
              return Number(value) || 0;
            }

            if (['isCommodity', 'isStack'].includes(fieldName)) {
              return Boolean(value);
            }

            return String(value);
          };

          const fieldsToCompare = [
            'handlingUnit',
            'handlingUnitNo',
            'weight',
            'itemLength',
            'width',
            'height',
            'totalWeight',
            'freightClass',
            'isCommodity',
            'isStack',
            'weightMeasurement',
            'commodityId',
            'commodityName',
            'sub',
            'description',
          ];

          for (const field of fieldsToCompare) {
            const initialValue = normalizeValue(initialDim[field], field);
            const currentValue = normalizeValue(currentDim[field], field);

            if (initialValue !== currentValue) {
              return true;
            }
          }
        }

        return false;
      };

      const hasChanges = detectChanges();

      if (hasChanges && isEditQuoteDisabled) {
        setIsEditQuoteDisabled(false);
      } else if (
        !hasChanges &&
        !isEditQuoteDisabled &&
        !isAddressOrQuoteDetailChanged
      ) {
        setIsEditQuoteDisabled(true);
      }
    }
  }, [formData, isViewQuote, quoteId]);

  useEffect(() => {
    setSubmitAction((old: any) => ({
      ...old,
      isUpdateDimension: true,
    }));

    if (validFormDetail) {
      setValidForm((old: any) => ({
        ...old,
        dimensions: validFormDetail,
      }));
    }
  }, [validFormDetail]);

  useEffect(() => {
    if (!isViewQuote && initialFormDataRef?.current?.dimensions) {
      if (initialFormDataRef.current.dimensions.length === 0) {
        setIsEditQuoteDisabled(true);
      }
    }
  }, [initialFormDataRef?.current?.dimensions, isViewQuote]);

  const detectChanges = () => {
    const form = formData?.dimensions.map((formDataField: any) => ({
      ...formDataField,
      quoteId: quoteId,
    }));

    if (!initialFormDataRef?.current?.dimensions) {
      return false;
    }

    const initialDimensions = initialFormDataRef.current.dimensions;
    const currentDimensions = form;

    if (initialDimensions.length !== currentDimensions.length) {
      return true;
    }

    if (initialDimensions.length === 0 && currentDimensions.length > 0) {
      return true;
    }

    for (let i = 0; i < currentDimensions.length; i++) {
      const initialDim = initialDimensions[i];
      const currentDim = currentDimensions[i];

      if (!initialDim || !currentDim) continue;

      const normalizeValue = (value: any, fieldName: string) => {
        if (value === null || value === undefined || value === '') {
          if (
            [
              'handlingUnitNo',
              'weight',
              'itemLength',
              'width',
              'height',
              'totalWeight',
              'freightClass',
            ].includes(fieldName)
          ) {
            return 0;
          }

          return '';
        }

        if (
          [
            'handlingUnitNo',
            'weight',
            'itemLength',
            'width',
            'height',
            'totalWeight',
            'freightClass',
          ].includes(fieldName)
        ) {
          return Number(value) || 0;
        }

        if (['isCommodity', 'isStack'].includes(fieldName)) {
          return Boolean(value);
        }

        return String(value);
      };

      const fieldsToCompare = [
        'handlingUnit',
        'handlingUnitNo',
        'weight',
        'itemLength',
        'width',
        'height',
        'totalWeight',
        'freightClass',
        'isCommodity',
        'isStack',
        'weightMeasurement',
        'commodityId',
        'commodityName',
        'sub',
        'description',
      ];

      for (const field of fieldsToCompare) {
        const initialValue = normalizeValue(initialDim[field], field);
        const currentValue = normalizeValue(currentDim[field], field);

        if (initialValue !== currentValue) {
          return true;
        }
      }
    }

    return false;
  };

  useEffect(() => {
    if (!isViewQuote && initialFormDataRef?.current && formData?.dimensions) {
      const hasChanges = detectChanges();

      if (!hasChanges && !isAddressOrQuoteDetailChanged) {
        setIsEditQuoteDisabled(true);
      }
    }
  }, [initialFormDataRef?.current, quoteId, isViewQuote]);

  const handleMeasurement =
    (lengthMeasurementValue: string) => (event: any) => {
      const { value } = event.target;
      setWeightMeasurement(value);

      const form = formData?.dimensions.map((formDataField: any) => ({
        ...formDataField,
        weightMeasurement: value,
        lengthMeasurement: lengthMeasurementValue,
      }));
      setFormData((old: any) => ({
        ...old,
        dimensions: form,
      }));
      setLengthMeasurement(lengthMeasurementValue);

      if (isEditQuoteDisabled) {
        setIsEditQuoteDisabled(false);
      }

      isEditQuoteFormDataChanged(true);
    };

  useEffect(() => {
    const fetchDimensionsData = async () => {
      if (!isQuoteLoading) {
        if (quoteId) {
          const { dimensions } = quoteData;

          if (quoteFormData?.dimensions?.length) {
            for (let i = 0; i < quoteFormData?.dimensions?.length; i++) {
              setValidForm((old: any) => ({
                ...old,
                dimensions: [...old.dimensions, ...initValidForm.dimensions],
              }));
            }
          } else {
            if (dimensions) {
              for (let i = 0; i < dimensions?.length; i++) {
                setValidForm((old: any) => ({
                  ...old,
                  dimensions: [...old.dimensions, ...initValidForm.dimensions],
                }));
              }
            }
          }
          setIsDimensionLoading(false);
        } else {
          setIsDimensionLoading(false);
        }
      } else {
        setIsDimensionLoading(false);
      }
    };
    fetchDimensionsData();
  }, [isQuoteLoading]);

  useEffect(() => {
    const form = formData?.dimensions.map((formDataField: any) => ({
      ...formDataField,
      quoteId: quoteId,
      weightMeasurement: weightMeasurement,
    }));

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
    const form = formData?.dimensions.map((formDataField: any) => ({
      ...formDataField,
      quoteId: quoteId,
    }));
    setQuoteFormData((old: any) => ({
      ...old,
      dimensions: form,
    }));
  }, [activeTab]);

  const handleSubmit = () => {
    if (isViewQuote) {
      setIsEditQuoteDisabled(true);
      setIsDisplayDimensionsDetail(false);
    } else {
      if (!isFormValid()) {
        return true;
      }

      const form = formData?.dimensions.map((formDataField: any) => ({
        ...formDataField,
        quoteId: quoteId,
      }));
      setIsUpdateLoading(true);

      setQuoteFormData((old: any) => ({
        ...old,
        dimensions: form,
      }));

      if (activeTab === 'dimensions') {
        setTimeout(() => {
          updateQuoteDetail();
        }, 100);
      }
    }
  };

  return (
    <>
      <CommonModal
        title={
          isViewQuote
            ? t('QuotingHub.Common.View_Quote_Details')
            : t('QuotingHub.Common.Edit_Quote_Details')
        }
        handleClose={handleClose}
        size={' max-w-[745px] h-[85vh] '}
        primaryBtnText={
          isStatusWonOrLost
            ? ''
            : isViewQuote
            ? t('Common.Edit')
            : t('Common.Save_Changes')
        }
        secondaryBtnText={t('Common.Cancel')}
        primaryBtnDisabled={
          isLoading ||
          isUpdateLoading ||
          isDimensionLoading ||
          isPrimaryBtnDisabled ||
          isEditQuoteDisabled
        }
        primaryBtnLoading={isUpdateLoading}
        primaryBtnOnClick={handleSubmit}
        secondaryBtnOnClick={handleClose}
      >
        {isQuoteLoading || isLoading || isDimensionLoading ? (
          <div className="px-5 pb-5 space-y-4">
            <TabButton
              tabParentClassName="sticky pt-5 pb-4 top-0 bg-white z-[2] -mx-px "
              parentClassName={`w-full`}
              className={`flex-1`}
              tabArray={tabArray.filter((e: any) => e.isAllow)}
              isActive={activeTab}
              isTab={true}
              handleOnClick={(e: any) => {
                setActiveTab(e.target.dataset.value);
              }}
            />
            <DimensionLoading />
          </div>
        ) : (
          <div className="px-5 pb-5 space-y-4">
            <TabButton
              tabParentClassName="sticky pt-5 pb-4 top-0 bg-white z-[2] -mx-px "
              parentClassName={`w-full  ${
                isQuoteLoading || isLoading || isDimensionLoading
                  ? 'custom-loading'
                  : ''
              }`}
              className={`flex-1`}
              tabArray={tabArray.filter((e: any) => e.isAllow)}
              isActive={activeTab}
              isTab={true}
              handleOnClick={(e: any) => {
                setActiveTab(e.target.dataset.value);
              }}
            />

            <div>
              <div className="flex justify-between items-center mb-3">
                <h6 className="text-grayLight900 text-xs font-medium">
                  {t('Common.Dimensions')}
                </h6>
                <div className={`flex items-center justify-center gap-1.5 `}>
                  <Radio
                    onChangeFunc={handleMeasurement(MEASUREMENT.LENGTH1.value)}
                    id="lbs"
                    value={MEASUREMENT.WEIGHT1.value}
                    checked={weightMeasurement === MEASUREMENT.WEIGHT1.value}
                    labelName={t('Common.Imperial_(lbs)')}
                    labelHtmlFor="lbs"
                    radioLabelClassName="normal-case"
                    disabled={isViewQuote}
                    inputWrapClassName={`${
                      isViewQuote ? 'pointer-events-none' : ''
                    }`}
                  />

                  <Radio
                    onChangeFunc={handleMeasurement(MEASUREMENT.LENGTH2.value)}
                    checked={weightMeasurement === MEASUREMENT.WEIGHT2.value}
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
                </div>
              </div>

              {isDimensionLoading ? (
                <>
                  <div className="custom-loading bg-gray50 w-full h-[42px] rounded-[10px]"></div>
                  <div className="custom-loading bg-gray50 w-full h-[42px] rounded-lg mt-4"></div>
                </>
              ) : (
                !isDimensionLoading && (
                  <Items
                    formData={formData}
                    validForm={validForm}
                    initFormData={initFormData}
                    initValidForm={initValidForm}
                    handlingUnitOptions={handlingUnitOptions}
                    validateMeasurement={validateMeasurement}
                    lengthMeasurement={lengthMeasurement}
                    weightMeasurement={weightMeasurement}
                    setFormData={setFormData}
                    setValidForm={setValidForm}
                    currentItem={currentItem}
                    setCurrentItem={setCurrentItem}
                    setIsShowVisualUnit={setIsShowVisualUnit}
                    isViewQuote={isViewQuote}
                    isTotalWeightManuallyChanged={isTotalWeightManuallyChanged}
                    setTotalDimensionsWeight={setTotalDimensionsWeight}
                    setTotalDimensionsLinearFootage={
                      setTotalDimensionsLinearFootage
                    }
                    setIsPrimaryBtnDisabled={setIsPrimaryBtnDisabled}
                    isHandlingUnitLoading={isHandlingUnitLoading}
                    isLinearFootageManuallyChanged={
                      isLinearFootageManuallyChanged
                    }
                    setQuoteFormData={setQuoteFormData}
                    openItems={openItems}
                    setOpenItems={setOpenItems}
                    setTotalWeightValue={setTotalWeightValue}
                    setLinearFootageValue={setLinearFootageValue}
                    isEditQuoteFormDataChanged={isEditQuoteFormDataChanged}
                    detectChanges={detectChanges}
                    initialLinearFootage={
                      initialFormDataRef?.current?.addressDetail
                        ?.linearFootage || undefined
                    }
                  />
                )
              )}
            </div>
          </div>
        )}
      </CommonModal>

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
          validateMeasurement={validateMeasurement}
          isFormDataHaveKey={true}
          isViewQuote={isViewQuote}
          setIsEditQuoteDisabled={setIsEditQuoteDisabled}
          isStatusWonOrLost={isStatusWonOrLost}
          parentFreightClass={
            formData?.dimensions?.[currentItem?.index]?.freightClass
          }
        />
      )}
    </>
  );
};

export default DimensionTab;
