import { InfoCircle } from '@untitled-ui/icons-react/build/cjs';
import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  dangerTypeList,
  initServiceValidForm,
  packagingGroupOptions,
} from 'src/app/Orders/Common/AdditionalServiceCmp/additionalServices.const';
import CommonModal from 'src/components/CommonModal';
import InputText from 'src/components/InputText/InputText';
import PhoneInput from 'src/components/PhoneInput/PhoneInput';
import Radio from 'src/components/Radio/Radio';
import SelectBox from 'src/components/SelectBox/SelectBox';
import TooltipCmp from 'src/components/TooltipCmp';
import { MAX_LENGTH } from 'src/constants/common';

const DangerousMoreModal = ({
  setServicesValidForm,
  setIsDangerousFormSubmitted,
  setUnitedNationsNumber,
  setGoodsClass,
  setDescription,
  setEmergencyContactName,
  setEmergencyContactNumber,
  setEmergencyContactExt,
  setEmergencyEapnbr,
  setIsDangerousMore,
  setIsDangerousMoreModalOpen,
  handleChangeRadio,
  dangerType,
  validServicesForm,
  isDangerousGoodsFormValid,
  setIsSubmitForm,
  unitedNationsNumber,
  setPackagingGroup,
  packagingGroup,
  goodsClass,
  description,
  emergencyContactName,
  handleDangerPhoneChange,
  isDangerousFormSubmitted,
  emergencyContactNumber,
  emergencyContactExt,
  emergencyEapnbr,
}: any) => {
  const { t } = useTranslation();

  return (
    <CommonModal
      title={t('QuotingHub.Common.Dangerous_Goods')}
      handleClose={() => {
        let option = document.querySelectorAll<HTMLInputElement>(
          'input[type="checkbox"][name="dangerous_goods"]'
        );

        if (option?.length) {
          option[0].click();
        }
        setServicesValidForm(initServiceValidForm);
        setIsDangerousFormSubmitted(false);
        setUnitedNationsNumber('');
        setGoodsClass('');
        setDescription('');
        setEmergencyContactName('');
        setEmergencyContactNumber('');
        setEmergencyContactExt('');
        setIsDangerousMore(false);
        setIsDangerousMoreModalOpen(false);
      }}
      size={'max-w-[688px]'}
      secondaryBtnText={t('Common.Cancel')}
      primaryBtnText={t('Common.Save_Changes')}
      primaryBtnOnClick={() => {
        setIsDangerousFormSubmitted(true);

        if (isDangerousGoodsFormValid()) {
          setIsDangerousMoreModalOpen(false);
          setIsSubmitForm(true);
        }
      }}
      secondaryBtnOnClick={() => {
        let option = document.querySelectorAll<HTMLInputElement>(
          'input[type="checkbox"][name="dangerous_goods"]'
        );

        if (option?.length) {
          option[0].click();
        }
        setServicesValidForm(initServiceValidForm);
        setIsDangerousFormSubmitted(false);
        setUnitedNationsNumber('');
        setGoodsClass('');
        setDescription('');
        setEmergencyContactName('');
        setEmergencyContactNumber('');
        setEmergencyContactExt('');
        setIsDangerousMore(false);
        setIsDangerousMoreModalOpen(false);
      }}
    >
      <div className="p-5 flex flex-col md:gap-5 gap-3">
        <p className="text-grayLight600 font-normal text-xs ">
          {t('QuotingHub.QuotingDashboard.dangerous_goods_warning')}
        </p>
        <div className="flex sm:flex-row flex-col flex-wrap xxl:gap-5 xl:gap-4 gap-3 py-[12.5px] ">
          {dangerTypeList.map((val: any, i) => (
            <div className="flex gap-2" key={`danger_${i}`}>
              <Radio
                id={`danger_${i}`}
                onChangeFunc={handleChangeRadio}
                inputName={'dangerType'}
                value={val.value}
                checked={dangerType === val.value}
              />
              <label
                htmlFor={`danger_${i}`}
                className="text-textSecondary text-xs font-medium uppercase cursor-pointer"
              >
                {val.name}
              </label>
            </div>
          ))}
        </div>
        <div className="grid sm:grid-cols-3 xxl:gap-5 xl:gap-4 gap-3 ">
          <InputText
            inputName="unitedNationsNumber"
            placeholder="UN0000"
            className={`form_control ${
              !validServicesForm.unitedNationsNumber
                ? 'border border-red-500 border-solid'
                : ''
            }`}
            required={true}
            label="UN #"
            labelClassName="block mb-1.5"
            value={unitedNationsNumber}
            onChangeFunc={(e) => {
              setUnitedNationsNumber(e.target.value);
              setServicesValidForm((old: any) => ({
                ...old,
                [e.target.name]: true,
              }));
            }}
          />

          <div className="content">
            <SelectBox
              name="packagingGroup"
              label={t('QuotingHub.Common.Packaging_Group')}
              labelClassName="form_label block mb-1.5"
              id="packagingGroup"
              className="form_control"
              options={packagingGroupOptions}
              onChangeFunc={(event: any) => setPackagingGroup(event.value)}
              value={packagingGroupOptions.find(
                (val) => val.value === packagingGroup
              )}
            />
          </div>

          <InputText
            inputType="number"
            inputName="goodsClass"
            placeholder={t('QuotingHub.Common.Enter_class')}
            className={`form_control ${
              !validServicesForm.goodsClass
                ? 'border border-red-500 border-solid'
                : ''
            }`}
            label={t('Common.Class')}
            required={true}
            labelClassName="block mb-1.5"
            value={goodsClass}
            shouldFormatNumber={true}
            onChangeFunc={(e) => {
              setGoodsClass(e.target.value);
              setServicesValidForm((old: any) => ({
                ...old,
                [e.target.name]: true,
              }));
            }}
          />
        </div>
        <div className="w-full">
          <InputText
            inputName="description"
            placeholder={t(
              'QuotingHub.Common.Enter_technical_name_or_description'
            )}
            className={`form_control ${
              !validServicesForm.description
                ? 'border border-red-500 border-solid'
                : ''
            }`}
            label={t('QuotingHub.Common.Technical_Name_or_Description')}
            required={true}
            labelClassName="block mb-1.5"
            value={description}
            onChangeFunc={(e) => {
              setDescription(e.target.value);
              setServicesValidForm((old: any) => ({
                ...old,
                [e.target.name]: true,
              }));
            }}
          />
        </div>
        <div className="w-full ">
          <InputText
            inputName="emergencyContactName"
            placeholder={t(
              'QuotingHub.Common.Enter_24_Hr_Emergency_Contact_Name'
            )}
            className={`form_control ${
              !validServicesForm.emergencyContactName
                ? 'border border-red-500 border-solid'
                : ''
            }`}
            label={t('QuotingHub.Common.24-hr_Emergency_Contact_Name')}
            required={true}
            labelClassName="block mb-1.5"
            value={emergencyContactName}
            onChangeFunc={(e) => {
              setEmergencyContactName(e.target.value);
              setServicesValidForm((old: any) => ({
                ...old,
                [e.target.name]: true,
              }));
            }}
          />
        </div>
        <div className="grid lg:grid-cols-2 grid-col-1 xxl:gap-5 xl:gap-4 gap-3">
          <div className="md:flex flex-col">
            <PhoneInput
              label
              required
              onNumberChange={handleDangerPhoneChange}
              name="phone"
              errors={
                isDangerousFormSubmitted &&
                !validServicesForm.emergencyContactNumber
                  ? true
                  : isDangerousFormSubmitted &&
                    !validServicesForm.isEmergencyPhoneValid
                  ? true
                  : null
              }
              value={emergencyContactNumber || ''}
              dropdownDelayClassname="!bottom-full !top-auto !mb-1 !mt-0"
            />
          </div>
          <InputText
            inputName="emergencyContactExt"
            placeholder={t('QuotingHub.Common.Enter_extension')}
            className="form_control"
            label={t('Twilio.Ext')}
            labelClassName="block mb-1.5"
            inputType="number"
            maxLength={MAX_LENGTH.EXTENSION}
            value={emergencyContactExt}
            allowZeroToEnter={true}
            isAllowZeroValue={true}
            onChangeFunc={(e) => setEmergencyContactExt(e.target.value)}
          />
        </div>
        <InputText
          inputName="emergencyEapnbr"
          placeholder={t('QuotingHub.Common.Enter_emergency_EAPNBR')}
          label={t('QuotingHub.Common.Emergency_EAPNBR')}
          labelWrapClass="!justify-start gap-x-1.5 mb-1.5"
          labelIconRight={
            <TooltipCmp
              message={t(
                'QuotingHub.QuotingDashboard.Emergency_EAPNBR_tooltip'
              )}
              parentClassName="max-w-[269px]"
            >
              <InfoCircle className="h-3.5 w-3.5 cursor-pointer text-primary" />
            </TooltipCmp>
          }
          className={`form_control ${
            !validServicesForm.emergencyEapnbr
              ? 'border border-red-500 border-solid pr-8'
              : ''
          }`}
          required={true}
          labelClassName="block mb-0"
          value={emergencyEapnbr}
          onChangeFunc={(e) => {
            setEmergencyEapnbr(e.target.value);
            setServicesValidForm((old: any) => ({
              ...old,
              [e.target.name]: true,
            }));
          }}
        />
      </div>
    </CommonModal>
  );
};

export default DangerousMoreModal;
