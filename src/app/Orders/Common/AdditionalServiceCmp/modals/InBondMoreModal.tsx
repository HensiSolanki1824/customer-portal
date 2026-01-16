import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  inbondContactMethodList,
  inbondTypeList,
  initServiceValidForm,
} from 'src/app/Orders/Common/AdditionalServiceCmp/additionalServices.const';
import CommonModal from 'src/components/CommonModal';
import InputText from 'src/components/InputText/InputText';
import PhoneInput from 'src/components/PhoneInput/PhoneInput';
import Radio from 'src/components/Radio/Radio';

interface IProps {
  setServicesValidForm: any;
  setIsInbondMore: any;
  setIsInbondMoreModalOpen: any;
  isInBondFormValid: any;
  setIsSubmitForm: any;
  handleChangeRadio: any;
  inbondType: any;
  validServicesForm: any;
  inbondName: any;
  setInbondName: any;
  inbondAddress: any;
  setInbondAddress: any;
  getName: any;
  inbondContactMethod: any;
  inbondContactValue: any;
  setInbondContactValue: any;
  handleNumberChange: any;
}

const InBondMoreModal = ({
  setServicesValidForm,
  setIsInbondMore,
  setIsInbondMoreModalOpen,
  isInBondFormValid,
  setIsSubmitForm,
  handleChangeRadio,
  inbondType,
  validServicesForm,
  inbondName,
  setInbondName,
  inbondAddress,
  setInbondAddress,
  getName,
  inbondContactMethod,
  inbondContactValue,
  setInbondContactValue,
  handleNumberChange,
}: IProps) => {
  const { t } = useTranslation();

  return (
    <CommonModal
      title={t('QuotingHub.Common.In_Bond_Details')}
      handleClose={() => {
        let option = document.querySelectorAll<HTMLInputElement>(
          'input[type="checkbox"][name="in-bond"]'
        );

        if (option?.length) {
          option[0].click();
        }
        setServicesValidForm(initServiceValidForm);
        setIsInbondMore(false);
        setIsInbondMoreModalOpen(false);
      }}
      size={'max-w-[688px] overflow-unset'}
      isOverflow={false}
      secondaryBtnText={t('Common.Cancel')}
      primaryBtnText={t('Common.Save_Changes')}
      primaryBtnOnClick={() => {
        if (isInBondFormValid()) {
          setIsInbondMoreModalOpen(false);
          setIsSubmitForm(true);
        }
      }}
      secondaryBtnOnClick={() => {
        let option = document.querySelectorAll<HTMLInputElement>(
          'input[type="checkbox"][name="in-bond"]'
        );

        if (option?.length) {
          option[0].click();
        }
        setServicesValidForm(initServiceValidForm);
        setIsInbondMore(false);
        setIsInbondMoreModalOpen(false);
      }}
    >
      <div className="p-5 ">
        <div className="flex sm:flex-row flex-col flex-wrap gap-5 py-[12.5px] mb-5">
          {inbondTypeList.map((val: any, i) => (
            <div className="flex gap-2" key={`inbond_${i}`}>
              <Radio
                id={`inbond_${i}`}
                onChangeFunc={handleChangeRadio}
                inputName={'inbondName'}
                value={val.value}
                checked={inbondType === val.value}
              />

              <label
                htmlFor={`inbond_${i}`}
                className="text-textSecondary text-xs cursor-pointer font-medium"
              >
                {val.name}
              </label>
            </div>
          ))}
        </div>
        <div className="w-full mb-4">
          <InputText
            inputName="inbondName"
            required={true}
            placeholder={t('QuotingHub.Common.Enter_warehouse_or_carrier')}
            className={`form_control ${
              !validServicesForm.inbondName
                ? 'border border-red-500 border-solid'
                : ''
            }`}
            label={t('QuotingHub.Common.Warehouse_Carrier_to_cancel_US_Bond')}
            labelClassName="block mb-1.5"
            value={inbondName}
            onChangeFunc={(e) => {
              setInbondName(e.target.value);
              setServicesValidForm((old: any) => ({
                ...old,
                [e.target.name]: true,
              }));
            }}
          />
        </div>
        <div className="w-full mb-5">
          <InputText
            inputName="inbondAddress"
            placeholder={t('QuotingHub.QuotingDashboard.Enter_address')}
            required={true}
            className={`form_control ${
              !validServicesForm.inbondAddress
                ? 'border border-red-500 border-solid'
                : ''
            }`}
            label={t('Common.Address')}
            labelClassName="block mb-1.5"
            value={inbondAddress}
            onChangeFunc={(e) => {
              setInbondAddress(e.target.value);
              setServicesValidForm((old: any) => ({
                ...old,
                [e.target.name]: true,
              }));
            }}
          />
        </div>
        <div className="w-full mb-4">
          {getName(inbondContactMethod) !== 'Phone' ? (
            <InputText
              inputName="inbondContactValue"
              placeholder={
                inbondContactMethod === 'email-address'
                  ? t('Common.Enter_email_address')
                  : t('Common.Enter_fax_number')
              }
              required={true}
              className={`form_control ${
                !validServicesForm.inbondContactValue ||
                (getName(inbondContactMethod) === 'Email' &&
                  !validServicesForm.isEmailValid)
                  ? 'border border-red-500 border-solid'
                  : ''
              }`}
              label={getName(inbondContactMethod)}
              labelClassName="block mb-1.5"
              value={inbondContactValue}
              onChangeFunc={(e) => {
                setInbondContactValue(e.target.value);
                setServicesValidForm((old: any) => ({
                  ...old,
                  [e.target.name]: true,
                  isEmailValid: true,
                }));
              }}
            />
          ) : (
            <PhoneInput
              onNumberChange={handleNumberChange}
              name="phone"
              errors={
                !validServicesForm.inbondContactValue
                  ? true
                  : !validServicesForm.isPhoneValid &&
                    getName(inbondContactMethod) === 'Phone'
                  ? true
                  : null
              }
              label={getName(inbondContactMethod)}
              required={true}
              isShowErrorMsg={false}
              value={inbondContactValue || ''}
            />
          )}
        </div>
        <div className="flex sm:flex-row flex-col flex-wrap gap-5 py-[12.5px] mb-5">
          {inbondContactMethodList.map((val: any, i) => (
            <div className="flex gap-2" key={`inbond_contact_${i}`}>
              <Radio
                id={`inbond_contact_${i}`}
                onChangeFunc={handleChangeRadio}
                inputName={'contactMethod'}
                value={val.value}
                checked={inbondContactMethod === val.value}
              />
              <label
                htmlFor={`inbond_contact_${i}`}
                className="text-textSecondary text-xs cursor-pointer font-medium uppercase"
              >
                {val.name}
              </label>
            </div>
          ))}
        </div>
      </div>
    </CommonModal>
  );
};
export default InBondMoreModal;
