import {
  ArrowUpRight,
  Edit05,
  InfoCircle,
  Plus,
  Trash01,
} from '@untitled-ui/icons-react/build/cjs';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import AdditionalServiceInfoModal from 'src/app/AddressBook/Modals/AdditionalServiceInfoModal';
import AutoCompleteGoogle from 'src/components/AutoCompleteGoogle/AutoCompleteGoogle';
import ButtonCmp from 'src/components/ButtonCmp';
import CheckBox from 'src/components/CheckBox';
import InputText from 'src/components/InputText/InputText';
import Map from 'src/components/Map/Map';
import NotFoundUI from 'src/components/NotFoundUI';
import SelectBox from 'src/components/SelectBox/SelectBox';

const ConsigneeAddress = ({
  formData,
  consigneeOptions,
  validForm,
  handleSelectChange,
  selectFormData,
  handleActionType,
  saveShipperDetails,
  isConsigneeBtnDisable,
  handleAutocompleteChange,
  handleInputChange,
  consigneeAddress,
  setConsigneeAddress,
  isLoading,
  isShipperLoading,
  status,
  serviceTypes,
  getList,
  isConsigneeActivityLoading = false,
  setSearchConsignee,
  handleScroll,
  isEditButtonDisabled,
  setIsEditButtonDisabled,
}: any) => {
  const { t } = useTranslation();

  const [selectedConsigneeOption, setSelectedConsigneeOption] = useState(
    consigneeOptions ?? []
  );

  const [menuPlaceOption, setMenuPlaceOption] = useState('top');

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [
    isShowAdditionalServiceInfoModal,
    setIsShowAdditionalServiceInfoModal,
  ] = useState(false);

  useEffect(() => {
    if (selectFormData?.consigneeId && formData?.consigneeId) {
      const consigneeCompanyName = formData.consigneeCompanyName
        ? formData.consigneeCompanyName.trim()
        : '';
      const consigneeIdLabel = selectFormData?.consigneeId?.label
        ? selectFormData?.consigneeId?.label.trim()
        : '';
      const consigneeAddressData = formData.consigneeAddress?.fullAddress
        ? formData.consigneeAddress?.fullAddress?.trim()
        : '';
      const consigneeIdAddress = selectFormData?.consigneeAddress?.fullAddress
        ? selectFormData?.consigneeAddress?.fullAddress?.trim()
        : '';

      if (
        consigneeCompanyName !== consigneeIdLabel ||
        (!!(consigneeAddressData && consigneeIdAddress) &&
          consigneeAddressData !== consigneeIdAddress) ||
        selectFormData?.isDiffconsigneeAdditionalServiceIds
      ) {
        setIsEditButtonDisabled((old: any) => ({
          ...old,
          consignee: false,
        }));
      } else {
        setIsEditButtonDisabled((old: any) => ({
          ...old,
          consignee: true,
        }));
      }
    } else {
      setIsEditButtonDisabled((old: any) => ({
        ...old,
        consignee: true,
      }));
    }
  }, [formData, selectFormData]);

  useEffect(() => {
    setSelectedConsigneeOption(consigneeOptions ?? []);

    if (selectFormData?.consigneeId) {
      if (selectFormData?.consigneeId?.label) {
        setSelectedConsigneeOption((prevOptions: any[]) => {
          const newOptions: any[] = (prevOptions ?? []).filter(
            (option: any) => option.value !== selectFormData?.consigneeId?.value
          );

          newOptions.unshift(selectFormData?.consigneeId);

          if (newOptions.length > 5) {
            newOptions.pop();
          }

          return newOptions;
        });
      } else if (selectFormData?.consigneeId?.companyName) {
        setSelectedConsigneeOption((prevOptions: any[]) => {
          const newOptions: any[] = (prevOptions ?? []).filter(
            (option: any) => option.value !== selectFormData?.consigneeId?.id
          );

          newOptions.unshift({
            value: selectFormData?.consigneeId?.id,
            label: selectFormData?.consigneeId?.companyName,
            image: null,
            isImage: false,
            members: undefined,
          });

          if (newOptions.length > 5) {
            newOptions.pop();
          }

          return newOptions;
        });
      }
    }
  }, [selectFormData, consigneeOptions]);

  return (
    <>
      <div className="rounded-xl border border-utilityGray200 bg-white shadow-md p-4 flex flex-wrap gap-4 ">
        <div className="lg:w-[65%] w-full gap-y-4 flex flex-wrap [&>div]:px-1.5 -mx-1.5">
          <SelectBox
            parentClassName={`w-1/2 ${
              isConsigneeActivityLoading ? 'transparent-disabled-select' : ''
            }`}
            labelWrapClassName="mb-1.5"
            labelClassName="form_label mb-0 block"
            labelRight={
              <>
                <div
                  className={`flex items-center gap-x-2 ${
                    isLoading || isShipperLoading
                      ? 'custom-loading rounded-full'
                      : ''
                  }`}
                >
                  {selectFormData.consigneeId && (
                    <>
                      <ButtonCmp
                        onClick={handleActionType('consignee', 'delete')}
                        className="btn-link-secondary"
                        disabled={isConsigneeActivityLoading}
                      >
                        <Trash01 className="h-4 w-4 text-black hover:text-primary" />
                      </ButtonCmp>
                    </>
                  )}
                  <ButtonCmp
                    onClick={saveShipperDetails('consignee')}
                    disabled={
                      selectFormData.consigneeId
                        ? isEditButtonDisabled.consignee
                        : isConsigneeBtnDisable ||
                          isConsigneeActivityLoading ||
                          (!selectFormData.consigneeId &&
                            formData.consigneeAddress.fullAddress === '')
                    }
                    className={`btn-link-custom gap-0.5`}
                  >
                    {selectFormData.consigneeId ? (
                      <Edit05 className="w-4 h-4 text-black hover:text-primary" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                    {selectFormData.consigneeId ? false : t('Common.Save')}
                  </ButtonCmp>
                </div>
              </>
            }
            isClearable
            isSearchable
            name="consigneeId"
            onInputChange={(e: any, { action }: any) => {
              if (
                action === 'input-change' ||
                action === 'input-blur' ||
                action === 'input-clear'
              ) {
                setSearchConsignee(e);
              }
            }}
            className={`form_control ${
              !validForm.consigneeId
                ? 'border border-red-500 rounded-[10px] mb-1 border-solid '
                : ''
            }`}
            classComp=""
            label={t('QuotingHub.QuotingDashboard.Add_a_Consignee')}
            isLoading={isLoading || isShipperLoading}
            options={isMenuOpen ? selectedConsigneeOption : []}
            value={
              formData?.consigneeId
                ? (selectedConsigneeOption ?? []).filter(
                    (val: any) => formData?.consigneeId === val.value
                  )
                : ''
            }
            onChangeFunc={handleSelectChange('consigneeId')}
            placeholder={t(
              'QuotingHub.QuotingDashboard.Select_a_consignee_address'
            )}
            menuPlaceOption={menuPlaceOption}
            isDisabled={isConsigneeActivityLoading}
            onMenuOpen={() => {
              setIsMenuOpen(false);
              handleScroll((isScrollPage: boolean) => {
                if (isScrollPage) {
                  setMenuPlaceOption('top');
                } else {
                  setMenuPlaceOption('bottom');
                }
                setIsMenuOpen(true);
              });
            }}
            menuIsOpen={isMenuOpen}
            // isMenuOpenManually={isMenuOpen}
          />

          <InputText
            parentClassName="w-1/2"
            inputName="consigneeCompanyName"
            placeholder={t('QuotingHub.QuotingDashboard.Enter_consignee_name')}
            className={`form_control ${
              !validForm.consigneeCompanyName
                ? 'border border-red-500 border-solid'
                : ''
            }`}
            label={t('QuotingHub.QuotingDashboard.Consignee_Name')}
            labelClassName="mb-1.5 block"
            value={formData.consigneeCompanyName}
            onChangeFunc={handleInputChange}
            disabled={isConsigneeActivityLoading}
            isShowDisableClass={false}
          />

          {status && (
            <AutoCompleteGoogle
              mapParentClass="w-full"
              labelRight={
                <ButtonCmp
                  onClick={handleActionType(
                    'consignee',
                    formData.consigneeAddress.fullAddress
                      ? 'addressUpdate'
                      : 'addressCreate'
                  )}
                  type="button"
                  className={`btn-link-custom`}
                  disabled={isConsigneeActivityLoading || false}
                  iconSide="right"
                  icon={<ArrowUpRight className="w-4 h-4" />}
                >
                  {t('Common.View_Address')}
                </ButtonCmp>
              }
              inputName="consigneeAddress"
              required
              placeholder={t(
                'QuotingHub.QuotingRequest.Enter_consignee_address'
              )}
              className={`form_control truncate ${
                !validForm.consigneeAddress
                  ? 'border border-red-500 border-solid'
                  : ''
              }`}
              label={t('QuotingHub.QuotingDashboard.Consignee_Address' as any)}
              listClassName="showAddressOnTop"
              labelClassName="mb-1.5 block"
              onChangeFunc={handleAutocompleteChange('consigneeAddress')}
              onBlur={handleAutocompleteChange('consigneeAddress')}
              isClearable
              onAddressInputChange={setConsigneeAddress}
              value={consigneeAddress}
              disabled={isConsigneeActivityLoading}
            />
          )}

          <div className="space-y-1.5 w-full">
            <div className="flex items-center gap-x-1.5 mb-1.5">
              <h6 className="form_label block mb-0">
                {t('QuotingHub.Common.Delivery_Additional_Services')}
              </h6>
              <div
                className={`cursor-pointer ${
                  isShipperLoading ? 'custom-loading' : ''
                }`}
                onClick={() => setIsShowAdditionalServiceInfoModal(true)}
              >
                <InfoCircle className="h-3.5 w-3.5 cursor-pointer text-primary" />
              </div>
            </div>
            <div className="rounded-xl border border-utilityGray200 bg-white shadow-md overflow-hidden">
              {!isShipperLoading && serviceTypes?.DELIVERY?.length ? (
                getList(serviceTypes?.DELIVERY)
              ) : isShipperLoading ? (
                <div className="flex flex-wrap [&>div]:px-1 -mx-1 px-2.5">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <div
                      className="py-4 relative w-1/4 before:content-[''] before:h-px before:w-[90vw] before:bg-utilityGray200 before:-top-px before:-left-[5vw] before:absolute"
                      key={`service_${index}`}
                    >
                      <div className="flex cursor-pointer space-x-1.5 custom-loading">
                        <CheckBox
                          id={`service_abc`}
                          onChangeFunc={() => {}}
                          name="abc"
                          value="xyz"
                          checked={false}
                          parentClassName=""
                        />
                        <div className="leading-[0.9] space-x-1.5 flex items-center truncate">
                          <label
                            htmlFor={`service_abc`}
                            className={`leading-4 text-textSecondary text-xs font-medium truncate cursor-pointer `}
                          >
                            fdgjdflkj gkldjflgdl
                          </label>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <NotFoundUI
                  iconClassName="!hidden"
                  title={t('QuotingHub.QuotingDashboard.No_Services_Found')}
                  desc={t(
                    'QuotingHub.QuotingDashboard.No_delivery_Services_found_desc'
                  )}
                  containerClassName="!h-auto !my-5"
                />
              )}
            </div>
          </div>
        </div>
        <div className="lg:flex-1 w-full">
          {status && (
            <Map
              className="rounded-xl bg-white !h-full"
              address={
                formData.consigneeAddress &&
                formData.consigneeAddress.fullAddress !== ''
                  ? formData.consigneeAddress
                  : null
              }
              id={'consigneeMap'}
              onReverseAddressFunc={handleAutocompleteChange(
                'consigneeAddress'
              )}
            />
          )}
        </div>
      </div>
      {isShowAdditionalServiceInfoModal && (
        <AdditionalServiceInfoModal
          handleClose={() => setIsShowAdditionalServiceInfoModal(false)}
          services={serviceTypes?.DELIVERY || []}
          title={t('QuotingHub.Common.Delivery_Additional_Services')}
        />
      )}
    </>
  );
};

export default ConsigneeAddress;
