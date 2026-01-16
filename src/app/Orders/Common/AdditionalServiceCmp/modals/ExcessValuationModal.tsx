import { AlertCircle } from '@untitled-ui/icons-react/build/cjs';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { initServiceValidForm } from 'src/app/Orders/Common/AdditionalServiceCmp//additionalServices.const';
import CommonModal from 'src/components/CommonModal';
import InputText from 'src/components/InputText/InputText';
import TabButton from 'src/components/TabButton';

const ExcessValuationModal = ({
  setServicesValidForm,
  setIsDeclaredValueMore,
  isExcessValuation,
  setIsSubmitForm,
  setIsExcessValuationModalOpen,
  validServicesForm,
  setDeclaredValue,
  declaredValue,
  filterArr,
  setDeclaredValueUnit,
  declaredValueUnit,
}: any) => {
  const { t } = useTranslation();

  return (
    <CommonModal
      title={t('Orders.Excess_Valuation')}
      handleClose={() => {
        let option = document.querySelectorAll<HTMLInputElement>(
          'input[type="checkbox"][name="excess_valuation"]'
        );

        if (option?.length) {
          option[0].click();
        }
        setServicesValidForm(initServiceValidForm);
        setIsDeclaredValueMore(false);
        setIsExcessValuationModalOpen(false);
      }}
      size={'max-w-[688px]'}
      secondaryBtnText={t('Common.Cancel')}
      primaryBtnText={t('Common.Save_Changes')}
      primaryBtnOnClick={() => {
        if (validServicesForm && isExcessValuation()) {
          setIsExcessValuationModalOpen(false);
          setIsSubmitForm(true);
        }
      }}
      secondaryBtnOnClick={() => {
        let option = document.querySelectorAll<HTMLInputElement>(
          'input[type="checkbox"][name="excess_valuation"]'
        );

        if (option?.length) {
          option[0].click();
        }
        setServicesValidForm(initServiceValidForm);
        setIsExcessValuationModalOpen(false);
      }}
    >
      <div className="flex flex-col justify-center py-3">
        <div className="xxl:w-full xl:w-2/5 w-full px-4">
          <p className="text-dark m-0 p-0 font-medium pt-2 pb-2 text-xs">
            {t('Orders.Declared_Value')}
          </p>
          <div className="flex items-center">
            <div className="mb-4 w-full">
              <InputText
                inputType="number"
                inputName="declaredValue"
                required={true}
                placeholder=""
                className={`form_control ${
                  !validServicesForm.declaredValue
                    ? 'border border-red-500 border-solid'
                    : ''
                }`}
                icon={
                  !validServicesForm.declaredValue ? (
                    <AlertCircle className="absolute -translate-y-2/4 top-2/4 right-2 h-4 w-4 text-sm font-normal text-danger500" />
                  ) : null
                }
                value={declaredValue}
                shouldFormatNumber={true}
                onChangeFunc={(e) => {
                  setDeclaredValue(e.target.value);
                  setServicesValidForm((old: any) => ({
                    ...old,
                    [e.target.name]: true,
                  }));
                }}
                onFocus={() => {
                  if (declaredValue === 0) {
                    setDeclaredValue('');
                  }
                }}
                onBlur={() => {
                  if (declaredValue === '') {
                    setDeclaredValue(0);
                  }
                }}
              />
            </div>
          </div>
        </div>
        <div className="w-full py-2 xl:px-4 px-3">
          <p className="text-dark m-0 p-0 font-medium pb-2 text-xs">
            {t('Orders.Currency')}
          </p>
          <TabButton
            tabParentClassName="sms:w-fit w-full sms:mb-0 mb-2 "
            parentClassName="w-full currency-tab quoting-currency"
            activeClassName="text-grayLight900 bg-utilityGray100"
            className=""
            isTooltip={true}
            tabArray={filterArr}
            handleOnClick={(e: any) => {
              setDeclaredValueUnit(e.target.dataset.value);
            }}
            isActive={declaredValueUnit}
          />
        </div>
      </div>
    </CommonModal>
  );
};
export default ExcessValuationModal;
