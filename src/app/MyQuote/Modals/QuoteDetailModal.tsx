import { yupResolver } from '@hookform/resolvers/yup';
import {
  Container,
  MarkerPin01,
  Truck01,
} from '@untitled-ui/icons-react/build/cjs';
import moment from 'moment';
import React, { FC, useCallback, useMemo, useState } from 'react';
import { FormProvider, Resolver, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import CommonModal from 'src/components/CommonModal';
import TabButton from 'src/components/TabButton';
import {
  CURRENCY,
  FOOT,
  KGS_MAX_VALUES,
  LBS_MAX_VALUES,
  MEASUREMENT,
  QUOTE_CLASSIFICATION,
  QUOTE_TABS,
  STATUS,
} from 'src/constants/common';
import useAddressDetails from 'src/hooks/useAddressDetails';
import { initialState } from 'src/redux/basic.slice';
import {
  activeTabData,
  addressDetailsData,
  dimensionsData,
  isStatusWonOrLostData,
  isViewQuoteData,
  resetQuoteState,
  servicesData,
  setActiveTabQuote,
  setAddressDetails,
  setDimensions,
  setIsQuoteDetailsUpdated,
  setIsShowQuoteDetailModal,
  setIsViewQuote,
  setPredictiveIndex,
  setServices,
} from 'src/redux/Quoting.slice';
import { logError } from 'src/services/LoggingService';
import { updateQuote } from 'src/services/QuoteService';
import {
  calculateLinearFootage,
  formatLinearFootage,
  getCalculatedFreightClass,
} from 'src/utils/CommonFunctions';
import WalToast from 'src/utils/WalToast';
import * as yup from 'yup';

import QuoteDetailTab from '../QuoteDetail/QuoteDetailTab';
import {
  DANGER_TYPE_LIST,
  ERROR_FIELDS,
  initialQuoteAction,
  PACKAGING_GROUP_OPTIONS,
} from '../quoteDetail.const';
import { createPayloadFromAddressForm } from '../quotingDashboard.helpers';

import AddressTab from './AddressTab';
import DimensionsTab from './DimensionsTab';
import LinearFootageMismatchModal from './LinearFootageMismatchModal';
import {
  IAddressForm,
  IQuoteAction,
  IQuoteDetailModal,
} from './quoteDetailModal.interface';
import WeightLinearFootageMismatchModal from './WeightLinearFootageMismatchModal';
import WeightMismatchModal from './WeightMismatchModal';

const QuoteDetailModal: FC<IQuoteDetailModal> = ({
  handleUpdate = undefined,
  setActiveQuotes = undefined,
  setChangedByCustomer = undefined,
}) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const isStatusWonOrLost = useSelector(isStatusWonOrLostData);
  const activeTab = useSelector(activeTabData);
  const addressDetails = useSelector(addressDetailsData);
  const dimensionsDetails = useSelector(dimensionsData);
  const services = useSelector(servicesData);
  const isViewQuote = useSelector(isViewQuoteData);

  // Hook call triggers API calls to fetch services, vehicle types, etc.
  // Child components access these values from Redux state, not props
  useAddressDetails();

  const [action, setAction] = useState<IQuoteAction>(initialQuoteAction);
  const [isUpdateLoading, setIsUpdateLoading] = useState(false);

  const handleAction = (type: string, data: { [key: string]: any } = {}) => {
    setAction((old) => ({ ...old, [type]: true, data }));
  };

  const handleActionClose = (isTabChange: boolean) => () => {
    setAction(initialQuoteAction);

    if (isTabChange) {
      dispatch(setActiveTabQuote(QUOTE_TABS.DIMENSIONS));
    }
  };

  const transformDimensionValue = (value: any, originalValue: any) => {
    if (originalValue === '' || originalValue === null) return null;

    if (typeof originalValue === 'string') {
      const numericValue = parseFloat(originalValue);

      return isNaN(numericValue) ? null : numericValue;
    }

    return value;
  };

  const isDimensionFieldRequired = function (
    this: yup.TestContext,
    value: any
  ) {
    const {
      handlingUnitNo,
      itemLength,
      width,
      height,
      weight,
      totalWeight,
      freightClass,
    } = this.parent;
    const { classification, dimensions } = this.from?.[1]?.value || {};

    if (dimensions?.length === 1) {
      const hasAnyValue =
        classification === 'ltl' &&
        (handlingUnitNo >= 1 ||
          itemLength >= 1 ||
          width >= 1 ||
          height >= 1 ||
          weight >= 1 ||
          totalWeight >= 1 ||
          freightClass >= 1);

      if (hasAnyValue) {
        return value !== null && value !== undefined && value >= 1;
      }

      return true;
    }

    if (dimensions?.length > 1) {
      return value !== null && value !== undefined && value >= 1;
    }

    return true;
  };

  const createMaxValueValidator = (
    maxValueKey: keyof typeof KGS_MAX_VALUES & keyof typeof LBS_MAX_VALUES,
    translationKey: string
  ) =>
    function (this: yup.TestContext, value: any) {
      const { weightMeasurement } = this.from?.[1]?.value || {};
      const maxValue =
        weightMeasurement === MEASUREMENT.WEIGHT2.value
          ? KGS_MAX_VALUES[maxValueKey]
          : LBS_MAX_VALUES[maxValueKey];

      if (value === null || value === undefined) return true;

      if (value > maxValue) {
        return this.createError({
          path: `${this.path}`,
          message: t(translationKey, { max: maxValue } as any),
        });
      }

      return true;
    };

  const schema = yup.object().shape({
    classification: yup
      .string()
      .required(t('ValidationMessages.Service_Type_is_required')),
    urgency: yup.string().required(t('ValidationMessages.Urgency_is_required')),
    pickupDate: yup
      .string()
      .required(t('ValidationMessages.Pickup_Date_is_required'))
      .test(
        'not-in-past',
        t('QuotingHub.QuotingDashboard.Pickup_date_alert'),
        function (value) {
          return (
            !value || moment(value).isSameOrAfter(moment.utc().startOf('day'))
          );
        }
      ),
    shipperFullAddress: yup
      .string()
      .required(t('ValidationMessages.Shipper_address_is_required')),
    consigneeFullAddress: yup
      .string()
      .required(t('ValidationMessages.Consignee_address_is_required')),
    shipperLatitude: yup
      .string()
      .required(t('ValidationMessages.Shipper_latitude_is_required')),
    shipperLongitude: yup
      .string()
      .required(t('ValidationMessages.Shipper_longitude_is_required')),
    consigneeLatitude: yup
      .string()
      .required(t('ValidationMessages.Consignee_latitude_is_required')),
    consigneeLongitude: yup
      .string()
      .required(t('ValidationMessages.Consignee_longitude_is_required')),
    serviceId: yup.array().of(yup.number()),
    totalWeight: yup
      .string()
      .test(
        'required-for-ftl-ltl',
        t('ValidationMessages.Total_weight_is_required'),
        function (value) {
          const { classification } = this.parent;

          if (classification === 'ftl' || classification === 'ltl') {
            return Boolean(value && value.trim().length > 0);
          }

          return true;
        }
      ),
    linearFootage: yup
      .string()
      .test(
        'required-for-ltl',
        t('ValidationMessages.Linear_footage_is_required'),
        function (value) {
          const { classification } = this.parent;

          if (classification === 'ltl') {
            return Boolean(value && value.trim().length > 0);
          }

          return true;
        }
      )
      .test(
        'max',
        t('ValidationMessages.Linear_footage_must_not_exceed', {
          max: 53,
        } as any),
        function (value) {
          if (!value || value.trim().length === 0) return true;

          const numericValue = parseFloat(value);

          if (isNaN(numericValue)) return true;

          return numericValue <= 53;
        }
      ),
    primaryEquipmentType: yup
      .string()
      .required(t('ValidationMessages.Primary_equipment_type_is_required')),
    primaryEquipmentTypeFullName: yup
      .string()
      .required(
        t('ValidationMessages.Primary_equipment_type_full_name_is_required')
      ),
    weightMeasurement: yup
      .string()
      .required(t('ValidationMessages.Weight_measurement_is_required')),
    lengthMeasurement: yup
      .string()
      .required(t('ValidationMessages.Length_measurement_is_required')),
    dimensions: yup.array().of(
      yup.object().shape({
        handlingUnit: yup
          .number()
          .transform((value, originalValue) =>
            originalValue === '' ? null : value
          )
          .nullable(),

        handlingUnitNo: yup
          .number()
          .transform((value, originalValue) =>
            originalValue === '' ? null : value
          )
          .nullable()
          .test(
            'conditional-required',
            t(
              'ValidationMessages.This_field_is_required_when_any_dimension_field_is_filled'
            ),
            isDimensionFieldRequired
          ),

        itemLength: yup
          .number()
          .transform(transformDimensionValue)
          .nullable()
          .test(
            'max',
            '',
            createMaxValueValidator(
              'LENGTH',
              'ValidationMessages.Length_must_not_exceed'
            )
          )
          .test(
            'conditional-required',
            t(
              'ValidationMessages.This_field_is_required_when_any_dimension_field_is_filled'
            ),
            isDimensionFieldRequired
          ),

        width: yup
          .number()
          .transform(transformDimensionValue)
          .nullable()
          .test(
            'max',
            '',
            createMaxValueValidator(
              'WIDTH',
              'ValidationMessages.Width_must_not_exceed'
            )
          )
          .test(
            'conditional-required',
            t(
              'ValidationMessages.This_field_is_required_when_any_dimension_field_is_filled'
            ),
            isDimensionFieldRequired
          ),

        height: yup
          .number()
          .transform(transformDimensionValue)
          .nullable()
          .test(
            'max',
            '',
            createMaxValueValidator(
              'HEIGHT',
              'ValidationMessages.Height_must_not_exceed'
            )
          )
          .test(
            'conditional-required',
            t(
              'ValidationMessages.This_field_is_required_when_any_dimension_field_is_filled'
            ),
            isDimensionFieldRequired
          ),

        weight: yup
          .number()
          .transform(transformDimensionValue)
          .nullable()
          .test(
            'conditional-required',
            t(
              'ValidationMessages.This_field_is_required_when_any_dimension_field_is_filled'
            ),
            isDimensionFieldRequired
          ),

        totalWeight: yup
          .number()
          .transform(transformDimensionValue)
          .nullable()
          .test(
            'max',
            '',
            createMaxValueValidator(
              'MAX_WEIGHT',
              'ValidationMessages.Total_weight_must_not_exceed'
            )
          )
          .test(
            'conditional-required',
            t(
              'ValidationMessages.This_field_is_required_when_any_dimension_field_is_filled'
            ),
            isDimensionFieldRequired
          ),

        freightClass: yup
          .number()
          .transform(transformDimensionValue)
          .nullable()
          .test(
            'conditional-required',
            t(
              'ValidationMessages.This_field_is_required_when_any_dimension_field_is_filled'
            ),
            isDimensionFieldRequired
          ),
        description: yup
          .string()
          .transform((value, originalValue) =>
            originalValue === '' ? null : value
          )
          .nullable(),
        isStack: yup.boolean().nullable(),
      })
    ),
  });

  const defaultValues = useMemo(() => {
    let processedServiceIds: any[] = [];
    let processedLimitedAccessType = '';
    let processedLimitedAccess = false;
    let processedLimitedAccessOther = '';
    let inbondData = {
      inbond: false,
      inbondType: '',
      inbondName: '',
      inbondAddress: '',
      inbondContactMethod: '',
      inbondContactValue: '',
    };
    let dangerousData = {
      dangerousGoods: false,
      dangerGoodsType: DANGER_TYPE_LIST[0].value,
      unitedNationsNumber: '',
      packagingGroup: PACKAGING_GROUP_OPTIONS[0].value,
      goodsClass: '',
      description: '',
      emergencyContactName: '',
      emergencyContactNumber: '',
      emergencyContactExt: '',
      emergencyEapnbr: '1-888-CAN-UTEC',
    };
    let lengthMeasurement = MEASUREMENT.LENGTH1.value;
    let weightMeasurement = MEASUREMENT.WEIGHT1.value;

    if (services) {
      processedServiceIds = services.map((val: any) => {
        if (val?.service?.slug === 'limited_access_delivery') {
          processedLimitedAccess = true;
          processedLimitedAccessType = val.limitedAccessType;
          processedLimitedAccessOther = val.limitedAccessOther;
        }

        if (val?.service?.slug === 'in-bond') {
          inbondData.inbond = true;
          inbondData.inbondType = val.inbondType;
          inbondData.inbondName = val.inbondName;
          inbondData.inbondAddress = val.inbondAddress;
          inbondData.inbondContactMethod = val.inbondContactMethod;
          inbondData.inbondContactValue = val.inbondContactValue;
        }

        if (val?.service?.slug === 'dangerous_goods') {
          dangerousData.dangerousGoods = true;
          dangerousData.dangerGoodsType = val.dangerGoodsType;
          dangerousData.unitedNationsNumber = val.unitedNationsNumber;
          dangerousData.packagingGroup = val.packagingGroup;
          dangerousData.goodsClass = val.goodsClass;
          dangerousData.description = val.description;
          dangerousData.emergencyContactName = val.emergencyContactName;
          dangerousData.emergencyContactNumber = val.emergencyContactNumber;
          dangerousData.emergencyContactExt = val.emergencyContactExt;
          dangerousData.emergencyEapnbr = val.emergencyEapnbr;
        }

        return val.serviceId;
      });
    }

    let dimensionData: any = [];

    if (dimensionsDetails && dimensionsDetails.length) {
      weightMeasurement = dimensionsDetails[0]?.weightMeasurement;
      lengthMeasurement = dimensionsDetails[0]?.lengthMeasurement;

      dimensionData = dimensionsDetails.map((dimension: any) => {
        let freightClass = dimension.freightClass;
        let itemClass = dimension.itemClassForDayross;

        if (!freightClass || !itemClass) {
          const freightData = getCalculatedFreightClass({
            itemLength: dimension.itemLength,
            width: dimension.width,
            height: dimension.height,
            weight: dimension.weight,
            lengthUnit: dimension.lengthMeasurement,
            weightUnit: dimension.weightMeasurement,
          });

          freightClass = freightData?.freightClass;
          itemClass = freightData?.itemClassForDayross;
        }

        return {
          id: dimension.id,
          handlingUnit:
            dimension.handlingUnit ||
            (initialState.handlingUnitOptions.length > 0
              ? initialState.handlingUnitOptions[0].value
              : ''),
          handlingUnitNo: dimension.handlingUnitNo || 0,
          weight: dimension.weight || 0,
          itemLength: dimension.itemLength || 0,
          width: dimension.width || 0,
          height: dimension.height || 0,
          totalWeight: dimension.totalWeight || 0,
          isStack: dimension.isStack || false,
          description: dimension.description || null,
          freightClass: freightClass || 0,
          itemClassForDayross: itemClass || 0,
        };
      });
    } else {
      let dimensions = [
        {
          id: null,
          handlingUnit: 1,
          handlingUnitNo: 0,
          weight: 0,
          itemLength: 0,
          width: 0,
          height: 0,
          totalWeight: 0,
          isStack: false,
          description: null,
          freightClass: 0,
          itemClassForDayross: 0,
        },
      ];
      dimensionData = [...dimensions];
    }

    const shipperAddressObj = addressDetails?.shipperLatitude
      ? {
          fullAddress: addressDetails.shipperFullAddress || '',
          address1: addressDetails.shipperAddress1 || '',
          city: addressDetails.shipperCity || '',
          state: addressDetails.shipperState || '',
          country: addressDetails.shipperCountry || '',
          postal: addressDetails.shipperPostal || '',
          latitude: addressDetails.shipperLatitude || '',
          longitude: addressDetails.shipperLongitude || '',
          stateCode: addressDetails.shipperStateCode || '',
          countryCode: addressDetails.shipperCountryCode || '',
          streetNumber: addressDetails.shipperStreetNumber || '',
          companyName: addressDetails.shipperCompanyName || '',
        }
      : null;

    const consigneeAddressObj = addressDetails?.consigneeLatitude
      ? {
          fullAddress: addressDetails.consigneeFullAddress || '',
          address1: addressDetails.consigneeAddress1 || '',
          city: addressDetails.consigneeCity || '',
          state: addressDetails.consigneeState || '',
          country: addressDetails.consigneeCountry || '',
          postal: addressDetails.consigneePostal || '',
          latitude: addressDetails.consigneeLatitude || '',
          longitude: addressDetails.consigneeLongitude || '',
          stateCode: addressDetails.consigneeStateCode || '',
          countryCode: addressDetails.consigneeCountryCode || '',
          streetNumber: addressDetails.consigneeStreetNumber || '',
          companyName: addressDetails.consigneeCompanyName || '',
        }
      : null;

    return {
      classification: addressDetails?.classification || '',
      urgency: addressDetails?.urgency || '',
      pickupDate: addressDetails?.pickupDate || '',
      shipperFullAddress: addressDetails?.shipperFullAddress || '',
      shipperAddress1: addressDetails?.shipperAddress1 || null,
      shipperStreetNumber: addressDetails?.shipperStreetNumber || null,
      shipperCity: addressDetails?.shipperCity || null,
      shipperState: addressDetails?.shipperState || null,
      shipperCountry: addressDetails?.shipperCountry || null,
      shipperPostal: addressDetails?.shipperPostal || null,
      shipperLatitude: addressDetails?.shipperLatitude || null,
      shipperLongitude: addressDetails?.shipperLongitude || null,
      shipperStateCode: addressDetails?.shipperStateCode || null,
      shipperCountryCode: addressDetails?.shipperCountryCode || null,
      shipperCompanyName: addressDetails?.shipperCompanyName || null,
      shipperId: addressDetails?.shipperId || null,
      id: addressDetails?.shipperId || null,
      companyName: addressDetails?.shipperCompanyName || null,
      shipperAddress: shipperAddressObj,
      consigneeFullAddress: addressDetails?.consigneeFullAddress || '',
      consigneeAddress1: addressDetails?.consigneeAddress1 || null,
      consigneeStreetNumber: addressDetails?.consigneeStreetNumber || null,
      consigneeCity: addressDetails?.consigneeCity || null,
      consigneeState: addressDetails?.consigneeState || null,
      consigneeCountry: addressDetails?.consigneeCountry || null,
      consigneePostal: addressDetails?.consigneePostal || null,
      consigneeLatitude: addressDetails?.consigneeLatitude || null,
      consigneeLongitude: addressDetails?.consigneeLongitude || null,
      consigneeStateCode: addressDetails?.consigneeStateCode || null,
      consigneeCountryCode: addressDetails?.consigneeCountryCode || null,
      consigneeCompanyName: addressDetails?.consigneeCompanyName || null,
      consigneeId: addressDetails?.consigneeId || null,
      consigneeAddress: consigneeAddressObj,
      serviceId: processedServiceIds,
      limitedAccessType: processedLimitedAccessType,
      limitedAccess: processedLimitedAccess,
      limitedAccessOther: processedLimitedAccessOther,
      totalWeight: addressDetails?.totalWeight || '',
      linearFootage: addressDetails?.linearFootage || '',
      primaryEquipmentTypeFullName:
        addressDetails?.primaryEquipmentTypeFullName || '',
      primaryEquipmentType: addressDetails?.primaryEquipmentType || '',
      secondaryEquipmentTypeFullNames:
        addressDetails?.secondaryEquipmentTypeFullNames
          ? addressDetails.secondaryEquipmentTypeFullNames
              .split(',')
              .filter((item: string) => item.trim() !== '')
          : [],
      secondaryEquipmentTypes: addressDetails?.secondaryEquipmentTypes
        ? addressDetails.secondaryEquipmentTypes
            .split(',')
            .filter((item: string) => item.trim() !== '')
        : [],
      inbond: inbondData.inbond,
      inbondType: inbondData.inbondType,
      inbondName: inbondData.inbondName,
      inbondAddress: inbondData.inbondAddress,
      inbondContactMethod: inbondData.inbondContactMethod,
      inbondContactValue: inbondData.inbondContactValue,
      insuranceCommercialValue: addressDetails?.insuranceCommercialValue ?? '',
      insuranceCurrencyType:
        addressDetails?.insuranceCurrencyType ??
        initialState.currency ??
        CURRENCY.CAD,
      insuranceCommodity: addressDetails?.insuranceCommodity,
      dangerousGoods: dangerousData.dangerousGoods,
      dangerGoodsType: dangerousData.dangerGoodsType,
      unitedNationsNumber: dangerousData.unitedNationsNumber,
      packagingGroup: dangerousData.packagingGroup,
      goodsClass: dangerousData.goodsClass,
      description: dangerousData.description,
      emergencyContactName: dangerousData.emergencyContactName,
      emergencyContactNumber: dangerousData.emergencyContactNumber,
      emergencyContactExt: dangerousData.emergencyContactExt,
      emergencyEapnbr: dangerousData.emergencyEapnbr,
      dimensions: dimensionData,
      weightMeasurement,
      lengthMeasurement,
    };
  }, [addressDetails, services]);

  const methods = useForm<IAddressForm>({
    resolver: yupResolver(schema) as unknown as Resolver<IAddressForm>,
    defaultValues,
  });
  const { handleSubmit, watch, setValue } = methods;

  const classification = watch('classification');
  const formValues = watch();

  const normalizeValue = (value: any): any => {
    if (value === null || value === undefined) return null;

    if (moment.isMoment(value)) {
      return value.format('YYYY-MM-DDT00:00:00.000Z');
    }

    if (typeof value === 'object' && !Array.isArray(value)) {
      return Object.keys(value).reduce((acc, key) => {
        acc[key] = normalizeValue(value[key]);

        return acc;
      }, {} as any);
    }

    if (Array.isArray(value)) {
      const normalized = value.map(normalizeValue);

      if (
        normalized.length === 1 &&
        (normalized[0] === '' || normalized[0] === null)
      ) {
        return [];
      }

      return normalized;
    }

    if (
      typeof value === 'number' ||
      (typeof value === 'string' &&
        !isNaN(Number(value)) &&
        value.trim() !== '')
    ) {
      return String(value);
    }

    return value;
  };

  const isFormDirty = useMemo(() => {
    const normalizedFormValues = normalizeValue(formValues);
    const normalizedDefaultValues = normalizeValue(defaultValues);

    const fieldsToExclude = [
      'shipperCompanyName',
      'shipperAddress1',
      'shipperStreetNumber',
      'shipperCity',
      'shipperState',
      'shipperCountry',
      'shipperPostal',
      'shipperStateCode',
      'shipperCountryCode',
      'shipperLatitude',
      'shipperLongitude',
      'consigneeCompanyName',
      'consigneeAddress1',
      'consigneeStreetNumber',
      'consigneeCity',
      'consigneeState',
      'consigneeCountry',
      'consigneePostal',
      'consigneeStateCode',
      'consigneeCountryCode',
      'consigneeLatitude',
      'consigneeLongitude',
    ];

    const excludeFields = (obj: any) => {
      const result = { ...obj };

      fieldsToExclude.forEach((field) => {
        delete result[field];
      });

      return result;
    };

    const formValuesToCompare = excludeFields(normalizedFormValues);
    const defaultValuesToCompare = excludeFields(normalizedDefaultValues);

    return (
      JSON.stringify(formValuesToCompare) !==
      JSON.stringify(defaultValuesToCompare)
    );
  }, [formValues, defaultValues]);

  const hasOnlyUrgencyOrSecondaryEquipmentChanged = useMemo(() => {
    const normalizedFormValues = normalizeValue(formValues);
    const normalizedDefaultValues = normalizeValue(defaultValues);

    const fieldsToExclude = [
      'shipperCompanyName',
      'shipperAddress1',
      'shipperStreetNumber',
      'shipperCity',
      'shipperState',
      'shipperCountry',
      'shipperPostal',
      'shipperStateCode',
      'shipperCountryCode',
      'shipperLatitude',
      'shipperLongitude',
      'consigneeCompanyName',
      'consigneeAddress1',
      'consigneeStreetNumber',
      'consigneeCity',
      'consigneeState',
      'consigneeCountry',
      'consigneePostal',
      'consigneeStateCode',
      'consigneeCountryCode',
      'consigneeLatitude',
      'consigneeLongitude',
    ];

    const excludeFields = (obj: any) => {
      const result = { ...obj };

      fieldsToExclude.forEach((field) => {
        delete result[field];
      });

      return result;
    };

    const formValuesToCompare = excludeFields(normalizedFormValues);
    const defaultValuesToCompare = excludeFields(normalizedDefaultValues);

    // Create copies without the fields we want to ignore
    const fieldsToIgnore = [
      'urgency',
      'secondaryEquipmentTypes',
      'secondaryEquipmentTypeFullNames',
    ];
    const formWithoutIgnored = { ...formValuesToCompare };
    const defaultsWithoutIgnored = { ...defaultValuesToCompare };

    fieldsToIgnore.forEach((field) => {
      delete formWithoutIgnored[field];
      delete defaultsWithoutIgnored[field];
    });

    // If forms are equal after removing ignored fields, then only those fields changed
    return (
      JSON.stringify(formWithoutIgnored) ===
        JSON.stringify(defaultsWithoutIgnored) &&
      JSON.stringify(formValuesToCompare) !==
        JSON.stringify(defaultValuesToCompare)
    );
  }, [formValues, defaultValues]);

  const handleUpdateQuoteDetails = (data: any) => {
    const payload = {
      ...data,
      shipperId: data.id,
      consigneeId: data.consigneeId,
    };
    const apiPayload = createPayloadFromAddressForm(payload);

    updateQuote(addressDetails.id, apiPayload)
      .then((result: any) => {
        if (handleUpdate) {
          handleUpdate(result?.data);
        } else {
          if (
            !hasOnlyUrgencyOrSecondaryEquipmentChanged &&
            apiPayload.address.classification === QUOTE_CLASSIFICATION.LTL
          ) {
            dispatch(setIsQuoteDetailsUpdated(true));
          }
          dispatch(setAddressDetails({ ...result?.data?.address }));
          dispatch(setDimensions(result?.data?.dimensions));
          dispatch(setServices(result?.data?.services));
        }

        if (
          result?.data?.hasQuoteDataChanged &&
          result?.data?.quote?.status === STATUS.OPENED
        ) {
          if (setActiveQuotes) {
            setActiveQuotes([]);
          }

          if (setChangedByCustomer) {
            setChangedByCustomer(true);
          }
        }
        dispatch(setIsShowQuoteDetailModal(false));
        dispatch(setPredictiveIndex(result?.data?.predictiveIndexData));
      })
      .catch(async (error: any) => {
        await logError(error, {
          errorMessage: error?.message || 'Error while updating quote',
          errorLocation: 'EditQuoteDetail: updateQuote',
          storeInDatabase: true,
          logToConsole: true,
        });

        const errMsg =
          error?.response?.status === 409
            ? error?.response?.data?.message
            : t('QuotingHub.QuotingDashboard.Dimensions_create_quote_error');
        WalToast.error(errMsg, '');
      })
      .finally(() => {
        setIsUpdateLoading(false);
      });
  };

  const onSubmit = (data: IAddressForm) => {
    setIsUpdateLoading(true);

    // tailgate check
    let isTotalWeightOver = false;
    let isItemLengthOver = false;
    const isTailgate = data.serviceId.some((serviceId: number) =>
      services?.some(
        (service: any) =>
          service.serviceId === serviceId &&
          (service.slug === 'tailgate_pickup' ||
            service.slug === 'tailgate_delivery')
      )
    );
    const isActionTrue =
      action.tailgate ||
      action.weightLinearFootageMismatch ||
      action.weightMismatch ||
      action.linearFootageMismatch;

    if (data?.classification === QUOTE_CLASSIFICATION?.LTL && !isActionTrue) {
      let dimensionsToCheck = data.dimensions;
      let totalWeight = 0;

      dimensionsToCheck.forEach((dimension: any) => {
        totalWeight += dimension.totalWeight;
        const maxLengthOver =
          data?.weightMeasurement === MEASUREMENT.WEIGHT1.value
            ? LBS_MAX_VALUES.ITEM_LENGTH_OVER
            : KGS_MAX_VALUES.ITEM_LENGTH_OVER;

        if (dimension.itemLength >= maxLengthOver) {
          isItemLengthOver = true;
        }
      });

      isTotalWeightOver =
        data.weightMeasurement === MEASUREMENT.WEIGHT1?.value
          ? totalWeight >= LBS_MAX_VALUES.TAILGATE_MAX_WEIGHT
          : totalWeight >= KGS_MAX_VALUES.TAILGATE_MAX_WEIGHT;
    }

    const isTailgateRequired =
      isTailgate &&
      (isTotalWeightOver || isItemLengthOver) &&
      data?.classification === QUOTE_CLASSIFICATION?.LTL;
    const totalDimensionsWeight = data?.dimensions
      ? data?.dimensions.reduce(
          (sum: any, item: any) => +sum + (+item.totalWeight || 0),
          0
        )
      : 0;

    if (isTailgateRequired && !isActionTrue) {
      handleAction('tailgate', {
        weightMeasurement: data.weightMeasurement,
      });
      setIsUpdateLoading(false);

      return;
    }

    // weight and linear footage check
    const isWeightMismatch =
      data?.classification === QUOTE_CLASSIFICATION?.LTL &&
      data.totalWeight &&
      totalDimensionsWeight &&
      totalDimensionsWeight != +data.totalWeight;
    const totalDimensionsLinearFootageData =
      formatLinearFootage(
        calculateLinearFootage(data?.dimensions, data?.primaryEquipmentType)
      ) || undefined;
    const isLinearFootageMismatch =
      data?.classification === QUOTE_CLASSIFICATION?.LTL &&
      data.linearFootage &&
      totalDimensionsLinearFootageData &&
      totalDimensionsLinearFootageData != data.linearFootage;

    if (isWeightMismatch && isLinearFootageMismatch) {
      handleAction('weightLinearFootageMismatch', {
        totalWeight: totalDimensionsWeight,
        linearFootage: totalDimensionsLinearFootageData,
        weightMeasurement: data.weightMeasurement,
      });
      setIsUpdateLoading(false);

      return;
    }

    if (isWeightMismatch) {
      handleAction('weightMismatch', {
        totalWeight: totalDimensionsWeight,
        weightMeasurement: data.weightMeasurement,
      });
      setIsUpdateLoading(false);

      return;
    }

    if (isLinearFootageMismatch) {
      handleAction('linearFootageMismatch', {
        linearFootage: totalDimensionsLinearFootageData,
        weightMeasurement: data.weightMeasurement,
      });
      setIsUpdateLoading(false);

      return;
    }

    handleUpdateQuoteDetails(data);
  };

  const handleClose = () => {
    if (handleUpdate) {
      dispatch(resetQuoteState());
    } else {
      dispatch(setIsShowQuoteDetailModal(false));
      dispatch(setIsViewQuote(true));
      dispatch(setActiveTabQuote('address'));
    }
  };

  const handleTabChange = (e: any) => {
    dispatch(setActiveTabQuote(e.target.dataset.value));
  };

  const getTabForErrorKey = useCallback((key: string) => {
    if (ERROR_FIELDS.ADDRESS.includes(key)) {
      return QUOTE_TABS.ADDRESS;
    }

    if (ERROR_FIELDS.QUOTE_DETAIL.includes(key)) {
      return QUOTE_TABS.QUOTE_DETAIL;
    }

    if (key.startsWith('dimensions') || ERROR_FIELDS.DIMENSIONS.includes(key)) {
      return QUOTE_TABS.DIMENSIONS;
    }

    return null;
  }, []);

  const handleErrorsAndSetTab = useCallback(
    (err: any) => {
      const errorKeys = Object.keys(err);

      const currentTabHasErrors = errorKeys.some(
        (key) => getTabForErrorKey(key) === activeTab
      );

      if (currentTabHasErrors) {
        return;
      }

      const targetTab = errorKeys
        .map(getTabForErrorKey)
        .find((tab) => tab !== null);

      if (targetTab) {
        dispatch(setActiveTabQuote(targetTab));
      }
    },
    [dispatch, activeTab, getTabForErrorKey]
  );

  const handleError = (err: any) => handleErrorsAndSetTab(err);

  const handleMismatch = (fields: (keyof IAddressForm)[]) => () => {
    if (action.data) {
      fields.forEach((field) => {
        setValue(field as any, action.data?.[field]);
      });
    }
    handleActionClose(false)();
    handleSubmit(onSubmit, handleError)();
  };

  const handleTailgate = (status: boolean) => () => {
    setAction(initialQuoteAction);

    if (status) {
      handleSubmit(onSubmit, handleError)();
    } else {
      setIsUpdateLoading(false);
    }
  };

  const handleViewQuote = () => {
    dispatch(setIsViewQuote(false));
  };

  const QUOTE_DETAIL_TABS = [
    {
      value: QUOTE_TABS.ADDRESS,
      name: 'Address',
      permission: [QUOTE_CLASSIFICATION.LTL, QUOTE_CLASSIFICATION.FTL],
      icon: <MarkerPin01 className="vertical-tab-icon-sm flex-none" />,
    },
    {
      value: QUOTE_TABS.QUOTE_DETAIL,
      name: 'Quote Detail',
      permission: [QUOTE_CLASSIFICATION.LTL, QUOTE_CLASSIFICATION.FTL],
      icon: <Truck01 className="vertical-tab-icon-sm flex-none" />,
    },
    {
      value: QUOTE_TABS.DIMENSIONS,
      name: 'Dimensions',
      permission: [QUOTE_CLASSIFICATION.LTL, QUOTE_CLASSIFICATION.FTL],
      icon: <Container className="vertical-tab-icon-sm flex-none" />,
    },
  ];

  return (
    <>
      <CommonModal
        title={
          isViewQuote
            ? t('QuotingHub.Common.View_Quote_Details')
            : t('QuotingHub.Common.Edit_Quote_Details_with_quote_id', {
                quoteId: addressDetails?.code ?? '',
                defaultValue: `Edit Quote Details - ${
                  addressDetails?.code ?? ''
                }`,
              })
        }
        handleClose={handleClose}
        size={' max-w-[1100px] h-[88vh] '}
        modalClassName="flex flex-col"
        primaryBtnText={
          isStatusWonOrLost
            ? ''
            : isViewQuote
            ? t('Common.Edit')
            : t('Common.Save_Changes')
        }
        secondaryBtnText={t('Common.Cancel')}
        primaryBtnDisabled={
          isViewQuote ? false : isUpdateLoading || !isFormDirty
        }
        primaryBtnLoading={isUpdateLoading}
        primaryBtnOnClick={
          isViewQuote ? handleViewQuote : handleSubmit(onSubmit, handleError)
        }
        secondaryBtnOnClick={handleClose}
        ModalWithSidebar={true}
        ContentLeft={
          <>
            <TabButton
              activeClassName="tab-box-vertical-active"
              isModalTabVerticalSidebar={true}
              isVerticalBoxTab={true}
              tabArray={QUOTE_DETAIL_TABS.filter((e: any) =>
                e.permission.includes(classification)
              )}
              isActive={activeTab}
              handleOnClick={handleTabChange}
            />
          </>
        }
      >
        <div className="flex flex-1 overflow-auto">
          <div
            className={`flex-1 px-4 py-4 overflow-auto custom-scrollbar-v2 scrollbar-hide ${
              activeTab === QUOTE_TABS.DIMENSIONS ? `!pt-0` : `pt-4 space-y-4 `
            }`}
          >
            <FormProvider {...methods}>
              {activeTab === QUOTE_TABS.ADDRESS ? <AddressTab /> : ''}
              {activeTab === QUOTE_TABS.QUOTE_DETAIL ? <QuoteDetailTab /> : ''}
              {activeTab === QUOTE_TABS.DIMENSIONS ? <DimensionsTab /> : ''}
            </FormProvider>
          </div>
        </div>
      </CommonModal>
      {action.weightMismatch && (
        <WeightMismatchModal
          handleActionClose={handleActionClose}
          handleMismatch={handleMismatch(['totalWeight'])}
          data={action.data}
        />
      )}
      {action.linearFootageMismatch && (
        <LinearFootageMismatchModal
          handleActionClose={handleActionClose}
          handleMismatch={handleMismatch(['linearFootage'])}
          data={action.data}
        />
      )}
      {action.weightLinearFootageMismatch && (
        <WeightLinearFootageMismatchModal
          handleActionClose={handleActionClose}
          handleMismatch={handleMismatch(['totalWeight', 'linearFootage'])}
          data={action.data}
        />
      )}
      {action.tailgate && (
        <CommonModal
          title={
            <h6 className="text-textSecondary text-lg font-semibold">
              {t('QuotingHub.Common.Tailgate_Over_Dimensions')}
            </h6>
          }
          modalTitleDesc={
            <p
              className="text-grayLight600 text-sm font-normal"
              dangerouslySetInnerHTML={{
                __html: t('QuotingHub.QuotingDashboard.tailgate_warning', {
                  length: FOOT,
                  weight:
                    action.data &&
                    action.data?.weightMeasurement === MEASUREMENT.WEIGHT1.value
                      ? `<span style="color: #444CE7; font-weight: 600;">${LBS_MAX_VALUES.TAILGATE_MAX_WEIGHT}lbs</span>`
                      : `<span style="color: #444CE7; font-weight: 600;">${KGS_MAX_VALUES.TAILGATE_MAX_WEIGHT}kgs</span>`,
                }),
              }}
            />
          }
          modalHeaderClass="border-b-0 !px-6 !pt-6 !pb-5 !bg-transparent"
          modalHeaderTextClass="!flex-col"
          modalFooterClass="border-t-0 !bg-transparent"
          closeBtnClass="-mt-2 -mr-2"
          handleClose={handleTailgate(false)}
          size="max-w-[420px]"
          primaryBtnText={t('Common.confirm_yes')}
          secondaryBtnText={t('Common.Modify_Selection')}
          secondaryBtnOnClick={handleTailgate(false)}
          primaryBtnOnClick={handleTailgate(true)}
        >
          <></>
        </CommonModal>
      )}
    </>
  );
};

export default QuoteDetailModal;
