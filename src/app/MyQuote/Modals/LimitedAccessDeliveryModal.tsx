import { SearchLg } from '@untitled-ui/icons-react/build/cjs';
import React, { FC, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import CommonModal from 'src/components/CommonModal';
import InputText from 'src/components/InputText/InputText';
import NotFoundUI from 'src/components/NotFoundUI';
import Radio from 'src/components/Radio/Radio';

import { LIMITED_ACCESS_LIST } from '../quoteDetail.const';

import { ILimitedAccessDelivery } from './quoteDetailModal.interface';

const LimitedAccessDeliveryModal: FC<ILimitedAccessDelivery> = ({
  handleClose,
  handleLimitedAccess,
  defaultFormValues,
}) => {
  const { t } = useTranslation();
  const [limitedAccessTypeList, setLimitedAccessTypeList] =
    useState<any>(LIMITED_ACCESS_LIST);
  const [limitedAccessSearch, setLimitedAccessSearch] = useState<string>('');
  const [selectedLimitedAccessType, setSelectedLimitedAccessType] =
    useState<string>(defaultFormValues?.limitedAccessType || '');
  const [limitedAccessOther, setLimitedAccessOther] = useState<string>(
    defaultFormValues?.limitedAccessOther || ''
  );
  const [isDisabled, setIsDisabled] = useState<boolean>(true);
  useEffect(() => {
    let filterTypes = LIMITED_ACCESS_LIST.filter(
      (type: any) =>
        type.name.toLowerCase().includes(limitedAccessSearch.toLowerCase()) ||
        type.value.toLowerCase().includes(limitedAccessSearch.toLowerCase())
    );
    setLimitedAccessTypeList(filterTypes);
  }, [limitedAccessSearch]);

  const handleChangeRadio = (e: any) => {
    setSelectedLimitedAccessType(e.target.value);
    setIsDisabled(e.target.value === 'other');
  };

  const handleSubmit = () => {
    const data = {
      limitedAccessOther,
      selectedLimitedAccessType,
    };
    handleLimitedAccess(data);
    handleClose();
  };

  const handleText = (type: string) => (e: any) => {
    if (type === 'search') {
      setLimitedAccessSearch(e.target.value);
    } else {
      if (e.target.value && e.target.value.trim() !== '') {
        setIsDisabled(false);
      } else {
        setIsDisabled(true);
      }
      setLimitedAccessOther(e.target.value);
    }
  };

  return (
    <CommonModal
      title={t('QuotingHub.QuotingDashboard.Limited_access_delivery')}
      modalClassName="flex flex-col"
      handleClose={handleClose}
      size={'max-w-[688px]'}
      secondaryBtnText={t('Common.Cancel')}
      primaryBtnText={t('Common.Save_Changes')}
      primaryBtnOnClick={handleSubmit}
      secondaryBtnOnClick={handleClose}
      primaryBtnDisabled={isDisabled}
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
          onChangeFunc={handleText('search')}
          inputType="text"
          parentClassName="w-full mb-4"
        />
        {limitedAccessTypeList.length > 0 ? (
          <div className="rounded-lg border border-borderPrimary px-3 py-1 flex-1 overflow-y-auto custom-scrollbar-v2">
            {limitedAccessTypeList.map((val: any, i: any) => (
              <div
                className="flex sms:p-4 px-2 py-3 border-b border-utilityGray200 last:border-b-0"
                key={`limited_${i}`}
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
                      checked={selectedLimitedAccessType === val.value}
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
            {selectedLimitedAccessType === 'other' && (
              <div className="py-3 w-full">
                <InputText
                  inputName="limitedAccessOther"
                  // className={`form_control ${
                  //   !validServicesForm.limitedAccessOther
                  //     ? 'border border-red-500 border-solid'
                  //     : ''
                  // }`}
                  placeholder={t(
                    'QuotingHub.QuotingDashboard.Please_describe_the_access_type'
                  )}
                  label=""
                  value={limitedAccessOther}
                  // errorText={!validServicesForm.limitedAccessOther ? true : false}

                  onChangeFunc={handleText('other')}
                />
              </div>
            )}
          </div>
        ) : (
          <NotFoundUI
            containerClassName="!my-4 "
            iconClassName="!hidden"
            iconSecondaryClassName="!flex"
            iconSecondary={<SearchLg className="w-5 h-5 text-primary" />}
            title={t('QuotingHub.QuotingDashboard.No_Services_Found')}
            desc={t('QuotingHub.QuotingDashboard.No_Services_Found_Desc')}
          />
        )}
      </div>
    </CommonModal>
  );
};

export default LimitedAccessDeliveryModal;
