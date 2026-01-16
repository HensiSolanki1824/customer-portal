import { yupResolver } from '@hookform/resolvers/yup';
import {
  ArrowUpRight,
  Calendar,
  Clock,
  Edit05,
  InfoCircle,
  Plus,
  Trash01,
} from '@untitled-ui/icons-react/build/cjs';
import { isValidPhoneNumber } from 'libphonenumber-js';
import moment from 'moment';
import React, { forwardRef, useCallback, useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import AutoCompleteGoogle from 'src/components/AutoCompleteGoogle/AutoCompleteGoogle';
import ButtonCmp from 'src/components/ButtonCmp';
import CheckBox from 'src/components/CheckBox';
import DateSelect from 'src/components/DateSelect/DateSelect';
import InputText from 'src/components/InputText/InputText';
import NotFoundUI from 'src/components/NotFoundUI';
import PhoneInput from 'src/components/PhoneInput/PhoneInput';
import SelectBox from 'src/components/SelectBox/SelectBox';
import TooltipCmp from 'src/components/TooltipCmp';
import {
  formatDateValue,
  getDateWithSuffixFormat,
} from 'src/utils/CommonFunctions';
import * as yup from 'yup';

import { DATE_FORMAT } from '../../quote.const';

import { BookOrderStepProps } from './types';

interface BookOrderStep1FormData {
  shipperDetails?: {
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
    pickup?: {
      date?: string;
      time?: string;
      startTime?: string;
      endTime?: string;
      isWindow?: boolean;
    };
    services?: number[];
  };
}

interface BookOrderStep1RefMethods {
  triggerValidation: () => Promise<boolean>;
  getFormData: () => BookOrderStep1FormData;
  resetForm: (data?: any) => void;
}

const createValidationSchema = (t: (key: string) => string) =>
  yup.object().shape({
    shipperDetails: yup.object().shape({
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
          .required(
            `${t('BookOrder.Address_Required')} is required` ||
              'Address is required'
          )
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
      pickup: yup.object().shape({
        date: yup
          .string()
          .required(
            t('BookOrder.Pickup_Date_Required') || 'Pickup date is required'
          ),
        time: yup
          .string()
          .optional()
          .when('isWindow', {
            is: false,
            then: (schema) =>
              schema.required(
                t('BookOrder.Pickup_Time_Required') || 'Pickup time is required'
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
      services: yup.array().of(yup.number()).default([]),
    }),
  });

interface BookOrderStep1Props extends BookOrderStepProps {
  onValidation: (isValid: boolean) => void;
  contactOptions?: any[];
  isContactLoading?: boolean;
  setSearchContact?: (search: string) => void;
}

const BookOrderStep1 = forwardRef<
  BookOrderStep1RefMethods,
  BookOrderStep1Props
>(
  (
    {
      formData,
      onFormDataChange,
      serviceTypes,
      isServiceLoading,
      setIsShowAdditionalServiceInfoModal,
      isShipperActivityLoading,
      isShipperLoading,
      isLoading,
      handleActionType,
      saveShipperDetails,
      isShipperBtnDisable,
      setSearchShipper,
      selectedShipperOption,
      appearance,
      browserTimezone,
      selectedServices,
      onServiceChange,
      onValidation,
      contactOptions,
      isContactLoading,
      setSearchContact,
    },
    ref
  ) => {
    const { t } = useTranslation();

    const {
      control,
      handleSubmit,
      watch,
      setValue,
      trigger,
      reset,
      formState: { isValid },
    } = useForm<BookOrderStep1FormData>({
      resolver: yupResolver(createValidationSchema(t)) as any,
      defaultValues: {
        shipperDetails: {
          id: formData?.shipperDetails?.id || null,
          companyName: formData?.shipperDetails?.companyName || '',
          address: {
            fullAddress: formData?.shipperDetails?.address?.fullAddress || '',
            address1: formData?.shipperDetails?.address?.address1 || '',
            streetNumber:
              formData?.shipperDetails?.address?.streetNumber || null,
            city: formData?.shipperDetails?.address?.city || '',
            state: formData?.shipperDetails?.address?.state || '',
            stateCode: formData?.shipperDetails?.address?.stateCode || '',
            country: formData?.shipperDetails?.address?.country || '',
            countryCode: formData?.shipperDetails?.address?.countryCode || '',
            postal: formData?.shipperDetails?.address?.postal || '',
            latitude: formData?.shipperDetails?.address?.latitude || '',
            longitude: formData?.shipperDetails?.address?.longitude || '',
          },
          contact: {
            id: formData?.shipperDetails?.contact?.id || undefined,
            name: formData?.shipperDetails?.contact?.name || '',
            phoneNumber: formData?.shipperDetails?.contact?.phoneNumber || '',
            email: formData?.shipperDetails?.contact?.email || '',
          },
          pickup: {
            date:
              formData?.shipperDetails?.pickup?.date ||
              new Date().toISOString(),
            time: formData?.shipperDetails?.pickup?.time || '',
            startTime: formData?.shipperDetails?.pickup?.startTime || '',
            endTime: formData?.shipperDetails?.pickup?.endTime || '',
            isWindow: formData?.shipperDetails?.pickup?.isWindow || false,
          },
          services: formData?.shipperDetails?.services || [],
        },
      },
      mode: 'onChange',
      reValidateMode: 'onChange',
    });

    const currentFormValues = watch();

    useEffect(() => {
      if (onValidation) {
        onValidation(isValid);
      }
    }, [isValid, onValidation]);

    useEffect(() => {
      if (!onFormDataChange) return;

      const timeoutId = setTimeout(() => {
        const formattedData = {
          shipperDetails: currentFormValues.shipperDetails as any,
        };

        const hasChanges =
          JSON.stringify(formattedData.shipperDetails) !==
          JSON.stringify(formData?.shipperDetails);

        if (hasChanges) {
          onFormDataChange(formattedData);
        }
      }, 100);

      return () => clearTimeout(timeoutId);
    }, [
      JSON.stringify(currentFormValues.shipperDetails),
      onFormDataChange,
      formData?.shipperDetails,
    ]);

    // Sync form with external formData changes (only when quote changes)
    useEffect(() => {
      if (!formData?.id || !formData?.shipperDetails) return;

      const newFormData = {
        shipperDetails: {
          id: formData.shipperDetails.id || null,
          companyName: formData.shipperDetails.companyName || '',
          address: {
            fullAddress: formData.shipperDetails.address?.fullAddress || '',
            address1: formData.shipperDetails.address?.address1 || '',
            streetNumber: formData.shipperDetails.address?.streetNumber || null,
            city: formData.shipperDetails.address?.city || '',
            state: formData.shipperDetails.address?.state || '',
            stateCode: formData.shipperDetails.address?.stateCode || '',
            country: formData.shipperDetails.address?.country || '',
            countryCode: formData.shipperDetails.address?.countryCode || '',
            postal: formData.shipperDetails.address?.postal || '',
            latitude: formData.shipperDetails.address?.latitude || '',
            longitude: formData.shipperDetails.address?.longitude || '',
          },
          contact: {
            id: formData.shipperDetails.contact?.id || undefined,
            name: formData.shipperDetails.contact?.name || '',
            phoneNumber: formData.shipperDetails.contact?.phoneNumber || '',
            email: formData.shipperDetails.contact?.email || '',
          },
          pickup: {
            date:
              formData.shipperDetails.pickup?.date || new Date().toISOString(),
            time: formData.shipperDetails.pickup?.time || '',
            startTime: formData.shipperDetails.pickup?.startTime || '',
            endTime: formData.shipperDetails.pickup?.endTime || '',
            isWindow: formData.shipperDetails.pickup?.isWindow || false,
          },
          services: formData.shipperDetails.services || [],
        },
      };

      // Only reset if the form values are actually different
      const currentValues = watch();
      const needsReset =
        JSON.stringify(newFormData.shipperDetails) !==
        JSON.stringify(currentValues.shipperDetails);

      if (needsReset) {
        reset(newFormData);
      }
    }, [formData?.id, reset, watch]); // Only depend on the quote ID to avoid loops

    // Handler for address changes from Google AutoComplete
    const handleAddressChange = useCallback(
      (value: any) => {
        // Update multiple address fields at once using nested paths
        setValue(
          'shipperDetails.address.fullAddress',
          value?.fullAddress || ''
        );
        setValue('shipperDetails.address.address1', value?.address1 || '');
        setValue('shipperDetails.address.city', value?.city || '');
        setValue('shipperDetails.address.state', value?.state || '');
        setValue('shipperDetails.address.country', value?.country || '');
        setValue('shipperDetails.address.postal', value?.postal || '');
        setValue('shipperDetails.address.latitude', value?.latitude || '');
        setValue('shipperDetails.address.longitude', value?.longitude || '');
        setValue('shipperDetails.address.stateCode', value?.stateCode || '');
        setValue(
          'shipperDetails.address.countryCode',
          value?.countryCode || ''
        );
        setValue(
          'shipperDetails.address.streetNumber',
          value?.streetNumber || null
        );

        // Trigger validation for all address fields
        trigger([
          'shipperDetails.address.fullAddress',
          'shipperDetails.address.city',
          'shipperDetails.address.state',
          'shipperDetails.address.postal',
        ]);
      },
      [setValue, trigger]
    );

    // Handler for shipper selection from dropdown
    const handleShipperSelect = useCallback(
      (selectedShipper: any) => {
        if (selectedShipper) {
          setValue('shipperDetails.id', selectedShipper.value);
          setValue(
            'shipperDetails.companyName',
            selectedShipper.companyName || ''
          );
          setValue(
            'shipperDetails.address.fullAddress',
            selectedShipper.fullAddress || ''
          );
          setValue('shipperDetails.address.city', selectedShipper.city || '');
          setValue('shipperDetails.address.state', selectedShipper.state || '');
          setValue(
            'shipperDetails.address.postal',
            selectedShipper.postal || ''
          );

          trigger([
            'shipperDetails.id',
            'shipperDetails.companyName',
            'shipperDetails.address.fullAddress',
            'shipperDetails.address.city',
            'shipperDetails.address.state',
            'shipperDetails.address.postal',
          ]);
        }
      },
      [setValue, trigger]
    );

    // Handler for contact selection from dropdown
    const handleContactSelect = useCallback(
      (selectedContact: any) => {
        if (selectedContact) {
          setValue('shipperDetails.contact.id', selectedContact.value);
          setValue('shipperDetails.contact.name', selectedContact.name || '');
          setValue(
            'shipperDetails.contact.phoneNumber',
            selectedContact.phoneNumber || ''
          );
          setValue('shipperDetails.contact.email', selectedContact.email || '');

          trigger([
            'shipperDetails.contact.id',
            'shipperDetails.contact.name',
            'shipperDetails.contact.phoneNumber',
            'shipperDetails.contact.email',
          ]);
        }
      },
      [setValue, trigger]
    );

    // Handler for pickup date changes
    const handlePickupDateChange = useCallback(
      (event: any) => {
        const { name, value } = event;
        const formattedDate = moment(value)
          .tz(
            appearance?.timezone ??
              Intl.DateTimeFormat().resolvedOptions().timeZone
          )
          .format('YYYY-MM-DD HH:mm:ss');

        if (name === 'pickupDate') {
          setValue('shipperDetails.pickup.date', formattedDate);
          trigger('shipperDetails.pickup.date');
        }
      },
      [setValue, trigger, appearance]
    );

    // Handler for service changes
    const handleServiceChange = useCallback(
      (serviceId: number, checked: boolean) => {
        let updatedServices: number[];

        if (checked) {
          updatedServices = [...(selectedServices || []), serviceId];
        } else {
          updatedServices = (selectedServices || []).filter(
            (id: number) => id !== serviceId
          );
        }

        setValue('shipperDetails.services', updatedServices);
        onServiceChange?.(updatedServices);
      },
      [selectedServices, onServiceChange, setValue]
    );

    const handleChange = useCallback(
      (e: any) => {
        const { value, checked } = e.target;
        const serviceId = parseInt(value);
        handleServiceChange(serviceId, checked);
      },
      [handleServiceChange]
    );

    const renderServicesList = (data: any[]) => (
      <div className="flex flex-wrap -m-1">
        {data.map((val) => (
          <div className="flex p-1 w-1/3" key={`service_${val.id}`}>
            <CheckBox
              id={`service_${val.id}`}
              onChangeFunc={handleChange}
              name={val.slug}
              value={val.id}
              checked={selectedServices?.includes(val.id)}
              parentClassName="mt-px"
              disabled={val.isOnlyForFTL || false}
            />
            <div className="leading-[0.9] space-x-1.5 flex items-center truncate pl-1.5 ">
              {val.slug === 'pickup_appointment_required' ||
              val.slug === 'delivery_appointment_required' ||
              val.slug === 'after_hours_pickup' ? (
                <TooltipCmp message={val.name}>
                  <label
                    htmlFor={`service_${val.id}`}
                    className={`leading-4 text-textSecondary text-xs font-medium truncate ${
                      val.isOnlyForFTL ? 'line-through' : 'cursor-pointer'
                    }`}
                  >
                    {val.slug === 'pickup_appointment_required'
                      ? t('QuotingHub.Common.Pickup_Appointment')
                      : val.slug === 'delivery_appointment_required'
                      ? t('QuotingHub.Common.Delivery_Appointment')
                      : t('QuotingHub.Common.After_Hours_Pickup')}
                  </label>
                </TooltipCmp>
              ) : (
                <label
                  htmlFor={`service_${val.id}`}
                  className={`leading-4 text-textSecondary text-xs font-medium truncate ${
                    val.isOnlyForFTL ? 'line-through' : 'cursor-pointer'
                  }`}
                >
                  {val.slug === 'after_hours_pickup'
                    ? t('QuotingHub.Common.After_Hours_Pickup')
                    : val.name}
                </label>
              )}
            </div>
          </div>
        ))}
      </div>
    );

    const handleFormSubmit = async (data: BookOrderStep1FormData) => {
      console.log('Step 1 form data:', data);
    };

    React.useImperativeHandle(ref, () => ({
      triggerValidation: async () => {
        const isCorrect = await trigger();

        return isCorrect;
      },
      getFormData: () => watch(),
      resetForm: (data?: any) => reset(data),
    }));

    return (
      <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
        <div className="space-y-6">
          <div className="space-y-1.5">
            <h6 className="text-grayLight900 text-xs font-medium">
              {t('BookOrder.Shipper')}
            </h6>
            <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25">
              <Controller
                name="shipperDetails.id"
                control={control}
                render={({ field, fieldState }) => (
                  <SelectBox
                    parentClassName={`w-full ${
                      isShipperActivityLoading
                        ? 'transparent-disabled-select'
                        : ''
                    }`}
                    labelWrapClassName="mb-1.5"
                    labelClassName="form_label mb-0 block"
                    isClearable
                    isSearchable
                    onInputChange={(e: any, { action }: any) => {
                      if (
                        action === 'input-change' ||
                        action === 'input-blur' ||
                        action === 'input-clear'
                      ) {
                        setSearchShipper?.(e);
                      }
                    }}
                    isLoading={isShipperLoading || isLoading}
                    name="shipperId"
                    label={t('BookOrder.Shipper')}
                    className={`form_control ${
                      fieldState.error
                        ? 'border border-red-500 rounded-[10px] mb-1 border-solid'
                        : ''
                    }`}
                    options={selectedShipperOption}
                    onChangeFunc={(selected: any) => {
                      field.onChange(selected ? selected.value : null);
                      handleShipperSelect(selected);
                    }}
                    value={
                      field.value && selectedShipperOption
                        ? selectedShipperOption.filter(
                            (val: any) => val.value === field.value
                          )[0] || null
                        : null
                    }
                    placeholder={t(
                      'QuotingHub.QuotingDashboard.Select_a_shipper_address'
                    )}
                    errorText={fieldState.error?.message ? true : false}
                    isDisabled={isShipperActivityLoading}
                  />
                )}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center gap-x-1.5">
              <h6 className="text-grayLight900 text-xs font-medium">
                {t('BookOrder.Pickup_Date_Time')}
              </h6>
              <Controller
                name="shipperDetails.pickup.isWindow"
                control={control}
                render={({ field }) => (
                  <CheckBox
                    id="pickupWindow"
                    name="pickupWindow"
                    label={t('BookOrder.Pickup_Window')}
                    labelHtmlFor="pickupWindow"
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
                  name="shipperDetails.pickup.date"
                  control={control}
                  render={({ field, fieldState }) => (
                    <DateSelect
                      label={t('BookOrder.Date')}
                      inputName="pickupDate"
                      className={`form_control ${
                        fieldState.error
                          ? 'border border-red-500 mb-1 border-solid'
                          : ''
                      }`}
                      placeholder={DATE_FORMAT}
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
                          ? getDateWithSuffixFormat(
                              formatDateValue(field.value)
                            )
                          : ''
                      }
                      errorText={fieldState.error?.message ? true : false}
                      onChangeFunc={(event: any) => {
                        field.onChange(event.value);
                        handlePickupDateChange(event);
                      }}
                      icon={<Calendar className="h-5 w-5" />}
                      parentClassName="datepicker-w-auto one-month-datepicker max-sm:mt-4 w-1/2"
                    />
                  )}
                />

                {!currentFormValues.shipperDetails.pickup.isWindow ? (
                  <Controller
                    name="shipperDetails.pickup.time"
                    control={control}
                    render={({ field, fieldState }) => (
                      <InputText
                        label={t('BookOrder.Time')}
                        labelClassName="block mb-1.5"
                        inputName="pickupTime"
                        placeholder={t('BookOrder.Time_Format')}
                        parentClassName="flex-1"
                        value={field.value || ''}
                        onChangeFunc={(e: any) =>
                          field.onChange(e.target.value)
                        }
                        onBlur={field.onBlur}
                        errorText={fieldState.error?.message ? true : false}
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
                      name="shipperDetails.pickup.startTime"
                      control={control}
                      render={({ field, fieldState }) => (
                        <InputText
                          label={t('BookOrder.Start_Time')}
                          labelClassName="block mb-1.5"
                          inputName="pickupStartTime"
                          placeholder={t('BookOrder.Time_Format')}
                          parentClassName="flex-1"
                          value={field.value || ''}
                          onChangeFunc={(e: any) =>
                            field.onChange(e.target.value)
                          }
                          onBlur={field.onBlur}
                          errorText={fieldState.error?.message ? true : false}
                          icon={
                            <div className="absolute top-1/2 -translate-y-1/2 right-3">
                              <Clock className="h-4 w-4" />
                            </div>
                          }
                        />
                      )}
                    />
                    <Controller
                      name="shipperDetails.pickup.endTime"
                      control={control}
                      render={({ field, fieldState }) => (
                        <InputText
                          label={t('BookOrder.End_Time')}
                          labelClassName="block mb-1.5"
                          inputName="pickupEndTime"
                          placeholder={t('BookOrder.Time_Format')}
                          parentClassName="flex-1"
                          value={field.value || ''}
                          onChangeFunc={(e: any) =>
                            field.onChange(e.target.value)
                          }
                          onBlur={field.onBlur}
                          errorText={fieldState.error?.message ? true : false}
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

          {/* Shipper Details Section */}
          <div className="space-y-1.5">
            <h6 className="text-grayLight900 text-xs font-medium">
              {t('BookOrder.Shipper_Details')}
            </h6>
            <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25">
              <div className="flex flex-wrap [&>*]:px-1 -mx-1 [&>*]:py-2 -my-2">
                <Controller
                  name="shipperDetails.companyName"
                  control={control}
                  render={({ field, fieldState }) => (
                    <InputText
                      label={t('BookOrder.Company_Name')}
                      labelClassName="block mb-0"
                      labelWrapClass="mb-1.5"
                      labelIconRight={() => (
                        <div
                          className={`flex items-center gap-x-2 ${
                            isShipperLoading || isLoading
                              ? 'custom-loading rounded-full'
                              : ''
                          }`}
                        >
                          {formData?.shipperDetails?.id && (
                            <ButtonCmp
                              onClick={handleActionType?.('shipper', 'delete')}
                              className="btn-link-secondary"
                              disabled={isShipperActivityLoading}
                            >
                              <Trash01 className="h-4 w-4 text-black hover:text-primary" />
                            </ButtonCmp>
                          )}
                          <ButtonCmp
                            onClick={saveShipperDetails?.('shipper')}
                            disabled={
                              isShipperBtnDisable ||
                              isShipperActivityLoading ||
                              (!formData?.shipperDetails?.id &&
                                !formData?.shipperDetails?.address?.fullAddress)
                            }
                            className={`btn-link-custom gap-0.5`}
                          >
                            {formData?.shipperDetails?.id ? (
                              <Edit05 className="w-4 h-4 text-black hover:text-primary" />
                            ) : (
                              <Plus className="w-4 h-4" />
                            )}
                            {formData?.shipperDetails?.id
                              ? false
                              : t('Common.Save')}
                          </ButtonCmp>
                        </div>
                      )}
                      inputName="shipperCompanyName"
                      placeholder={t('BookOrder.Enter_Company_Name')}
                      parentClassName="w-1/2"
                      value={field.value}
                      onChangeFunc={(e: any) => field.onChange(e.target.value)}
                      onBlur={field.onBlur}
                      className={`form_control ${
                        fieldState.error
                          ? 'border border-red-500 border-solid'
                          : ''
                      }`}
                      errorText={fieldState.error?.message ? true : false}
                      required
                    />
                  )}
                />

                <Controller
                  name="shipperDetails.address.fullAddress"
                  control={control}
                  render={({ field, fieldState }) => (
                    <AutoCompleteGoogle
                      inputName="shipperFullAddress"
                      mapParentClass="w-1/2"
                      label={t('BookOrder.Address')}
                      placeholder={t('BookOrder.Enter_Address')}
                      value={field.value}
                      onAddressInputChange={() => {}}
                      onChangeFunc={(value: any) => {
                        field.onChange(value?.fullAddress || '');
                        handleAddressChange(value);
                      }}
                      required
                      className={`form_control truncate ${
                        fieldState.error
                          ? 'border border-red-500 border-solid'
                          : ''
                      }`}
                      errorText={fieldState.error?.message ? true : false}
                      showError
                      labelRight={
                        <ButtonCmp
                          type="button"
                          className="btn-outline-primary !p-0 !border-0 !shadow-none !bg-transparent !gap-0.5"
                          onClick={() =>
                            handleActionType?.('shipper', 'addressUpdate')()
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

                {/* Additional Pickup Services */}
                <div className="w-full">
                  <div className="flex items-center gap-x-1.5 mb-1.5">
                    <h6 className="form_label block mb-0">
                      {t('BookOrder.Additional_Pickup_Services')}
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
                    {!isServiceLoading && serviceTypes?.PICKUP?.length > 0 ? (
                      renderServicesList(serviceTypes.PICKUP)
                    ) : isServiceLoading ? (
                      <div className="flex flex-wrap -m-1">
                        {Array.from({ length: 12 }).map((_, index) => (
                          <div
                            className="flex p-1 w-1/3"
                            key={`service_loading_${index}`}
                          >
                            <CheckBox
                              id={`service_loading_${index}`}
                              onChangeFunc={() => {}}
                              name="loading"
                              value="loading"
                              checked={false}
                              parentClassName="mt-0.5 custom-loading"
                            />
                            <div className="flex leading-4">
                              <label
                                htmlFor={`service_loading_${index}`}
                                className="md:ml-2 ml-1.5 text-sm leading-4 text-textSecondary font-medium xxl:me-2.5 me-1.5 custom-loading"
                              >
                                Loading...
                              </label>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <NotFoundUI
                        iconClassName="!hidden"
                        title={t(
                          'QuotingHub.QuotingDashboard.No_Services_Found'
                        )}
                        desc={t(
                          'QuotingHub.QuotingDashboard.No_Pickup_service_found'
                        )}
                        containerClassName="!h-auto !my-5"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Shipper Contact Section */}
          <div className="space-y-1.5">
            <h6 className="text-grayLight900 text-xs font-medium">
              {t('BookOrder.Shipper_Contact')}
            </h6>
            <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25">
              <div className="flex flex-wrap [&>*]:px-1 -mx-1 [&>*]:py-2 -my-2">
                {/* Contact Dropdown */}
                <Controller
                  name="shipperDetails.contact.id"
                  control={control}
                  render={({ field, fieldState }) => (
                    <SelectBox
                      parentClassName="w-1/2"
                      labelWrapClassName="mb-1.5"
                      labelClassName="form_label mb-0 block"
                      isClearable
                      isSearchable
                      onInputChange={(e: any, { action }: any) => {
                        if (
                          action === 'input-change' ||
                          action === 'input-blur' ||
                          action === 'input-clear'
                        ) {
                          setSearchContact?.(e);
                        }
                      }}
                      isLoading={isContactLoading}
                      name="contactId"
                      label={t('Common.Contact')}
                      className={`form_control ${
                        fieldState.error
                          ? 'border border-red-500 rounded-[10px] mb-1 border-solid'
                          : ''
                      }`}
                      options={contactOptions || []}
                      onChangeFunc={(selected: any) => {
                        field.onChange(selected ? selected.value : undefined);
                        handleContactSelect(selected);
                      }}
                      value={
                        field.value && contactOptions
                          ? contactOptions.filter(
                              (val: any) => val.value === field.value
                            )[0] || undefined
                          : undefined
                      }
                      placeholder={'Select a contact'}
                      errorText={fieldState.error?.message ? true : false}
                      labelRight={
                        <ButtonCmp
                          type="button"
                          className="btn-link-custom !p-0 !border-0 !shadow-none !bg-transparent !gap-0.5"
                          onClick={saveShipperDetails?.('contact')}
                          disabled={
                            isShipperBtnDisable ||
                            isShipperActivityLoading ||
                            (!formData?.shipperDetails?.contact?.id &&
                              !formData?.shipperDetails?.contact?.name)
                          }
                        >
                          {formData?.shipperDetails?.contact?.id ? (
                            <Edit05 className="w-4 h-4 text-black hover:text-primary" />
                          ) : (
                            <Plus className="w-4 h-4" />
                          )}
                          {formData?.shipperDetails?.contact?.id
                            ? false
                            : t('Common.Save')}
                        </ButtonCmp>
                      }
                    />
                  )}
                />

                {/* Contact Name */}
                <Controller
                  name="shipperDetails.contact.name"
                  control={control}
                  render={({ field, fieldState }) => (
                    <InputText
                      parentClassName="w-1/2"
                      inputName="shipperName"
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
                      onBlur={field.onBlur}
                      errorText={fieldState.error?.message ? true : false}
                      inputType="text"
                      placeholder={t('BookOrder.Enter_Name')}
                      required
                    />
                  )}
                />

                {/* Phone Number */}
                <Controller
                  name="shipperDetails.contact.phoneNumber"
                  control={control}
                  render={({ field, fieldState }) => (
                    <div className="w-1/2 px-1 py-2">
                      <label className="form_label block mb-1.5">
                        {t('BookOrder.Phone_Number')}
                        <span className="text-red-600 ms-[2px] leading-4">
                          *
                        </span>
                      </label>
                      <PhoneInput
                        phoneInputParentClassName="w-full"
                        name="shipperPhoneNumber"
                        value={field.value || ''}
                        onNumberChange={(
                          country: any,
                          phone: any,
                          code: any
                        ) => {
                          const newValue = phone ? `+${code}${phone}` : '';
                          field.onChange(newValue);
                        }}
                        errors={fieldState.error?.message ? true : false}
                        dropdownDelayClassname="bottom-full"
                        required
                      />
                    </div>
                  )}
                />

                {/* Email */}
                <Controller
                  name="shipperDetails.contact.email"
                  control={control}
                  render={({ field, fieldState }) => (
                    <InputText
                      parentClassName="w-1/2"
                      inputName="shipperEmail"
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
                        const cleanedVal = val
                          ? val.replace(/[$,\s]/g, '')
                          : '';
                        field.onChange(cleanedVal);
                      }}
                      onBlur={field.onBlur}
                      errorText={fieldState.error?.message ? true : false}
                      inputType="email"
                      placeholder={t('BookOrder.Enter_Email')}
                      required
                    />
                  )}
                />
              </div>
            </div>
          </div>
        </div>
      </form>
    );
  }
);

BookOrderStep1.displayName = 'BookOrderStep1';

export default BookOrderStep1;
