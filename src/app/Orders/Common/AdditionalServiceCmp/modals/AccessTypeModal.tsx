import { SearchLg } from '@untitled-ui/icons-react/build/cjs';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { initServiceValidForm } from 'src/app/Orders/Common/AdditionalServiceCmp/additionalServices.const';
import CommonModal from 'src/components/CommonModal';
import InputText from 'src/components/InputText/InputText';
import Radio from 'src/components/Radio/Radio';

const AccessTypeModal = ({
  setLimitedAccessSearch,
  setServicesValidForm,
  setIsAccessTypeModalOpen,
  isAccessTypeFormValid,
  setIsSubmitForm,
  limitedAccessSearch,
  limitedAccessTypeList,
  handleChangeRadio,
  limitedAccessType,
  validServicesForm,
  limitedAccessOther,
  setLimitedAccessOther,
}: any) => {
  const { t } = useTranslation();

  return (
    <CommonModal
      title={t('QuotingHub.QuotingDashboard.Limited_access_delivery')}
      modalClassName="flex flex-col"
      handleClose={() => {
        setLimitedAccessSearch('');
        let option = document.querySelectorAll<HTMLInputElement>(
          'input[type="checkbox"][name="limited_access_delivery"]'
        );

        if (option?.length) {
          option[0].click();
        }
        setServicesValidForm(initServiceValidForm);
        setIsAccessTypeModalOpen(false);
      }}
      size={'max-w-[688px]'}
      secondaryBtnText={t('Common.Cancel')}
      primaryBtnText={t('Common.Save_Changes')}
      primaryBtnOnClick={() => {
        if (isAccessTypeFormValid()) {
          setIsAccessTypeModalOpen(false);
          setIsSubmitForm(true);
        }
      }}
      secondaryBtnOnClick={() => {
        let option = document.querySelectorAll<HTMLInputElement>(
          'input[type="checkbox"][name="limited_access_delivery"]'
        );

        if (option?.length) {
          option[0].click();
        }
        setServicesValidForm(initServiceValidForm);
        setIsAccessTypeModalOpen(false);
      }}
    >
      <div className="p-5 flex-1 flex flex-col overflow-y-auto">
        <InputText
          inputName="searchCarrier"
          placeholder={t('Common.Search')}
          className="bg-white focus:bg-white pl-8 placeholder:text-gray500 shadow-sm font-normal search-input"
          icon={
            <SearchLg className="absolute top-1/2 -translate-y-1/2 left-2 text-grayText h-4 w-4" />
          }
          value={limitedAccessSearch}
          isClearable
          onChangeFunc={(e) => setLimitedAccessSearch(e.target.value)}
          inputType="text"
          parentClassName="w-full mb-4"
        />

        <div className="rounded-lg border border-borderPrimary px-3 py-1 flex-1 overflow-y-auto custom-scrollbar-v2">
          {limitedAccessTypeList.map((val: any, i: any) => (
            <div
              className="flex sms:p-4 px-2 py-3 border-b border-utilityGray200 last:border-b-0"
              key={`limited_${i}`}
              onClick={() =>
                handleChangeRadio({
                  target: { name: 'limitedAccessType', value: val?.value },
                })
              }
            >
              <div className="flex items-center">
                <div
                  className="flex items-center gap-2"
                  key={`service_${val.value}`}
                >
                  <Radio
                    id={`service_${val.value}`}
                    onChangeFunc={handleChangeRadio}
                    inputName={'limitedAccessType'}
                    value={val.value}
                    checked={limitedAccessType === val.value}
                  />
                  <label
                    htmlFor={`service_${val.value}`}
                    className="text-sm text-textSecondary cursor-pointer font-medium"
                  >
                    {val.name}
                  </label>
                </div>
              </div>
            </div>
          ))}
          {limitedAccessType === 'other' && (
            <div className="py-3 w-full">
              <InputText
                inputName="limitedAccessOther"
                className={`form_control ${
                  !validServicesForm.limitedAccessOther
                    ? 'border border-red-500 border-solid'
                    : ''
                }`}
                label=""
                placeholder={t(
                  'QuotingHub.QuotingDashboard.Please_describe_the_access_type'
                )}
                value={limitedAccessOther}
                errorText={!validServicesForm.limitedAccessOther ? true : null}
                onChangeFunc={(e) => {
                  setLimitedAccessOther(e.target.value);
                  setServicesValidForm((old: any) => ({
                    ...old,
                    [e.target.name]: true,
                  }));
                }}
              />
            </div>
          )}
        </div>
      </div>
    </CommonModal>
  );
};

export default AccessTypeModal;
