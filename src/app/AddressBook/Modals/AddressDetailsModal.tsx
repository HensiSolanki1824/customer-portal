import { ChevronDown, ChevronUp } from '@untitled-ui/icons-react/build/cjs';
import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import AlertMessage from 'src/components/AlertMessage';
import AutoCompleteGoogle from 'src/components/AutoCompleteGoogle/AutoCompleteGoogle';
import CommonModal from 'src/components/CommonModal';
import InputText from 'src/components/InputText/InputText';
import Map from 'src/components/Map/Map';
import Toggle from 'src/components/Toggle/Toggle';

const initFormData = {
  fullAddress: '',
  address1: '',
  city: '',
  state: '',
  country: '',
  postal: '',
  latitude: '',
  longitude: '',
  stateCode: '',
  countryCode: '',
  streetNumber: undefined,
};

const initValidForm = {
  fullAddress: true,
  // address1: true,
  city: true,
  state: true,
  country: true,
  postal: true,
  latitude: true,
  longitude: true,
  stateCode: true,
  countryCode: true,
};

const requiredFields = ['fullAddress', 'city', 'state', 'country', 'postal'];

const AddressDetailsModal = ({
  isOpen,
  mode,
  handleClose,
  setAddressData,
  addressData,
  status,
  alertMessageShow = false,
  isViewQuote = false,
}: any) => {
  const formRef = useRef(null);

  const [isValid, setIsValid] = useState(false);
  const [formData, setFormData] = useState<any>(initFormData);
  const [validForm, setValidForm] = useState(initValidForm);
  const [isFullAddressChanged, setIsFullAddressChanged] = useState(false);
  const [isDetailsVisible, setIsDetailsVisible] = useState(true);
  const [isSaveDisable, setIsSaveDisable] = useState(true);
  const { t } = useTranslation();

  useEffect(() => {
    if (isOpen) {
      if (
        mode === 'addressUpdate' ||
        mode === 'consigneeAddress' ||
        mode === 'shipperAddress'
      ) {
        setFormData(addressData);
        setIsFullAddressChanged(true);
      }

      if (mode === 'addressCreate') {
        setIsFullAddressChanged(false);
      }
      setIsSaveDisable(true);
    } else {
      setFormData(initFormData);
      setValidForm(initValidForm);
      setIsFullAddressChanged(false);
      setIsSaveDisable(false);
    }
  }, [isOpen]);

  const isFormValid = () => {
    let valid = true;
    const validFormData = {
      fullAddress: true,
      city: true,
      state: true,
      country: true,
      postal: true,
    };

    if (formData.fullAddress === '' || formData.fullAddress === null) {
      validFormData.fullAddress = false;
      valid = false;
    }

    if (formData.city === '' || formData.city === null) {
      validFormData.city = false;
      valid = false;
    }

    if (formData.state === '' || formData.state === null) {
      validFormData.state = false;
      valid = false;
    }

    if (formData.country === '' || formData.country === null) {
      validFormData.country = false;
      valid = false;
    }

    if (
      formData.postal === '' ||
      formData.postal === null ||
      formData.postal?.length < 4
    ) {
      validFormData.postal = false;
      valid = false;
    }

    if (!formData?.streetNumber && alertMessageShow) {
      validFormData.fullAddress = false;
      valid = false;
    }
    setValidForm({ ...validForm, ...validFormData });

    return valid;
  };

  useEffect(() => {
    let isFieldsValid = requiredFields.every(
      (requiredField) =>
        formData[requiredField] !== '' && formData[requiredField] !== null
    );

    if (formData?.postal?.length < 4) {
      isFieldsValid = false;
    }

    if (formData?.fullAddress) {
      isFormValid();
    }
    setIsValid(isFieldsValid);
  }, [formData]);

  const isFormDataChanged = () => {
    setIsSaveDisable(false);
  };

  const handleInputChange = (event: any) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
    isFormDataChanged();
  };

  const handleAutocompleteChange = (value: any) => {
    if (value.type === 'blur') {
      if (!formData.fullAddress) {
        setFormData(initFormData);
        setValidForm(initValidForm);
        setIsFullAddressChanged(false);
      }

      return;
    }

    if (alertMessageShow) {
      setValidForm(initValidForm);
    }

    setFormData(value);
    setIsFullAddressChanged(true);
    isFormDataChanged();
    // isFormValid();
  };

  const handleSubmit = async (event: any) => {
    event?.preventDefault();

    if (!isFormValid()) {
      return true;
    }
    setAddressData(formData);
    handleClose();
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      event?.preventDefault();
    }
  };

  const closeAddress = () => {
    setIsDetailsVisible(true);
    handleClose();
  };

  const MapComponent = useMemo(
    () => (
      <div
        className={`${
          isViewQuote ? 'pointer-events-none' : '!pointer-events-auto'
        }`}
      >
        {/* <p className="form_label mb-1.5">Map location</p> */}

        <Map
          address={formData}
          id={'addressMap'}
          height={261}
          onReverseAddressFunc={handleAutocompleteChange}
          className="rounded-[20px]"
          draggable={true}
        />
      </div>
    ),
    [isFullAddressChanged, formData.fullAddress]
  );

  const toggleDetails = () => {
    setIsDetailsVisible((prev) => !prev);
  };

  return (
    <>
      {isOpen && (
        <CommonModal
          title={t('Common.Address_Selection')}
          handleClose={closeAddress}
          size={'max-w-[688px]'}
          primaryBtnText={isViewQuote ? '' : t('Common.Save_Changes')}
          secondaryBtnText="Cancel"
          secondaryBtnOnClick={closeAddress}
          primaryBtnOnClick={handleSubmit}
          primaryBtnDisabled={
            !isValid ||
            (alertMessageShow && !formData?.streetNumber) ||
            isSaveDisable
          }
        >
          <form
            ref={formRef}
            className="p-5 space-y-5"
            onSubmit={handleSubmit}
            onKeyDown={handleKeyPress}
          >
            <>
              {alertMessageShow &&
                formData?.streetNumber !== undefined &&
                !formData?.streetNumber && (
                  <AlertMessage
                    className="mb-2"
                    style="error"
                    label={t('AddressBook.validation.Address_alert_message')}
                  />
                )}

              {status && (
                <AutoCompleteGoogle
                  inputName="fullAddress"
                  labelRight={
                    <div
                      className="flex items-center gap-x-2.5 cursor-pointer text-primary"
                      onClick={toggleDetails}
                    >
                      <h6 className="text-xs font-medium">
                        {t('Common.View_Details')}
                      </h6>
                      {isDetailsVisible ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </div>
                  }
                  placeholder={t('Common.Enter_address')}
                  className={`form_control truncate ${
                    isViewQuote ? 'pointer-events-none' : '!pointer-events-auto'
                  }`}
                  label={t('Common.Address')}
                  labelClassName="mb-0 block"
                  labelWrapClassName="mb-1.5 !items-center"
                  onAddressInputChange={handleAutocompleteChange}
                  onChangeFunc={handleAutocompleteChange}
                  onBlur={handleAutocompleteChange}
                  errorText={
                    !validForm.fullAddress
                      ? t('AddressBook.validation.Address_is_required')
                      : null
                  }
                  value={formData?.fullAddress}
                  inputWrapClass={`${
                    isViewQuote ? 'transparent-disabled-map-input' : ''
                  }`}
                  disabled={isViewQuote}
                />
              )}
              <div>{MapComponent}</div>
              {isDetailsVisible && (
                <div className="w-full space-y-5">
                  <div className="flex gap-5">
                    <div className=" w-1/2 ">
                      <InputText
                        inputName="streetNumber"
                        placeholder={t(
                          'AddressBook.validation.Enter_street_number'
                        )}
                        className="form_control"
                        label={t('QuotingHub.QuotingDashboard.Street_No')}
                        labelClassName="block mb-1.5"
                        value={formData.streetNumber || ''}
                        onChangeFunc={handleInputChange}
                        inputWrapClass={`${
                          isViewQuote ? 'transparent-disabled-input' : ''
                        }`}
                        isShowDisableClass={isViewQuote ? false : true}
                        disabled={isViewQuote || true}
                      />
                    </div>
                    <div className=" w-1/2 ">
                      <InputText
                        inputName="address1"
                        placeholder={t(
                          'QuotingHub.QuotingDashboard.Enter_address_1'
                        )}
                        className="form_control"
                        label={t('Common.Street')}
                        labelClassName="block mb-1.5"
                        value={formData.address1}
                        onChangeFunc={handleInputChange}
                        inputWrapClass={`${
                          isViewQuote ? 'transparent-disabled-input' : ''
                        }`}
                        isShowDisableClass={isViewQuote ? false : true}
                        disabled={isViewQuote || true}
                      />
                    </div>
                  </div>

                  <div className="flex gap-5">
                    <div className=" w-1/2 ">
                      <InputText
                        inputName="city"
                        placeholder={t('QuotingHub.Common.Enter_city')}
                        className="form_control"
                        label={t('Common.City')}
                        labelClassName="block mb-1.5"
                        value={formData.city}
                        errorText={
                          formData.fullAddress && !validForm.city
                            ? t('AddressBook.validation.City_Required')
                            : null
                        }
                        onChangeFunc={handleInputChange}
                        inputWrapClass={`${
                          isViewQuote ? 'transparent-disabled-input' : ''
                        }`}
                        isShowDisableClass={isViewQuote ? false : true}
                        disabled={isViewQuote || true}
                      />
                    </div>
                    <div className="w-1/2 ">
                      <InputText
                        inputName="postal"
                        placeholder={t('Common.Enter_postal_code')}
                        className="form_control"
                        label={t('Common.Postal_Code')}
                        labelClassName="block mb-1.5"
                        value={formData.postal}
                        errorText={
                          formData.fullAddress && !validForm.postal
                            ? t('AddressBook.validation.Postal_Code_Required')
                            : null
                        }
                        onChangeFunc={handleInputChange}
                        inputWrapClass={`${
                          isViewQuote ? 'transparent-disabled-input' : ''
                        }`}
                        isShowDisableClass={isViewQuote ? false : true}
                        disabled={isViewQuote || true}
                      />
                    </div>
                  </div>
                  <div className="flex gap-5">
                    <div className="w-1/2">
                      <InputText
                        inputName="state"
                        placeholder={t('Common.Enter_state')}
                        className="form_control"
                        label={t('Common.State')}
                        labelClassName="block mb-1.5"
                        value={formData.state}
                        errorText={
                          formData.fullAddress && !validForm.state
                            ? t('AddressBook.validation.State_Required')
                            : null
                        }
                        onChangeFunc={handleInputChange}
                        inputWrapClass={`${
                          isViewQuote ? 'transparent-disabled-input' : ''
                        }`}
                        isShowDisableClass={isViewQuote ? false : true}
                        disabled={isViewQuote || true}
                      />
                    </div>
                    <div className="w-1/2">
                      <InputText
                        inputName="country"
                        placeholder={t('Common.Enter_country')}
                        className="form_control"
                        label={t('Common.Country')}
                        labelClassName="block mb-1.5"
                        value={formData.country}
                        errorText={
                          formData.fullAddress && !validForm.country
                            ? t('AddressBook.validation.Country_Required')
                            : null
                        }
                        onChangeFunc={handleInputChange}
                        inputWrapClass={`${
                          isViewQuote ? 'transparent-disabled-input' : ''
                        }`}
                        isShowDisableClass={isViewQuote ? false : true}
                        disabled={isViewQuote || true}
                      />
                    </div>
                  </div>
                </div>
              )}
            </>
            {/* </AccordionCmp> */}
            <div className="py-3 px-4 border border-utilityGray200 bg-white rounded-lg hidden">
              <Toggle
                label={t(
                  'QuotingHub.QuotingDashboard.Push_update_to_Customer_Portal'
                )}
                labelPosition="left"
                isChecked={true}
                onChange={() => {}}
                labelClassName="justify-between"
                labelTextClassName="!text-primary text-xs !fonr-semibold"
              />
            </div>
          </form>
        </CommonModal>
      )}
    </>
  );
};
export default memo(AddressDetailsModal);
