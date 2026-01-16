import {
  Plus,
  Check,
  ArrowUpRight,
  InfoCircle,
  Command,
  CornerDownLeft,
} from '@untitled-ui/icons-react/build/cjs';
import React, { useEffect, useState } from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import AutoCompleteGoogle from 'src/components/AutoCompleteGoogle/AutoCompleteGoogle';
import ButtonCmp from 'src/components/ButtonCmp';
import CommonModal from 'src/components/CommonModal';
import InputText from 'src/components/InputText/InputText';
import MapBox from 'src/components/MapBox/MapBox';
import SelectBox from 'src/components/SelectBox/SelectBox';

import RightVerticalSideContent from './RightVerticalSideContent';
import ServiceList from './ServiceList';

const Consignee = ({
  formData,
  setFormData,
  validForm,
  setValidForm,
  handleSelectChange,
  selectedServices,
  handleAutocompleteChange,
  setConsigneeAddress,
  consigneeAddress,
  handleInputChange,
  handleActionType,
  saveShipperDetails,
  isShipperLoading,
  handleChange,
  isCreateConsignee,
  setIsCreateConsignee,
  isSelectedConsignee,
  setIsSelectedConsignee,
  handleModalClose,
  control,
  errors,
  handleScroll,
}: {
  formData: any;
  setFormData: any;
  validForm: any;
  setValidForm: any;
  handleSelectChange: any;
  selectedServices: any;
  handleAutocompleteChange: any;
  setConsigneeAddress: any;
  consigneeAddress: any;
  handleActionType: any;
  saveShipperDetails: any;
  handleInputChange: any;
  isShipperLoading: any;
  serviceTypes: any;
  handleChange: any;
  isCreateConsignee: any;
  setIsCreateConsignee: any;
  isSelectedConsignee: any;
  setIsSelectedConsignee: any;
  handleModalClose: any;
  control: any;
  errors: any;
  handleScroll: any;
}) => {
  const { t } = useTranslation();

  const { googleMapStatus } = useSelector((state: any) => state.basic);
  const { consigneeOptions } = useSelector((state: any) => state.addresses);
  const { serviceTypes } = useSelector((state: any) => state.basic);

  const [
    isShowAdditionalServiceInfoModal,
    setIsShowAdditionalServiceInfoModal,
  ] = useState(false);

  const [menuPlaceOption, setMenuPlaceOption] = useState('top');

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const rightVerticalSideContent = [
    {
      label: 'Switch Consignee',
      onclick: () => {
        setIsSelectedConsignee(false);
        setIsCreateConsignee(false);
      },
    },
    {
      label: 'Edit Consignee Information',
      onclick: () => {
        setIsCreateConsignee(true);
      },
    },
    {
      label: 'Delete Consignee',
      onclick: () => {
        handleModalClose(true, 'consignee')();
      },
    },
  ];

  const [
    isSelectedConsigneeServiceAvailable,
    setIsSelectedConsigneeServiceAvailable,
  ] = useState(false);

  useEffect(() => {
    setIsSelectedConsigneeServiceAvailable(false);

    if (selectedServices.length > 0 && serviceTypes?.DELIVERY) {
      serviceTypes.DELIVERY.map((service: any) => {
        if (selectedServices.includes(service.id)) {
          setIsSelectedConsigneeServiceAvailable(true);

          return;
        }
      });
    }
  }, [selectedServices]);

  return (
    <>
      {!isCreateConsignee ? (
        <div className="border-t border-utilityGray200">
          <div className="stepper-content-container">
            {/* Label Column - Left Side */}
            <div className="stepper-lable-wrap flex">
              <label className="stepper-label-common">
                {t('Common.Consignee')}
                <span className="text-red-500 ml-1">*</span>
              </label>
            </div>

            {/* Select Box and Content Column - Right Side */}
            <div className="flex-1 space-y-3">
              <div className="w-full">
                {!isSelectedConsignee ? (
                  <SelectBox
                    parentClassName="w-full"
                    labelClassName="form_label mb-1.5 block"
                    isClearable
                    isSearchable
                    name="consigneeId"
                    label=""
                    className={`form_control ${
                      !validForm.consigneeId
                        ? 'border border-red-500 rounded-[10px] mb-1 border-solid'
                        : ''
                    }`}
                    options={[
                      {
                        value: 'create-consignee',
                        label: <p className="text-primary">Select Consignee</p>,
                        icon: <Plus className="w-4 h-4 text-primary" />,
                        isImage: false,
                      },
                      ...(consigneeOptions || []),
                    ]}
                    menuPlaceOption={menuPlaceOption}
                    onChangeFunc={(event: any) => {
                      if (event?.value === 'create-consignee') {
                        setFormData((old: any) => ({
                          ...old,
                          consigneeId: null,
                        }));
                        setValidForm((old: any) => ({
                          ...old,
                          consigneeId: false,
                        }));
                        setIsCreateConsignee(true);
                        handleSelectChange('consigneeId')(null);
                        setIsSelectedConsignee(false);
                      } else {
                        handleSelectChange('consigneeId')(event);
                      }
                    }}
                    value={
                      formData?.consigneeId
                        ? (consigneeOptions || []).filter(
                            (val: any) => formData?.consigneeId === val.value
                          )
                        : ''
                    }
                    placeholder="Find or add a Consignee..."
                    isError={!!errors?.consigneeId?.message}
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
                    isMenuOpenManually={isMenuOpen}
                  />
                ) : (
                  <>
                    {formData.consigneeId && (
                      <div className="space-y-3">
                        {/* Consignee Info Card */}
                        <div className="rounded-lg border border-utilityGray200 bg-white shadow-xs px-3 py-4">
                          <div className="flex items-start gap-x-3">
                            <div className="flex-1">
                              <div className="text-grayLight900 text-sm font-medium">
                                {(consigneeOptions || []).find(
                                  (option: any) =>
                                    option.value === formData.consigneeId
                                )?.label || ''}
                              </div>
                              <div className="text-grayLight600 text-xs leading-[1.5] font-normal">
                                {formData.consigneeAddress?.fullAddress}
                              </div>
                            </div>
                            <RightVerticalSideContent
                              content={rightVerticalSideContent}
                            />
                          </div>

                          {/* Services */}
                          {isSelectedConsigneeServiceAvailable &&
                            serviceTypes?.DELIVERY && (
                              <div className="flex flex-wrap pt-6 -my-2">
                                {serviceTypes.DELIVERY.map((service: any) => (
                                  <>
                                    {selectedServices.includes(service.id) && (
                                      <div
                                        key={service.id}
                                        className="flex items-center gap-x-2 w-1/3 p-2"
                                      >
                                        <Check className="w-4 h-4 text-primary" />
                                        <span className="text-xs">
                                          {service.name}
                                        </span>
                                      </div>
                                    )}
                                  </>
                                ))}
                              </div>
                            )}
                        </div>

                        {/* Map */}

                        {googleMapStatus && (
                          <MapBox
                            className="rounded-lg bg-white h-full border border-utilityGray200"
                            address={
                              formData.consigneeAddress &&
                              formData.consigneeAddress.fullAddress !== ''
                                ? formData.consigneeAddress
                                : null
                            }
                            id="consigneeMap"
                            onReverseAddressFunc={handleAutocompleteChange(
                              'consigneeAddress'
                            )}
                          />
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5 border-t border-utilityGray200">
          <div className="">
            <div className="stepper-content-container">
              <div className="stepper-lable-wrap flex">
                <label className="stepper-label-common">
                  {'Consignee Name'}
                  <span className="text-red-600 ml-[2px] leading-4 text-xs">
                    *
                  </span>
                </label>
              </div>
              <div className="flex-1 space-y-3">
                <Controller
                  name="consigneeCompanyName"
                  control={control}
                  render={({ field: { onChange, value } }) => (
                    <InputText
                      inputName="consigneeCompanyName"
                      placeholder="Consignee Name"
                      className={`form_control ${
                        !validForm.consigneeCompanyName ||
                        errors.consigneeCompanyName
                          ? 'border border-red-500 border-solid'
                          : ''
                      }`}
                      label=""
                      labelClassName="mb-1.5 block"
                      value={value || formData.consigneeCompanyName}
                      onChangeFunc={(e) => {
                        onChange(e);
                        handleInputChange(e);
                      }}
                      errorText={errors.consigneeCompanyName?.message}
                    />
                  )}
                />
              </div>
            </div>
          </div>
          <div>
            <div className="stepper-content-container">
              <div className="stepper-lable-wrap flex">
                <label className="stepper-label-common">
                  {'Consignee Address'}
                  <span className="text-red-600 ml-[2px] leading-4 text-xs">
                    *
                  </span>
                </label>
              </div>
              <div className="flex-1 flex gap-x-2">
                {googleMapStatus && (
                  <>
                    <Controller
                      name="consigneeAddress"
                      control={control}
                      render={({ field: { onChange } }) => (
                        <AutoCompleteGoogle
                          mapParentClass="w-full"
                          inputName="consigneeAddress"
                          placeholder={t(
                            'QuotingHub.QuotingRequest.Enter_consignee_address'
                          )}
                          className={`form_control truncate ${
                            !validForm.consigneeAddress ||
                            errors.consigneeAddress
                              ? 'border border-red-500 border-solid'
                              : ''
                          }`}
                          label=""
                          labelClassName="mb-1.5 block"
                          isClearable
                          onChangeFunc={(e: any) => {
                            onChange(e);
                            handleAutocompleteChange('consigneeAddress')(e);
                          }}
                          onBlur={(e: any) => {
                            onChange(e);
                            handleAutocompleteChange('consigneeAddress')(e);
                          }}
                          onAddressInputChange={setConsigneeAddress}
                          value={consigneeAddress}
                          errorText={errors.consigneeAddress?.message}
                        />
                      )}
                    />
                    <ButtonCmp
                      onClick={handleActionType(
                        'consignee',
                        formData?.consigneeAddress?.fullAddress
                          ? 'addressUpdate'
                          : 'addressCreate'
                      )}
                      type="button"
                      className={`btn-outline-primary`}
                      size="md"
                      disabled={false}
                      iconSide="right"
                      icon={<ArrowUpRight className="w-4 h-4" />}
                    >
                      {'Open'}
                    </ButtonCmp>
                  </>
                )}
              </div>
            </div>
          </div>
          <div>
            <div className="stepper-content-container">
              <div className="stepper-lable-wrap flex">
                <label className="stepper-label-common flex items-center gap-x-1">
                  {t('QuotingHub.Common.Delivery_Additional_Services')}
                  <div
                    className={`cursor-pointer ${
                      isShipperLoading ? 'custom-loading' : ''
                    }`}
                    onClick={() => setIsShowAdditionalServiceInfoModal(true)}
                  >
                    <InfoCircle className="h-3.5 w-3.5 cursor-pointer text-primary" />
                  </div>
                </label>
              </div>
              <div className="flex-1 space-y-5">
                {serviceTypes?.DELIVERY && (
                  <ServiceList
                    data={serviceTypes?.DELIVERY}
                    handleChange={handleChange}
                    selectedServices={selectedServices}
                  />
                )}
                {/* Map */}

                {googleMapStatus && (
                  <MapBox
                    className="relative overflow-hidden rounded-xl bg-white h-60 shadow-[0_4px_8px_-2px_rgba(16,24,40,0.10),0_2px_4px_-2px_rgba(16,24,40,0.06)]"
                    address={
                      formData.consigneeAddress &&
                      formData.consigneeAddress.fullAddress !== ''
                        ? formData.consigneeAddress
                        : null
                    }
                    id="consigneeMap"
                    onReverseAddressFunc={handleAutocompleteChange(
                      'consigneeAddress'
                    )}
                  />
                )}

                {/* Navigation Buttons */}
                <div className="flex justify-end gap-2">
                  <ButtonCmp
                    type="button"
                    className="btn-link-secondary"
                    size="none"
                    onClick={() => {
                      setFormData((old: any) => ({
                        ...old,
                        consigneeId: null,
                      }));
                      setValidForm((old: any) => ({
                        ...old,
                        consigneeId: false,
                      }));
                      setIsCreateConsignee(false);
                      setIsSelectedConsignee(false);
                    }}
                    disabled={false}
                  >
                    {'Cancel'}
                  </ButtonCmp>
                  <ButtonCmp
                    type="button"
                    className="btn_primary"
                    iconSide="right"
                    icon={
                      <div className="flex gap-x-1.5">
                        <Command className="w-4 h-4" />
                        <Plus className="w-4 h-4" />
                        <CornerDownLeft className="w-4 h-4" />
                      </div>
                    }
                    onClick={(e: any) => {
                      e.preventDefault();
                      saveShipperDetails('consignee')();
                    }}
                    disabled={false}
                  >
                    {'Save'}
                  </ButtonCmp>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {isShowAdditionalServiceInfoModal && (
        <CommonModal
          title={t('QuotingHub.Common.Delivery_Additional_Services')}
          handleClose={() => setIsShowAdditionalServiceInfoModal(false)}
          size={'max-w-[688px]'}
        >
          <div className="p-5">
            <p className="text-sm text-gray-600">
              Additional services information will be displayed here.
            </p>
            {serviceTypes?.DELIVERY && (
              <div className="mt-4 space-y-2">
                {serviceTypes.DELIVERY.map((service: any) => (
                  <div key={service.id} className="border-b pb-2">
                    <h4 className="font-medium">{service.name}</h4>
                    {service.description && (
                      <p className="text-xs text-gray-500">
                        {service.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </CommonModal>
      )}
    </>
  );
};

export default Consignee;
