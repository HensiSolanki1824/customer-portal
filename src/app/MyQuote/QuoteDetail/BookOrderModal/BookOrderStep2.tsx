import { yupResolver } from '@hookform/resolvers/yup';
import {
  ArrowUpRight,
  Clock,
  InfoCircle,
} from '@untitled-ui/icons-react/build/cjs';
import { isValidPhoneNumber } from 'libphonenumber-js';
import moment from 'moment';
import React, {
  useCallback,
  useState,
  useRef,
  useEffect,
  forwardRef,
  useImperativeHandle,
} from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import AutoCompleteGoogle from 'src/components/AutoCompleteGoogle/AutoCompleteGoogle';
import ButtonCmp from 'src/components/ButtonCmp';
import CheckBox from 'src/components/CheckBox';
import DateSelect from 'src/components/DateSelect/DateSelect';
import InputText from 'src/components/InputText/InputText';
import NotFoundUI from 'src/components/NotFoundUI';
import PhoneInput from 'src/components/PhoneInput/PhoneInput';
import SelectBox from 'src/components/SelectBox/SelectBox';
import {
  formatDateValue,
  getDateWithSuffixFormat,
} from 'src/utils/CommonFunctions';
import * as yup from 'yup';

import { BookOrderStepProps } from './types';

// Form validation schema for Step 2
interface BookOrderStep2FormData {
  consigneeDetails?: {
    id?: number | null;
    companyName?: string;
    address?: {
      fullAddress?: string;
      address1?: string;
      streetNumber?: string | null;
      city?: string;
      state?: string;
      stateCode?: string;
      country?: string;
      countryCode?: string;
      postal?: string;
      latitude?: string;
      longitude?: string;
    };
    contact?: {
      id?: number;
      name?: string;
      phoneNumber?: string;
      email?: string;
    };
    delivery?: {
      date?: string;
      time?: string;
      startTime?: string;
      endTime?: string;
      isWindow?: boolean;
    };
  };
}

interface BookOrderStep2RefMethods {
  triggerValidation: () => Promise<boolean>;
  getFormData: () => BookOrderStep2FormData;
  resetForm: (data?: any) => void;
}

const createValidationSchema = (t: (key: string) => string) =>
  yup.object().shape({
    consigneeDetails: yup.object().shape({
      id: yup.number().nullable().notRequired(),
      companyName: yup
        .string()
        .required(
          t('BookOrder.Company_Name_Required') || 'Company name is required'
        )
        .trim(),
      address: yup.object().shape({
        fullAddress: yup
          .string()
          .required(t('BookOrder.Address_Required') || 'Address is required')
          .trim(),
        address1: yup.string().notRequired(),
        streetNumber: yup.string().nullable().notRequired(),
        city: yup
          .string()
          .required(`${t('Common.City_Required')} ` || 'City is required')
          .trim(),
        state: yup
          .string()
          .required(`${t('Common.State_Required')} ` || 'State is required')
          .trim(),
        stateCode: yup.string().notRequired(),
        country: yup.string().notRequired(),
        countryCode: yup.string().notRequired(),
        postal: yup
          .string()
          .required(
            `${t('Common.Postal_Code_Required')} ` || 'Postal code is required'
          )
          .min(
            4,
            t('Common.Postal_Code_Min_Length') ||
              'Postal code must be at least 4 characters'
          )
          .trim(),
        latitude: yup.string().notRequired(),
        longitude: yup.string().notRequired(),
      }),
      contact: yup.object().shape({
        id: yup.number().optional(),
        name: yup
          .string()
          .required(
            t('BookOrder.Contact_Name_Required') || 'Contact name is required'
          )
          .trim(),
        phoneNumber: yup
          .string()
          .required(
            t('BookOrder.Phone_Number_Required') || 'Phone number is required'
          )
          .test(
            'is-valid-phone',
            t('BookOrder.Invalid_Phone') || 'Please enter a valid phone number',
            (value) => {
              if (!value) return false;

              try {
                return isValidPhoneNumber(value);
              } catch (error) {
                return false;
              }
            }
          ),
        email: yup
          .string()
          .required(t('BookOrder.Email_Required') || 'Email is required')
          .email(
            t('BookOrder.Invalid_Email') || 'Please enter a valid email address'
          )
          .trim(),
      }),
      delivery: yup.object().shape({
        date: yup
          .string()
          .required(
            t('BookOrder.Delivery_Date_Required') || 'Delivery date is required'
          ),
        time: yup
          .string()
          .optional()
          .when('isWindow', {
            is: false,
            then: (schema) =>
              schema.required(
                t('BookOrder.Delivery_Time_Required') ||
                  'Delivery time is required'
              ),
            otherwise: (schema) => schema.optional(),
          }),
        startTime: yup
          .string()
          .optional()
          .when('isWindow', {
            is: true,
            then: (schema) =>
              schema.required(
                t('BookOrder.Start_Time_Required') || 'Start time is required'
              ),
            otherwise: (schema) => schema.optional(),
          }),
        endTime: yup
          .string()
          .optional()
          .when('isWindow', {
            is: true,
            then: (schema) =>
              schema.required(
                t('BookOrder.End_Time_Required') || 'End time is required'
              ),
            otherwise: (schema) => schema.optional(),
          }),
        isWindow: yup.boolean().default(false),
      }),
    }),
  });

