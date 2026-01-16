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
import CommonModal from 'src/components/CommonModal';
import InputText from 'src/components/InputText/InputText';
import Map from 'src/components/Map/Map';
import NotFoundUI from 'src/components/NotFoundUI';
import SelectBox from 'src/components/SelectBox/SelectBox';

const ShipperAddress = ({
  formData,
  shipperOptions,
  validForm,
  setValidForm,
  handleSelectChange,
  selectFormData,
  handleActionType,
  saveShipperDetails,
  isShipperBtnDisable,
  handleAutocompleteChange,
  handleInputChange,
  shipperAddress,
  setShipperAddress,
  isLoading,
  isShipperLoading,
  status,
  serviceTypes,
  getList,
  isShipperActivityLoading = false,
  setSearchShipper,
  isEditButtonDisabled,
  setIsEditButtonDisabled,
}: any) => {
  const [
    isShowAdditionalServiceInfoModal,
    setIsShowAdditionalServiceInfoModal,
  ] = useState(false);

  const [selectedShipperOption, setSelectedShipperOption] = useState(
    shipperOptions ?? []
  );
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);

  const { t } = useTranslation();

  useEffect(() => {
    if (selectFormData?.shipperId && formData?.shipperId) {
      const companyName = formData.shipperCompanyName
        ? formData.shipperCompanyName.trim()
        : '';
      const shipperIdLabel = selectFormData?.shipperId?.label
        ? selectFormData?.shipperId?.label.trim()
        : '';
      const companyAddress = formData.shipperAddress?.fullAddress
        ? formData.shipperAddress?.fullAddress?.trim()
        : '';
      const shipperIdAddress = selectFormData?.shipperAddress?.fullAddress
        ? selectFormData?.shipperAddress?.fullAddress?.trim()
        : '';

      if (
        companyName !== shipperIdLabel ||
        (!!(companyAddress && shipperIdAddress) &&
          companyAddress !== shipperIdAddress) ||
        selectFormData?.isDiffshipperAdditionalServiceIds
      ) {
        setIsEditButtonDisabled((old: any) => ({
          ...old,
          shipper: false,
        }));
      } else {
        setIsEditButtonDisabled((old: any) => ({
          ...old,
          shipper: true,
        }));
      }
    } else {
      setIsEditButtonDisabled((old: any) => ({
        ...old,
        shipper: true,
      }));
    }
  }, [formData, selectFormData]);

  useEffect(() => {
    setSelectedShipperOption(shipperOptions ?? []);

    if (selectFormData?.shipperId) {
      if (selectFormData?.shipperId?.label) {
        setSelectedShipperOption((prevOptions: any[]) => {
          const newOptions: any[] = (prevOptions ?? []).filter(
            (option: any) => option.value !== selectFormData?.shipperId?.value
          );

          newOptions.unshift(selectFormData?.shipperId);

          if (newOptions.length > 5) {
            newOptions.pop();
          }

          return newOptions;
        });
      } else if (selectFormData?.shipperId?.companyName) {
        setSelectedShipperOption((prevOptions: any[]) => {
          const newOptions: any[] = (prevOptions ?? []).filter(
            (option: any) => option.value !== selectFormData?.shipperId?.id
          );

          newOptions.unshift({
            value: selectFormData?.shipperId?.id,
            label: selectFormData?.shipperId?.companyName,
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
  }, [selectFormData, shipperOptions]);

  const renderLabelRightAddShipper = () => (
    <>
      <div
        className={`flex items-center gap-x-2 ${
          isShipperLoading || isLoading ? 'custom-loading rounded-full' : ''
        }`}
      >
        {selectFormData.shipperId && (
          <>
            <ButtonCmp
              onClick={handleActionType('shipper', 'delete')}
              className="btn-link-secondary"
              disabled={isShipperActivityLoading}
            >
              <Trash01 className="h-4 w-4 text-black hover:text-primary" />
            </ButtonCmp>
          </>
        )}
        <ButtonCmp
          onClick={saveShipperDetails('shipper')}
          disabled={
            selectFormData.shipperId
              ? isEditButtonDisabled.shipper
              : isShipperBtnDisable ||
                isShipperActivityLoading ||
                (!selectFormData.shipperId &&
                  formData.shipperAddress.fullAddress === '')
          }
          className={`btn-link-custom gap-0.5`}
        >
          {selectFormData.shipperId ? (
            <Edit05 className="w-4 h-4 text-black hover:text-primary" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          {selectFormData.shipperId ? false : t('Common.Save')}
        </ButtonCmp>
      </div>
    </>
  );

  return (
    <>
      <div className="rounded-xl border border-utilityGray200 bg-white shadow-md p-4 flex flex-wrap gap-4 ">
        <div className="lg:w-[65%] w-full gap-y-4 flex flex-wrap [&>div]:px-1.5 -mx-1.5">
          <SelectBox
            parentClassName={`w-1/2 ${
              isShipperActivityLoading ? 'transparent-disabled-select' : ''
            }`}
            labelWrapClassName="mb-1.5"
            labelClassName="form_label mb-0 block"
            labelRight={renderLabelRightAddShipper()}
            isClearable
            isSearchable
            onInputChange={(e: any, { action }: any) => {
              if (
                action === 'input-change' ||
                action === 'input-blur' ||
                action === 'input-clear'
              ) {
                setSearchShipper(e);
              }
            }}
            isLoading={isShipperLoading || isLoading}
            name="shipperId"
            label={t('QuotingHub.Common.Add_a_Shipper')}
            className={`form_control ${
              !validForm.shipperId
                ? 'border border-red-500 rounded-[10px] mb-1 border-solid '
                : ''
            }`}
            classComp=""
            options={selectedShipperOption}
            onChangeFunc={handleSelectChange('shipperId')}
            value={
              formData?.shipperId
                ? (selectedShipperOption ?? []).filter(
                    (val: any) => formData?.shipperId === val.value
                  )
                : ''
            }
            placeholder={t(
              'QuotingHub.QuotingDashboard.Select_a_shipper_address'
            )}
            errorText={!validForm.shipperId ? 'Shipper is required' : null}
            isDisabled={isShipperActivityLoading}
          />

          <InputText
            parentClassName="w-1/2"
            inputName="shipperCompanyName"
            placeholder={t('QuotingHub.QuotingRequest.Shipper_Name')}
            className={`form_control ${
              !validForm.shipperCompanyName
                ? 'border border-red-500 border-solid'
                : ''
            }`}
            label={t('QuotingHub.QuotingRequest.Shipper_Name')}
            labelClassName="mb-1.5 block"
            value={formData.shipperCompanyName}
            onChangeFunc={handleInputChange}
            onKeyPress={() =>
              setValidForm((old: any) => ({
                ...old,
                shipperCompanyName: true,
              }))
            }
            disabled={isShipperActivityLoading}
            isShowDisableClass={false}
          />

          {status && (
            <AutoCompleteGoogle
              mapParentClass="w-full"
              labelRight={
                <ButtonCmp
                  onClick={handleActionType(
                    'shipper',
                    formData.shipperAddress.fullAddress
                      ? 'addressUpdate'
                      : 'addressCreate'
                  )}
                  type="button"
                  className={`btn-link-custom`}
                  disabled={isShipperActivityLoading || false}
                  iconSide="right"
                  icon={<ArrowUpRight className="w-4 h-4" />}
                >
                  {t('Common.View_Address')}
                </ButtonCmp>
              }
              inputName="shipperAddress"
              required
              placeholder={t('QuotingHub.QuotingRequest.Enter_shipper_address')}
              className={`form_control truncate ${
                !validForm.shipperAddress
                  ? 'border border-red-500 border-solid'
                  : ''
              }`}
              label={t('QuotingHub.Common.Shipper_Address')}
              labelClassName="mb-1.5 block"
              isClearable
              onChangeFunc={handleAutocompleteChange('shipperAddress')}
              onBlur={handleAutocompleteChange('shipperAddress')}
              onAddressInputChange={setShipperAddress}
              value={shipperAddress}
              disabled={isShipperActivityLoading}
            />
          )}

          <div className="space-y-1.5 w-full">
            <div className="flex items-center gap-x-1.5 mb-1.5 ">
              <h6 className="form_label block mb-0">
                {t('QuotingHub.Common.Pickup_Additional_Services')}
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
              {!isShipperLoading && serviceTypes?.PICKUP?.length > 0 ? (
                getList(serviceTypes?.PICKUP)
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
                    'QuotingHub.QuotingDashboard.No_Pickup_service_found'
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
                formData.shipperAddress &&
                formData.shipperAddress.fullAddress !== ''
                  ? formData.shipperAddress
                  : null
              }
              id={'shipperMap'}
              onReverseAddressFunc={handleAutocompleteChange('shipperAddress')}
            />
          )}
        </div>
      </div>
      {isShowAdditionalServiceInfoModal && (
        <AdditionalServiceInfoModal
          handleClose={() => setIsShowAdditionalServiceInfoModal(false)}
          services={serviceTypes?.PICKUP}
          title={t('QuotingHub.Common.Pickup_Additional_Services')}
        />
      )}
      {isMapModalOpen && (
        <CommonModal
          title={'Map'}
          handleClose={() => setIsMapModalOpen(false)}
          size={'max-w-[60vw]'}
          isOverflow={false}
          modalClassName="p-0"
        >
          <div className="w-full h-full">
            <Map
              className="rounded-xl bg-white w-full h-full"
              address={
                formData.shipperAddress &&
                formData.shipperAddress.fullAddress !== ''
                  ? formData.shipperAddress
                  : null
              }
              id={'shipperMap'}
              height={400}
              onReverseAddressFunc={handleAutocompleteChange('shipperAddress')}
            />
          </div>
        </CommonModal>
      )}
    </>
  );
};

export default ShipperAddress;
