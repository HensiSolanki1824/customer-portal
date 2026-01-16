import { yupResolver } from '@hookform/resolvers/yup';
import { ArrowUpRight } from '@untitled-ui/icons-react/build/cjs';
import React, { useCallback, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import AutoCompleteGoogle from 'src/components/AutoCompleteGoogle/AutoCompleteGoogle';
import ButtonCmp from 'src/components/ButtonCmp';
import CommonModal from 'src/components/CommonModal';
import InputText from 'src/components/InputText/InputText';
import PhoneInput from 'src/components/PhoneInput/PhoneInput';
import Radio from 'src/components/Radio/Radio';
import { RootState } from 'src/redux/store';
import { loadGoogleMapsScript } from 'src/utils/CommonFunctions';

import {
  AddressType,
  IAddressForm,
  IMapAddress,
  addAddressSchema,
} from '../addressBook.const';
import { GroupedServices } from '../addressBook.helpers';
import ServiceCheckboxGroup from '../Components/ServiceCheckboxGroup';

import AdditionalServiceInfoModal from './AdditionalServiceInfoModal';
import AddressDetailsModal from './AddressDetailsModal';

interface IProps {
  handleClose: (data?: IAddressForm) => void;
  onSubmit?: (
    data: IAddressForm,
    setError: (field: string, error: { type: string; message: string }) => void
  ) => void;
  additionalServices: GroupedServices;
  addressData: IMapAddress | null;
  setAddressData: (i: IMapAddress) => {};
}

const AddAddressModal = ({
  handleClose,
  onSubmit,
  additionalServices,
  addressData,
  setAddressData,
}: IProps) => {
  // constants
  const { t } = useTranslation();
  const { googleKey } = useSelector((state: RootState) => state.basic);
  const [
    isShowAdditionalServiceInfoModal,
    setIsShowAdditionalServiceInfoModal,
  ] = useState<boolean>(false);

  const [isMapScript, setIsMapScript] = useState(false);
  const [isScriptLoading, setIsScriptLoading] = useState(false);
  const [selectedServiceInfo, setSelectedServiceInfo] = useState('');

  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);

  const handleAddressModalClose = useCallback(() => {
    setIsAddressModalOpen(false);
  }, []);

  const {
    control,
    handleSubmit,
    formState: { isValid, isSubmitted, errors },
    watch,
    trigger,
    setValue,
    setError,
  } = useForm<any>({
    resolver: yupResolver(addAddressSchema),
    defaultValues: addressData || {
      id: undefined,
      addressType: AddressType.SHIPPER,
      companyName: '',
      contact: '',
      address: '',
      pickupAdditionalService: [],
      deliveryAdditionalService: [],
      fullAddress: '',
      city: '',
      state: '',
      country: '',
      postal: '',
      latitude: '',
      longitude: '',
    },
  });

  const selectedAddressType = watch('addressType');

  const handleAddressSubmit = useCallback((data: IMapAddress) => {
    setAddressData(data);
    setValue('fullAddress', data.fullAddress);
    setValue('city', data.city);
    setValue('state', data.state);
    setValue('country', data.country);
    setValue('postal', data.postal);
    setValue('latitude', data.latitude);
    setValue('longitude', data.longitude);
    setValue('address', data.fullAddress);
    setValue('address1', data.address1);
    setValue('stateCode', data.stateCode);
    setValue('streetNumber', data.streetNumber);
    setIsAddressModalOpen(false);
  }, []);

  useEffect(() => {
    const loadScript = async () => {
      if (googleKey && !isScriptLoading && !window.google?.maps?.places) {
        setIsScriptLoading(true);

        try {
          await new Promise<void>((resolve) => {
            window.initMap = () => {
              setIsMapScript(true);
              resolve();
            };
            loadGoogleMapsScript(googleKey);
          });
        } catch (error) {
          console.error('Failed to load Google Maps script:', error);
        } finally {
          setIsScriptLoading(false);
        }
      } else if (window.google?.maps?.places) {
        setIsMapScript(true);
      }
    };

    loadScript();
  }, [googleKey, isScriptLoading]);

  const onFormSubmit = (data: IAddressForm) => onSubmit?.(data, setError);

  return (
    <>
      <CommonModal
        title={
          addressData?.id
            ? t('AddressBook.Update_Address')
            : t('AddressBook.Add_New_Address')
        }
        handleClose={() => handleClose()}
        size={'max-w-[688px]'}
        isOverflow={true}
        modalClassName=""
        primaryBtnText={
          addressData?.id ? t('Common.Save') : t('Common.Confirm')
        }
        primaryBtnDisabled={!isValid}
        primaryBtnOnClick={handleSubmit(onFormSubmit)}
        secondaryBtnText={t('Common.Cancel')}
        secondaryBtnOnClick={() => handleClose()}
      >
        <form onSubmit={handleSubmit(onFormSubmit)} className="p-5 space-y-5">
          <div className="space-y-4">
            <h6 className="text-textSecondary text-xs leading-[18px] font-medium block">
              {t('AddressBook.Select_Address_Type')}
            </h6>
            <Controller
              name="addressType"
              control={control}
              render={({ field }) => (
                <div className="flex gap-x-5 min-h-[18px] items-center">
                  <Radio
                    labelName={t('AddressBook.Shipper')}
                    labelHtmlFor="shipper"
                    id="shipper"
                    checked={field.value === AddressType.SHIPPER}
                    onChangeFunc={() => field.onChange(AddressType.SHIPPER)}
                    radioLabelClassName="normal-case"
                  />
                  <Radio
                    labelName={t('Common.Consignee')}
                    labelHtmlFor="consignee"
                    id="consignee"
                    checked={field.value === AddressType.CONSIGNEE}
                    onChangeFunc={() => field.onChange(AddressType.CONSIGNEE)}
                    radioLabelClassName="normal-case"
                  />
                  <Radio
                    labelName={t('Common.Both')}
                    labelHtmlFor="both"
                    id="both"
                    checked={field.value === AddressType.BOTH}
                    onChangeFunc={() => field.onChange(AddressType.BOTH)}
                    radioLabelClassName="normal-case"
                  />
                </div>
              )}
            />
          </div>
          <div className="flex flex-col gap-3">
            <Controller
              name="companyName"
              control={control}
              render={({ field, fieldState }) => (
                <InputText
                  parentClassName="w-full"
                  label={t('Common.Name')}
                  size="medium"
                  placeholder={t('Common.Enter_company_name')}
                  labelClassName="block mb-1.5"
                  required
                  value={field.value}
                  onChangeFunc={(e) => {
                    // Replace multiple spaces with single space and trim leading/trailing spaces
                    const normalizedValue = e.target.value.replace(/\s+/g, ' ');
                    field.onChange(normalizedValue);
                  }}
                  onBlur={() => {
                    // Trim on blur to remove leading/trailing spaces
                    const trimmedValue = field.value?.trim() || '';
                    field.onChange(trimmedValue);
                    field.onBlur();
                  }}
                  errorText={
                    fieldState?.error?.type === 'server'
                      ? fieldState.error?.message
                      : fieldState.error?.message
                      ? true
                      : false
                  }
                />
              )}
            />
            <div className="grid grid-cols-2 gap-3">
              <Controller
                name="contactName"
                control={control}
                render={({ field, fieldState }) => (
                  <InputText
                    parentClassName="flex-1"
                    label={t('Common.Contact_Name')}
                    placeholder={t('Common.Enter_contact_name')}
                    labelClassName="block mb-1.5"
                    required
                    value={field.value}
                    onChangeFunc={(e) => {
                      // Replace multiple spaces with single space
                      const normalizedValue = e.target.value.replace(
                        /\s+/g,
                        ' '
                      );
                      field.onChange(normalizedValue);
                    }}
                    onBlur={() => {
                      // Trim on blur to remove leading/trailing spaces
                      const trimmedValue = field.value?.trim() || '';
                      field.onChange(trimmedValue);
                      field.onBlur();
                    }}
                    errorText={fieldState.error?.message ? true : false}
                  />
                )}
              />

              <Controller
                name="contact"
                control={control}
                render={({ field, fieldState }) => (
                  <div className="relative flex-1">
                    <PhoneInput
                      name={'contact'}
                      label={t('Common.Contact')}
                      value={field.value}
                      onNumberChange={(
                        country: string,
                        number: number,
                        code: string
                      ) => {
                        const newValue = `${code}${number}`;
                        field.onChange(newValue);
                        setValue('countryCode', country?.toUpperCase() || '');

                        if (isSubmitted) {
                          trigger('contact');
                        }
                      }}
                      required
                      errors={errors.contact ? true : false}
                      isShowErrorMsg={fieldState.error?.message ? true : false}
                    />
                  </div>
                )}
              />
            </div>
          </div>
          {isMapScript && (
            <Controller
              name="address"
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex items-center gap-x-3">
                  <AutoCompleteGoogle
                    inputName="address"
                    mapParentClass="w-full"
                    // labelClassName="block mb-1.5"
                    label={t('Common.Address')}
                    placeholder={t(
                      'SetupAccount.OrganizationInfo.Organization_Address_Placeholder'
                    )}
                    value={field.value}
                    onChangeFunc={(addressObj: any) => {
                      if (addressObj && typeof addressObj === 'object') {
                        // Create a complete address object with all required fields
                        const completeAddressObj = {
                          fullAddress: addressObj.fullAddress || '',
                          address1: addressObj.address1 || '',
                          city: addressObj.city || '',
                          state: addressObj.state || '',
                          country: addressObj.country || '',
                          postal: addressObj.postal || '',
                          latitude: addressObj.latitude || '',
                          longitude: addressObj.longitude || '',
                          stateCode: addressObj.stateCode || '',
                          countryCode: addressObj.countryCode || '',
                          streetNumber: addressObj.streetNumber || '',
                        };

                        // Update form fields
                        field.onChange(completeAddressObj.fullAddress);
                        setValue('fullAddress', completeAddressObj.fullAddress);
                        setValue('city', completeAddressObj.city);
                        setValue('state', completeAddressObj.state);
                        setValue('country', completeAddressObj.country);
                        setValue('postal', completeAddressObj.postal);
                        setValue('latitude', completeAddressObj.latitude);
                        setValue('longitude', completeAddressObj.longitude);
                        setValue('address1', completeAddressObj.address1);
                        setValue('stateCode', completeAddressObj.stateCode);
                        setValue(
                          'streetNumber',
                          completeAddressObj.streetNumber
                        );
                        // Update address data for the details modal
                        setAddressData(completeAddressObj);

                        // Trigger validation after setting values
                        trigger(['address']);
                      }
                    }}
                    onAddressInputChange={(value: string) => {
                      field.onChange(value);

                      if (!value) {
                        // Clear all address fields if input is cleared
                        setValue('fullAddress', '');
                        setValue('city', '');
                        setValue('state', '');
                        setValue('country', '');
                        setValue('postal', '');
                        setValue('latitude', '');
                        setValue('longitude', '');
                      }
                    }}
                    onBlur={field.onBlur}
                    errorText={fieldState.error?.message ? true : false}
                    required
                    disabled={isScriptLoading}
                    className="form_control truncate"
                    showError
                    labelRight={
                      <ButtonCmp
                        type="button"
                        className={`btn-outline-primary !p-0 !border-0 !shadow-none !bg-transparent !gap-0.5 ${
                          isScriptLoading ? 'custom-loading' : ''
                        }`}
                        onClick={() => {
                          if (addressData) {
                            setIsAddressModalOpen(true);
                          }
                        }}
                        icon={
                          <ArrowUpRight className="w-4 h-4 text-primary700" />
                        }
                        iconSide="right"
                        disabled={!field.value}
                      >
                        {t('AddressBook.View_Address')}
                      </ButtonCmp>
                    }
                  />
                </div>
              )}
            />
          )}

          {(selectedAddressType === AddressType.SHIPPER ||
            selectedAddressType === AddressType.BOTH) && (
            <ServiceCheckboxGroup
              services={additionalServices.pickup}
              name="pickupAdditionalService"
              control={control}
              title={t('AddressBook.Pickup_Additional_Services')}
              showInfoIcon
              onInfoClick={() => {
                setSelectedServiceInfo('pickup');
                setIsShowAdditionalServiceInfoModal(true);
              }}
            />
          )}
          {(selectedAddressType === AddressType.BOTH ||
            selectedAddressType === AddressType.CONSIGNEE) && (
            <ServiceCheckboxGroup
              services={additionalServices.delivery}
              name="deliveryAdditionalService"
              control={control}
              title={t('AddressBook.Delivery_Additional_Services')}
              showInfoIcon
              onInfoClick={() => {
                setSelectedServiceInfo('delivery');
                setIsShowAdditionalServiceInfoModal(true);
              }}
            />
          )}
        </form>
      </CommonModal>
      {isShowAdditionalServiceInfoModal && (
        <AdditionalServiceInfoModal
          title={
            selectedServiceInfo === 'pickup'
              ? 'Pickup Additional Services'
              : 'Delivery Additional Services'
          }
          handleClose={() => setIsShowAdditionalServiceInfoModal(false)}
          services={additionalServices?.[
            selectedServiceInfo as keyof GroupedServices
          ].map((service: any) => ({
            name: service?.name,
            description: service?.description || '',
          }))}
        />
      )}
      <AddressDetailsModal
        isOpen={isAddressModalOpen}
        handleClose={handleAddressModalClose}
        addressData={addressData}
        status={true}
        setAddressData={handleAddressSubmit}
        mode="addressUpdate"
        alertMessageShow={true}
      />
    </>
  );
};

export default AddAddressModal;