interface BookOrderStep2Props extends BookOrderStepProps {
  onValidation: (isValid: boolean) => void;
  contactOptions?: any[];
  isContactLoading?: boolean;
  setSearchContact?: (search: string) => void;
  selectedConsigneeOption?: any[];
}

const BookOrderStep2 = forwardRef<
  BookOrderStep2RefMethods,
  BookOrderStep2Props
>(
  (
    {
      formData,
      onFormDataChange,
      onValidation,
      serviceTypes,
      isServiceLoading,
      setIsShowAdditionalServiceInfoModal,
      handleActionType,
      selectedServices,
      onServiceChange,
      selectedConsigneeOption,
      appearance,
      browserTimezone,
      contactOptions,
      isContactLoading,
      setSearchContact,
    },
    ref
  ) => {
    const { t } = useTranslation();

    const {
      control,
      watch,
      setValue,
      trigger,
      reset,
      formState: { isValid },
    } = useForm<BookOrderStep2FormData>({
      resolver: yupResolver(createValidationSchema(t)) as any,
      defaultValues: {
        consigneeDetails: {
          id: formData?.consigneeDetails?.id || null,
          companyName: formData?.consigneeDetails?.companyName || '',
          address: {
            fullAddress: formData?.consigneeDetails?.address?.fullAddress || '',
            address1: formData?.consigneeDetails?.address?.address1 || '',
            streetNumber:
              formData?.consigneeDetails?.address?.streetNumber || null,
            city: formData?.consigneeDetails?.address?.city || '',
            state: formData?.consigneeDetails?.address?.state || '',
            stateCode: formData?.consigneeDetails?.address?.stateCode || '',
            country: formData?.consigneeDetails?.address?.country || '',
            countryCode: formData?.consigneeDetails?.address?.countryCode || '',
            postal: formData?.consigneeDetails?.address?.postal || '',
            latitude: formData?.consigneeDetails?.address?.latitude || '',
            longitude: formData?.consigneeDetails?.address?.longitude || '',
          },
          contact: {
            id: formData?.consigneeDetails?.contact?.id || undefined,
            name: formData?.consigneeDetails?.contact?.name || '',
            phoneNumber: formData?.consigneeDetails?.contact?.phoneNumber || '',
            email: formData?.consigneeDetails?.contact?.email || '',
          },
          delivery: {
            date:
              formData?.consigneeDetails?.delivery?.date ||
              new Date().toISOString(),
            time: formData?.consigneeDetails?.delivery?.time || '',
            startTime: formData?.consigneeDetails?.delivery?.startTime || '',
            endTime: formData?.consigneeDetails?.delivery?.endTime || '',
            isWindow: formData?.consigneeDetails?.delivery?.isWindow || false,
          },
        },
      },
      mode: 'onChange',
      reValidateMode: 'onChange',
    });

    // Watch form values for changes
    const currentFormValues = watch();
    const [searchContact, setSearchContactState] = useState('');
    const abortControllerRef = useRef<AbortController | null>(null);
    const isSetValueRef = useRef<boolean>(false);

    // Notify parent of form validity changes
    useEffect(() => {
      if (onValidation) {
        onValidation(isValid);
      }
    }, [isValid, onValidation]);

    // Update parent form data when local form changes (with debounce to prevent infinite loops)
    useEffect(() => {
      if (!onFormDataChange) return;

      const timeoutId = setTimeout(() => {
        // Directly pass the nested structure + legacy flat fields for compatibility
        const formattedData = {
          consigneeDetails: currentFormValues.consigneeDetails as any,
          // Legacy flat fields for backward compatibility
          consigneeId: currentFormValues.consigneeDetails.id,
          consigneeCompanyName: currentFormValues.consigneeDetails.companyName,
          consigneeFullAddress:
            currentFormValues.consigneeDetails.address.fullAddress,
          consigneeAddress1:
            currentFormValues.consigneeDetails.address.address1,
          consigneeStreetNumber:
            currentFormValues.consigneeDetails.address.streetNumber,
          consigneeCity: currentFormValues.consigneeDetails.address.city,
          consigneeState: currentFormValues.consigneeDetails.address.state,
          consigneeStateCode:
            currentFormValues.consigneeDetails.address.stateCode,
          consigneeCountry: currentFormValues.consigneeDetails.address.country,
          consigneeCountryCode:
            currentFormValues.consigneeDetails.address.countryCode,
          consigneePostal: currentFormValues.consigneeDetails.address.postal,
          consigneeLatitude:
            currentFormValues.consigneeDetails.address.latitude,
          consigneeLongitude:
            currentFormValues.consigneeDetails.address.longitude,
          consigneeName: currentFormValues.consigneeDetails.contact.name,
          consigneePhoneNumber:
            currentFormValues.consigneeDetails.contact.phoneNumber,
          consigneeEmail: currentFormValues.consigneeDetails.contact.email,
          deliveryDate: currentFormValues.consigneeDetails.delivery.date,
          deliveryTime: currentFormValues.consigneeDetails.delivery.time,
          deliveryStartTime:
            currentFormValues.consigneeDetails.delivery.startTime,
          deliveryEndTime: currentFormValues.consigneeDetails.delivery.endTime,
          deliveryIsWindow:
            currentFormValues.consigneeDetails.delivery.isWindow,
        };

        // Only update if values have actually changed
        const hasChanges =
          JSON.stringify(formattedData.consigneeDetails) !==
          JSON.stringify(formData?.consigneeDetails);

        if (hasChanges) {
          onFormDataChange(formattedData);
        }
      }, 100); // Small debounce to prevent excessive updates

      return () => clearTimeout(timeoutId);
    }, [
      JSON.stringify(currentFormValues.consigneeDetails),
      onFormDataChange,
      formData?.consigneeDetails,
    ]);

    // Sync form with external formData changes (only when quote changes)
    useEffect(() => {
      if (!formData?.id || !formData?.consigneeDetails) return;

      const newFormData = {
        consigneeDetails: {
          id: formData.consigneeDetails.id || null,
          companyName: formData.consigneeDetails.companyName || '',
          address: {
            fullAddress: formData.consigneeDetails.address?.fullAddress || '',
            address1: formData.consigneeDetails.address?.address1 || '',
            streetNumber:
              formData.consigneeDetails.address?.streetNumber || null,
            city: formData.consigneeDetails.address?.city || '',
            state: formData.consigneeDetails.address?.state || '',
            stateCode: formData.consigneeDetails.address?.stateCode || '',
            country: formData.consigneeDetails.address?.country || '',
            countryCode: formData.consigneeDetails.address?.countryCode || '',
            postal: formData.consigneeDetails.address?.postal || '',
            latitude: formData.consigneeDetails.address?.latitude || '',
            longitude: formData.consigneeDetails.address?.longitude || '',
          },
          contact: {
            id: formData.consigneeDetails.contact?.id || undefined,
            name: formData.consigneeDetails.contact?.name || '',
            phoneNumber: formData.consigneeDetails.contact?.phoneNumber || '',
            email: formData.consigneeDetails.contact?.email || '',
          },
          delivery: {
            date:
              formData.consigneeDetails.delivery?.date ||
              new Date().toISOString(),
            time: formData.consigneeDetails.delivery?.time || '',
            startTime: formData.consigneeDetails.delivery?.startTime || '',
            endTime: formData.consigneeDetails.delivery?.endTime || '',
            isWindow: formData.consigneeDetails.delivery?.isWindow || false,
          },
        },
      };

      // Only reset if the form values are actually different
      const currentValues = watch();
      const needsReset =
        JSON.stringify(newFormData.consigneeDetails) !==
        JSON.stringify(currentValues.consigneeDetails);

      if (needsReset) {
        reset(newFormData);
      }
    }, [formData?.id, reset, watch]); // Only depend on the quote ID to avoid loops

    // Expose methods to parent component
    useImperativeHandle(ref, () => ({
      triggerValidation: async () => {
        const isCorrect = await trigger();

        return isCorrect;
      },
      getFormData: () => watch(),
      resetForm: (data?: any) => reset(data),
    }));

    // Handler for address changes from Google AutoComplete
    const handleAddressChange = useCallback(
      (value: any) => {
        // Update multiple address fields at once using nested paths
        setValue(
          'consigneeDetails.address.fullAddress',
          value?.fullAddress || ''
        );
        setValue('consigneeDetails.address.address1', value?.address1 || '');
        setValue('consigneeDetails.address.city', value?.city || '');
        setValue('consigneeDetails.address.state', value?.state || '');
        setValue('consigneeDetails.address.country', value?.country || '');
        setValue('consigneeDetails.address.postal', value?.postal || '');
        setValue('consigneeDetails.address.latitude', value?.latitude || '');
        setValue('consigneeDetails.address.longitude', value?.longitude || '');
        setValue('consigneeDetails.address.stateCode', value?.stateCode || '');
        setValue(
          'consigneeDetails.address.countryCode',
          value?.countryCode || ''
        );
        setValue(
          'consigneeDetails.address.streetNumber',
          value?.streetNumber || null
        );

        // Trigger validation for all address fields
        trigger([
          'consigneeDetails.address.fullAddress',
          'consigneeDetails.address.city',
          'consigneeDetails.address.state',
          'consigneeDetails.address.postal',
        ]);
      },
      [setValue, trigger]
    );

    // Handler for consignee selection from dropdown
    const handleConsigneeSelect = useCallback(
      (selectedConsignee: any) => {
        if (selectedConsignee) {
          // Update form with selected consignee data using nested paths
          setValue('consigneeDetails.id', selectedConsignee.value);
          setValue(
            'consigneeDetails.companyName',
            selectedConsignee.companyName || ''
          );
          setValue(
            'consigneeDetails.address.fullAddress',
            selectedConsignee.fullAddress || ''
          );
          setValue(
            'consigneeDetails.address.city',
            selectedConsignee.city || ''
          );
          setValue(
            'consigneeDetails.address.state',
            selectedConsignee.state || ''
          );
          setValue(
            'consigneeDetails.address.postal',
            selectedConsignee.postal || ''
          );

          // Trigger validation
          trigger([
            'consigneeDetails.id',
            'consigneeDetails.companyName',
            'consigneeDetails.address.fullAddress',
            'consigneeDetails.address.city',
            'consigneeDetails.address.state',
            'consigneeDetails.address.postal',
          ]);
        }
      },
      [setValue, trigger]
    );

    // Handler for contact selection from dropdown
    const handleContactSelect = useCallback(
      (selectedContact: any) => {
        if (selectedContact) {
          // Update form with selected contact data using nested paths
          setValue('consigneeDetails.contact.id', selectedContact.value);
          setValue('consigneeDetails.contact.name', selectedContact.name || '');
          setValue(
            'consigneeDetails.contact.phoneNumber',
            selectedContact.phoneNumber || ''
          );
          setValue(
            'consigneeDetails.contact.email',
            selectedContact.email || ''
          );

          // Trigger validation for contact fields
          trigger([
            'consigneeDetails.contact.id',
            'consigneeDetails.contact.name',
            'consigneeDetails.contact.phoneNumber',
            'consigneeDetails.contact.email',
          ]);
        }
      },
      [setValue, trigger]
    );

    // Handler for delivery date changes
    const handleDeliveryDateChange = useCallback(
      (event: any) => {
        const { name, value } = event;
        const formattedDate = moment(value)
          .tz(
            appearance?.timezone ??
              Intl.DateTimeFormat().resolvedOptions().timeZone
          )
          .format('YYYY-MM-DD HH:mm:ss');

        if (name === 'deliveryDate') {
          setValue('consigneeDetails.delivery.date', formattedDate);
          trigger('consigneeDetails.delivery.date');
        }
      },
      [setValue, trigger, appearance]
    );

    // Handler for consignee service changes
    const handleConsigneeServiceChange = useCallback(
      (serviceId: number, checked: boolean) => {
        let updatedServices: number[];

        if (checked) {
          updatedServices = [...(selectedServices || []), serviceId];
        } else {
          updatedServices = (selectedServices || []).filter(
            (id: number) => id !== serviceId
          );
        }

        onServiceChange?.(updatedServices);
      },
      [selectedServices, onServiceChange]
    );

    const handleConsigneeServiceChangeEvent = useCallback(
      (e: any) => {
        const { value, checked } = e.target;
        const serviceId = parseInt(value);
        handleConsigneeServiceChange(serviceId, checked);
      },
      [handleConsigneeServiceChange]
    );

    // Contact options processing
    const contactOptionsProcessed = contactOptions || [
      {
        label: 'Test Company',
        value: '1',
        name: 'John Doe',
        phoneNumber: '+1234567890',
        email: 'john@test.com',
      },
      {
        label: 'Test Company 2',
        value: '2',
        name: 'Jane Smith',
        phoneNumber: '+1987654321',
        email: 'jane@test.com',
      },
    ];

    const searchDebounce = useCallback(
      (debSearch: string) => {
        setSearchContactState(debSearch);

        if (setSearchContact) {
          setSearchContact(debSearch);
        }
      },
      [setSearchContact]
    );

    return (
      <div className="space-y-6">
        <div className="space-y-1.5">
          <h6 className="text-grayLight900 text-xs font-medium">
            {t('BookOrder.Consignee')}
          </h6>
          <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25 flex flex-wrap gap-x-2">
            <Controller
              name="consigneeDetails.id"
              control={control}
              render={({ field, fieldState }) => (
                <SelectBox
                  parentClassName="w-full"
                  label={t('BookOrder.Consignee')}
                  labelClassName="form_label mb-1.5 block"
                  className={`form_control ${
                    fieldState.error
                      ? 'border border-red-500 rounded-[10px] mb-1 border-solid'
                      : ''
                  }`}
                  value={
                    field.value
                      ? selectedConsigneeOption?.find(
                          (val: any) => field.value === val?.value
                        )
                      : ''
                  }
                  options={selectedConsigneeOption || []}
                  onChangeFunc={(selectedOption: any) => {
                    handleConsigneeSelect(selectedOption);
                  }}
                  placeholder={t('BookOrder.Select_Consignee')}
                  errorText={fieldState.error?.message}
                  isClearable
                  isSearchable
                />
              )}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between items-center gap-x-1.5">
            <h6 className="text-grayLight900 text-xs font-medium">
              {t('BookOrder.Delivery_Date_Time')}
            </h6>
            <Controller
              name="consigneeDetails.delivery.isWindow"
              control={control}
              render={({ field }) => (
                <CheckBox
                  id="deliveryWindow"
                  name="DeliveryWindow"
                  label={t('BookOrder.Delivery_Window')}
                  labelHtmlFor="deliveryWindow"
                  labelClassName="text-primary700"
                  classes="mt-px"
                  checked={field.value}
                  onChangeFunc={(e: any) => {
                    field.onChange(e.target.checked);
                  }}
                />
              )}
            />
          </div>
          <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25">
            <div className="flex flex-wrap [&>*]:px-1 -mx-1">
              <Controller
                name="consigneeDetails.delivery.date"
                control={control}
                render={({ field, fieldState }) => (
                  <DateSelect
                    label={t('BookOrder.Date')}
                    inputName="deliveryDate"
                    className={`form_control ${
                      fieldState.error
                        ? 'border border-red-500 mb-1 border-solid'
                        : ''
                    }`}
                    placeholder={t('BookOrder.Select_Date')}
                    dateFormat="dd/MM/yyyy"
                    minDate={moment().toDate()}
                    selected={
                      field.value && moment(field.value).isValid()
                        ? moment(field.value)
                            .tz(appearance?.timezone ?? browserTimezone)
                            .toDate()
                        : null
                    }
                    value={
                      field.value
                        ? getDateWithSuffixFormat(formatDateValue(field.value))
                        : ''
                    }
                    errorText={fieldState.error?.message}
                    onChangeFunc={(event: any) => {
                      handleDeliveryDateChange({
                        ...event,
                        name: 'deliveryDate',
                      });
                    }}
                    parentClassName="datepicker-w-auto one-month-datepicker max-sm:mt-4 w-1/2"
                  />
                )}
              />
              {!currentFormValues.consigneeDetails.delivery.isWindow ? (
                <Controller
                  name="consigneeDetails.delivery.time"
                  control={control}
                  render={({ field, fieldState }) => (
                    <InputText
                      label={t('BookOrder.Time')}
                      labelClassName="block mb-1.5"
                      inputName="time"
                      placeholder={t('BookOrder.Time_Format')}
                      parentClassName="flex-1"
                      value={field.value}
                      className={
                        fieldState.error
                          ? 'form_control border border-red-500 border-solid'
                          : 'form_control'
                      }
                      errorText={fieldState.error?.message}
                      onChangeFunc={(e: any) => {
                        field.onChange(e.target.value);
                      }}
                      icon={
                        <div className="absolute top-1/2 -translate-y-1/2 right-3">
                          <Clock className="h-4 w-4" />
                        </div>
                      }
                    />
                  )}
                />
              ) : (
                <>
                  <Controller
                    name="consigneeDetails.delivery.startTime"
                    control={control}
                    render={({ field, fieldState }) => (
                      <InputText
                        label={t('BookOrder.Start_Time')}
                        labelClassName="block mb-1.5"
                        inputName="startTime"
                        placeholder={t('BookOrder.Time_Format')}
                        parentClassName="flex-1"
                        value={field.value}
                        className={
                          fieldState.error
                            ? 'form_control border border-red-500 border-solid'
                            : 'form_control'
                        }
                        errorText={fieldState.error?.message}
                        onChangeFunc={(e: any) => {
                          field.onChange(e.target.value);
                        }}
                        icon={
                          <div className="absolute top-1/2 -translate-y-1/2 right-3">
                            <Clock className="h-4 w-4" />
                          </div>
                        }
                      />
                    )}
                  />
                  <Controller
                    name="consigneeDetails.delivery.endTime"
                    control={control}
                    render={({ field, fieldState }) => (
                      <InputText
                        label={t('BookOrder.End_Time')}
                        labelClassName="block mb-1.5"
                        inputName="endTime"
                        placeholder={t('BookOrder.Time_Format')}
                        parentClassName="flex-1"
                        value={field.value}
                        className={
                          fieldState.error
                            ? 'form_control border border-red-500 border-solid'
                            : 'form_control'
                        }
                        errorText={fieldState.error?.message}
                        onChangeFunc={(e: any) => {
                          field.onChange(e.target.value);
                        }}
                        icon={
                          <div className="absolute top-1/2 -translate-y-1/2 right-3">
                            <Clock className="h-4 w-4" />
                          </div>
                        }
                      />
                    )}
                  />
                </>
              )}
            </div>
          </div>
        </div>
        <div className="space-y-1.5">
          <h6 className="text-grayLight900 text-xs font-medium">
            {t('BookOrder.Consignee_Details')}
          </h6>

          <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25">
            <div className="flex flex-wrap [&>*]:px-1 -mx-1 [&>*]:py-2 -my-2">
              <Controller
                name="consigneeDetails.companyName"
                control={control}
                render={({ field, fieldState }) => (
                  <InputText
                    label={t('BookOrder.Company_Name')}
                    labelClassName="block mb-0"
                    labelWrapClass="mb-1.5"
                    labelIconRight={
                      <ButtonCmp
                        className="btn-link-custom"
                        onClick={() => console.log('Save consignee details')}
                      >
                        {t('Common.Save')}
                      </ButtonCmp>
                    }
                    inputName="companyName"
                    placeholder={t('BookOrder.Enter_Company_Name')}
                    parentClassName="w-1/2"
                    value={field.value}
                    onChangeFunc={(e: any) => field.onChange(e.target.value)}
                    className={`form_control ${
                      fieldState.error
                        ? 'border border-red-500 border-solid'
                        : ''
                    }`}
                    errorText={fieldState.error?.message}
                    required
                  />
                )}
              />
              <Controller
                name="consigneeDetails.address.fullAddress"
                control={control}
                render={({ field, fieldState }) => (
                  <AutoCompleteGoogle
                    inputName="address"
                    mapParentClass="w-1/2"
                    label={t('BookOrder.Address')}
                    placeholder={t('BookOrder.Enter_Address')}
                    value={field.value}
                    onAddressInputChange={() => {}}
                    onChangeFunc={handleAddressChange}
                    required
                    className={`form_control truncate ${
                      fieldState.error
                        ? 'border border-red-500 border-solid'
                        : ''
                    }`}
                    labelRight={
                      <ButtonCmp
                        type="button"
                        className="btn-outline-primary !p-0 !border-0 !shadow-none !bg-transparent !gap-0.5"
                        onClick={() =>
                          handleActionType?.('consignee', 'addressUpdate')()
                        }
                        icon={
                          <ArrowUpRight className="w-4 h-4 text-primary700" />
                        }
                        iconSide="right"
                      >
                        {t('BookOrder.View_Details')}
                      </ButtonCmp>
                    }
                  />
                )}
              />
              <div className="w-full">
                <div className="flex items-center gap-x-1.5 mb-1.5">
                  <h6 className="form_label block mb-0">
                    {t('BookOrder.Additional_Delivery_Services')}
                  </h6>
                  <div
                    className="cursor-pointer"
                    onClick={() => {
                      setIsShowAdditionalServiceInfoModal?.(true);
                    }}
                  >
                    <InfoCircle className="h-3.5 w-3.5 cursor-pointer text-primary" />
                  </div>
                </div>
                <div className="rounded-lg border border-utilityGray200 bg-white shadow-sm p-3">
                  {!isServiceLoading && serviceTypes?.DELIVERY?.length > 0 ? (
                    <div className="flex flex-wrap -m-1">
                      {serviceTypes.DELIVERY.map((val: any) => (
                        <div
                          className="flex p-1 w-1/3"
                          key={`service_${val.id}`}
                        >
                          <CheckBox
                            id={`service_${val.id}`}
                            onChangeFunc={handleConsigneeServiceChangeEvent}
                            name={val.slug}
                            value={val.id}
                            checked={selectedServices?.includes(val.id)}
                            parentClassName="mt-px"
                            disabled={val.isOnlyForFTL || false}
                          />
                          <div className="leading-[0.9] space-x-1.5 flex items-center truncate pl-1.5">
                            <label
                              htmlFor={`service_${val.id}`}
                              className={`leading-4 text-textSecondary text-xs font-medium truncate ${
                                val.isOnlyForFTL
                                  ? 'line-through'
                                  : 'cursor-pointer'
                              }`}
                            >
                              {val.name}
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : isServiceLoading ? (
                    <div className="flex flex-wrap -m-1">
                      {Array.from({ length: 12 }).map((_, index) => (
                        <div
                          className="flex p-1 w-1/3"
                          key={`service_${index}`}
                        >
                          <CheckBox
                            id={`service_loading`}
                            onChangeFunc={() => {}}
                            name="loading"
                            value="loading"
                            checked={false}
                            parentClassName="mt-0.5 custom-loading"
                          />
                          <div className="flex leading-4">
                            <label
                              htmlFor={`service_loading`}
                              className="md:ml-2 ml-1.5 text-sm leading-4 text-textSecondary font-medium xxl:me-2.5 me-1.5 custom-loading"
                            >
                              {t('BookOrder.Loading_Service')}
                            </label>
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
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex mb-1.5 justify-between">
            <h6 className="text-grayLight900 text-xs font-medium">
              {t('BookOrder.Consignee_Contact')}
            </h6>
          </div>

          <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25">
            <div className="flex flex-wrap [&>*]:px-1 -mx-1 [&>*]:py-2 -my-2">
              {/* Contact Select */}
              <Controller
                name="consigneeDetails.contact.id"
                control={control}
                render={({ field, fieldState }) => (
                  <SelectBox
                    parentClassName="w-1/2"
                    label={t('BookOrder.Contact')}
                    labelClassName="form_label block mb-1.5"
                    className={`form_control ${
                      fieldState.error
                        ? 'border border-red-500 border-solid'
                        : ''
                    }`}
                    size="sm"
                    placeholder={t('BookOrder.Select_Contact')}
                    name="consigneeContactId"
                    id="consigneeContactId"
                    isClearable={true}
                    isSearchable={true}
                    options={contactOptionsProcessed}
                    noOptionMessage={t('Common.No_Contact_Found')}
                    menuPlaceOption="bottom"
                    isDisabled={isContactLoading}
                    value={
                      field.value
                        ? contactOptionsProcessed.filter(
                            (val: any) => val?.value === field.value
                          )
                        : null
                    }
                    onChangeFunc={(e: any) => {
                      handleContactSelect(e);

                      if (e?.value && searchContact) {
                        setSearchContactState('');
                      }
                    }}
                    onInputChange={(e: any, { action }: any) => {
                      if (
                        action === 'input-change' ||
                        (action === 'input-blur' && e?.trim())
                      ) {
                        searchDebounce(e?.trim());
                      }

                      if (action === 'set-value') {
                        isSetValueRef.current = true;
                      }

                      if (
                        action === 'menu-close' &&
                        !field.value &&
                        !isSetValueRef.current
                      ) {
                        if (abortControllerRef.current && searchContact) {
                          abortControllerRef.current.abort();
                        }
                        isSetValueRef.current = false;
                      }
                    }}
                    labelRight={
                      <ButtonCmp
                        className="btn-link-custom"
                        onClick={() => {
                          console.log(
                            'Saving consignee contact:',
                            currentFormValues.consigneeDetails.contact
                          );
                          // Add your save contact logic here
                        }}
                        disabled={false}
                      >
                        {field.value ? t('Common.Update') : t('Common.Save')}
                      </ButtonCmp>
                    }
                    errorText={fieldState.error?.message}
                  />
                )}
              />

              {/* Contact Name */}
              <Controller
                name="consigneeDetails.contact.name"
                control={control}
                render={({ field, fieldState }) => (
                  <InputText
                    parentClassName="w-1/2"
                    inputName="consigneeName"
                    label={t('BookOrder.Contact_Name')}
                    className={`form_control ${
                      fieldState.error
                        ? 'border border-red-500 border-solid'
                        : ''
                    }`}
                    maxLength={50}
                    labelClassName="block mb-1.5"
                    value={field.value}
                    onChangeFunc={(e) => field.onChange(e.target.value)}
                    inputType="text"
                    placeholder={t('BookOrder.Enter_Name')}
                    required
                    disabled={false}
                  />
                )}
              />

              {/* Phone Number */}
              <Controller
                name="consigneeDetails.contact.phoneNumber"
                control={control}
                render={({ field, fieldState }) => (
                  <PhoneInput
                    phoneInputParentClassName="w-1/2"
                    label={t('BookOrder.Phone_Number')}
                    labelClassName="block mb-1.5"
                    name="consigneePhoneNumber"
                    value={field.value}
                    onNumberChange={(country: any, phone: any, code: any) => {
                      const newValue = phone ? `+${code}${phone}` : '';
                      field.onChange(newValue);
                    }}
                    errors={fieldState.error?.message ? true : false}
                    dropdownDelayClassname="bottom-full"
                    disabled={false}
                    required
                  />
                )}
              />

              {/* Email */}
              <Controller
                name="consigneeDetails.contact.email"
                control={control}
                render={({ field, fieldState }) => (
                  <InputText
                    parentClassName="w-1/2"
                    inputName="consigneeEmail"
                    label={t('BookOrder.Email')}
                    className={`form_control ${
                      fieldState.error
                        ? 'border border-red-500 border-solid'
                        : ''
                    }`}
                    maxLength={50}
                    labelClassName="block mb-1.5"
                    value={field.value}
                    onChangeFunc={(e) => {
                      const val = e.target.value;
                      const cleanedVal = val ? val.replace(/[$,\s]/g, '') : '';
                      field.onChange(cleanedVal);
                    }}
                    inputType="email"
                    placeholder={t('BookOrder.Enter_Email')}
                    required
                    disabled={false}
                  />
                )}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }
);

BookOrderStep2.displayName = 'BookOrderStep2';

export default BookOrderStep2;
