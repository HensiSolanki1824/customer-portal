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

const Shipper = ({
  formData,
  setFormData,
  validForm,
  setValidForm,
  handleSelectChange,
  handleActionType,
  saveShipperDetails,
  handleAutocompleteChange,
  setShipperAddress,
  handleInputChange,
  shipperAddress,
  isShipperLoading,
  selectedServices,
  handleChange,
  isCreateShipper,
  setIsCreateShipper,
  handleModalClose,
  isSelectedShipper,
  setIsSelectedShipper,
  control,
  errors,
}: {
  formData: any;
  setFormData: any;
  validForm: any;
  setValidForm: any;
  handleSelectChange: any;
  handleActionType: any;
  saveShipperDetails: any;
  handleAutocompleteChange: any;
  setShipperAddress: any;
  handleInputChange: any;
  shipperAddress: any;
  isShipperLoading: any;
  selectedServices: any;
  handleChange: any;
  isCreateShipper: any;
  setIsCreateShipper: any;
  handleModalClose: any;
  isSelectedShipper: any;
  setIsSelectedShipper: any;
  control: any;
  errors: any;
}) => {
  const { t } = useTranslation();

  const [
    isShowAdditionalServiceInfoModal,
    setIsShowAdditionalServiceInfoModal,
  ] = useState(false);

  const { googleMapStatus } = useSelector((state: any) => state.basic);
  const { shipperOptions } = useSelector((state: any) => state.addresses);
  const { serviceTypes } = useSelector((state: any) => state.basic);

  const rightVerticalSideContent = [
    {
      label: 'Switch Shipper',
      onclick: () => {
        setIsSelectedShipper(false);
        setIsCreateShipper(false);
      },
    },
    {
      label: 'Edit Shipper Information',
      onclick: () => {
        setIsCreateShipper(true);
      },
    },
    {
      label: 'Delete Shipper',
      onclick: () => {
        handleModalClose(true, 'shipper')();
      },
    },
  ];

  const [
    isSelectedShipperServiceAvailable,
    setIsSelectedShipperServiceAvailable,
  ] = useState(false);

  useEffect(() => {
    setIsSelectedShipperServiceAvailable(false);

    if (selectedServices.length > 0 && serviceTypes?.PICKUP) {
      serviceTypes.PICKUP.map((service: any) => {
        if (selectedServices.includes(service.id)) {
          setIsSelectedShipperServiceAvailable(true);

          return;
        }
      });
    }
  }, [selectedServices]);

  return (
    <>
      {!isCreateShipper ? (
        <div className="">
          <div className="stepper-content-container">
            {/* Label Column - Left Side */}
            <div className="stepper-lable-wrap flex">
              <label className="stepper-label-common">
                {t('Common.Shipper')}
                <span className="text-red-600 ml-[2px] leading-4 text-xs">
                  *
                </span>
              </label>
            </div>

            {/* Select Box and Content Column - Right Side */}
            <div className="flex-1 space-y-3">
              <div className="w-full">
                {!isSelectedShipper ? (
                  <SelectBox
                    parentClassName="w-full"
                    labelClassName="form_label mb-1.5 block"
                    isClearable
                    isSearchable
                    name="shipperId"
                    label=""
                    className={`form_control ${
                      errors?.shipperId?.message
                        ? 'border border-red-500 rounded-[10px] mb-1 border-solid'
                        : ''
                    }`}
                    options={[
                      {
                        value: 'create-shipper',
                        label: <p className="text-primary">Select Shipper</p>,
                        icon: <Plus className="w-4 h-4 text-primary" />,
                        isImage: false,
                      },
                      ...(shipperOptions || []),
                    ]}
                    onChangeFunc={(event: any) => {
                      if (event?.value === 'create-shipper') {
                        setFormData((old: any) => ({
                          ...old,
                          shipperId: null,
                        }));
                        setValidForm((old: any) => ({
                          ...old,
                          shipperId: false,
                        }));

                        setIsCreateShipper(true);
                        handleSelectChange('shipperId')(null);
                        setIsSelectedShipper(false);
                      } else {
                        handleSelectChange('shipperId')(event);
                      }
                    }}
                    value={
                      formData?.shipperId
                        ? (shipperOptions || []).filter(
                            (val: any) => formData?.shipperId === val.value
                          )
                        : ''
                    }
                    placeholder="Find or add a shipper..."
                    isError={!!errors?.shipperId?.message}
                  />
                ) : (
                  <>
                    {formData.shipperId && (
                      <div className="space-y-3">
                        {/* Shipper Info Card */}
                        <div className="rounded-lg border border-utilityGray200 bg-white shadow-xs px-3 py-4">
                          <div className="flex items-start gap-x-3">
                            <div className="flex-1">
                              <div className="text-grayLight900 text-sm font-medium">
                                {(shipperOptions || []).find(
                                  (option: any) =>
                                    option.value === formData.shipperId
                                )?.label || ''}
                              </div>
                              <div className="text-grayLight600 text-xs leading-[1.5] font-normal">
                                {formData.shipperAddress?.fullAddress}
                              </div>
                            </div>
                            <RightVerticalSideContent
                              content={rightVerticalSideContent}
                            />
                          </div>

                          {/* Services */}
                          {isSelectedShipperServiceAvailable &&
                            serviceTypes?.PICKUP && (
                              <div className="flex flex-wrap pt-6 -m-2">
                                {serviceTypes.PICKUP.map((service: any) => (
                                  <>
                                    {selectedServices.includes(service.id) && (
                                      <div
                                        key={service.id}
                                        className="flex gap-x-2 w-1/3 p-2"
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
                              formData.shipperAddress &&
                              formData.shipperAddress.fullAddress !== ''
                                ? formData.shipperAddress
                                : null
                            }
                            id="shipperMap"
                            onReverseAddressFunc={handleAutocompleteChange(
                              'shipperAddress'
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
        <div className="space-y-5">
          <div>
            <div className="stepper-content-container">
              <div className="stepper-lable-wrap flex">
                <label className="stepper-label-common">
                  {'Shipper Name'}
                  <span className="text-red-600 ml-[2px] leading-4 text-xs">
                    *
                  </span>
                </label>
              </div>
              <div className="flex-1 space-y-3">
                <Controller
                  name="shipperCompanyName"
                  control={control}
                  render={({ field: { onChange, value } }) => (
                    <InputText
                      inputName="shipperCompanyName"
                      placeholder="Shipper Name"
                      className={`form_control ${
                        !validForm.shipperCompanyName ||
                        errors.shipperCompanyName
                          ? 'border border-red-500 border-solid'
                          : ''
                      }`}
                      label=""
                      labelClassName="mb-1.5 block"
                      value={value || formData.shipperCompanyName}
                      onChangeFunc={(e) => {
                        onChange(e);
                        handleInputChange(e);
                      }}
                      errorText={errors.shipperCompanyName?.message}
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
                  {'Shipper Address'}
                  <span className="text-red-600 ml-[2px] leading-4 text-xs">
                    *
                  </span>
                </label>
              </div>
              <div className="flex-1 flex gap-x-2">
                {googleMapStatus && (
                  <>
                    <Controller
                      name="shipperAddress"
                      control={control}
                      render={({ field: { onChange } }) => (
                        <AutoCompleteGoogle
                          mapParentClass="w-full"
                          inputName="shipperAddress"
                          placeholder="Enter shipper address"
                          className={`form_control truncate ${
                            !validForm.shipperAddress || errors.shipperAddress
                              ? 'border border-red-500 border-solid'
                              : ''
                          }`}
                          label=""
                          labelClassName="mb-1.5 block"
                          isClearable
                          onChangeFunc={(e: any) => {
                            onChange(e);
                            handleAutocompleteChange('shipperAddress')(e);
                          }}
                          onBlur={(e: any) => {
                            onChange(e);
                            handleAutocompleteChange('shipperAddress')(e);
                          }}
                          onAddressInputChange={setShipperAddress}
                          value={shipperAddress}
                          errorText={errors.shipperAddress?.message}
                        />
                      )}
                    />
                    <ButtonCmp
                      onClick={handleActionType(
                        'shipper',
                        formData?.shipperAddress?.fullAddress
                          ? 'addressUpdate'
                          : 'addressCreate'
                      )}
                      type="button"
                      className={`btn-outline-primary`}
                      disabled={false}
                      iconSide="right"
                      size="md"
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
                  {t('QuotingHub.Common.Pickup_Additional_Services')}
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
                {serviceTypes?.PICKUP && (
                  <ServiceList
                    data={serviceTypes?.PICKUP}
                    handleChange={handleChange}
                    selectedServices={selectedServices}
                  />
                )}
                {/* Map */}

                {googleMapStatus && (
                  <MapBox
                    className="relative overflow-hidden rounded-xl bg-white h-60 shadow-[0_4px_8px_-2px_rgba(16,24,40,0.10),0_2px_4px_-2px_rgba(16,24,40,0.06)]"
                    address={
                      formData.shipperAddress &&
                      formData.shipperAddress.fullAddress !== ''
                        ? formData.shipperAddress
                        : null
                    }
                    id="shipperMap"
                    onReverseAddressFunc={handleAutocompleteChange(
                      'shipperAddress'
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
                      setFormData((old: any) => ({ ...old, shipperId: null }));
                      setValidForm((old: any) => ({
                        ...old,
                        shipperId: false,
                      }));
                      setIsCreateShipper(false);
                      setIsSelectedShipper(false);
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
                      saveShipperDetails('shipper')();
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
          title={t('QuotingHub.Common.Pickup_Additional_Services')}
          handleClose={() => setIsShowAdditionalServiceInfoModal(false)}
          size={'max-w-[688px]'}
        >
          <div className="p-5">
            <p className="text-sm text-gray-600">
              Additional services information will be displayed here.
            </p>
            {serviceTypes?.PICKUP && (
              <div className="mt-4 space-y-2">
                {serviceTypes.PICKUP.map((service: any) => (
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

export default Shipper;
