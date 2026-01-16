import moment from 'moment';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
// import { IMapAddress } from 'src/app/QuotingHub/QuotingDashboard/AddressDetails/Address.interface';
import CommonModal from 'src/components/CommonModal';
import ConfirmModal from 'src/components/ConfirmModal';
import {
  DATE_FORMAT,
  FOOT,
  KGS,
  LBS,
  MEASUREMENT,
  QUOTE_CLASSIFICATION,
  TIME_FORMAT,
} from 'src/constants/common';
import useAddressDetails from 'src/hooks/useAddressDetails';
// import { setIsDimensionAvailableInQuote } from 'src/redux/Quoting.slice';
import { setIsDimensionAvailableInQuote } from 'src/redux/Quoting.slice';
import {
  createUpdateDimension,
  createUpdateService,
  getQuote,
  updateQuote,
} from 'src/services/QuoteService';
import {
  calculateLinearFootage,
  formatLinearFootage,
  getCalculatedFreightClass,
} from 'src/utils/CommonFunctions';
import WalToast from 'src/utils/WalToast';

import { IMapAddress } from '../AddressDetails/Address.interface';

import AddressTab from './AddressTab';
import DimensionTab from './DimensionTab';
import QuoteDetails from './QuoteDetails';
import {
  dimensionItemHasSomeValue,
  isValidAddress,
  isValidDimension,
  isValidQuoteDetail,
} from './validation.helpers';

interface IFormData {
  [key: string]: any;
  addressDetail: {
    customerMasterId: string;
    shipperId: number | null;
    shipperCompanyName: string;
    shipperAddress: IMapAddress;
    pickupDate: string;
    urgency: string;
    consigneeId: number | null;
    consigneeCompanyName: string;
    consigneeAddress: IMapAddress;
    totalWeight: string | number | undefined;
    linearFootage: string | number | undefined;
    classification: string | null;
    insuranceCommercialValue: string | number | undefined;
    insuranceCommodity: string | null | undefined;
    primaryEquipmentType: any;
    insuranceCurrencyType: string;
    primaryEquipmentTypeFullName: any;
    secondaryEquipmentTypeFullNames: any;
    secondaryEquipmentTypes: any;
  };
  quoteDetail?: any;
  dimensions: any[];
}

const initValidateMeasurement = {
  weight: LBS.WEIGHT,
  length: LBS.LENGTH,
  width: LBS.WIDTH,
  height: LBS.HEIGHT,
  maxTotalWeight: 100000,
};

const initAction = {
  mode: '',
  tailgate: false,
  unusual: false,
  totalWeightMismatch: false,
  linearFootageMismatch: false,
  weightAndLinearFootageConfirm: false,
};

/* eslint-disable max-lines-per-function */
interface IProps {
  activeTab: any;
  setActiveTab: any;
  setQuoteDetailData?: any;
  quoteId: any;
  handleEditQuoteModalClose: any;
  setAddressDetails?: any;
  isViewQuote?: any;
  setIsDisplayDimensionsDetail?: any;
  setIsRefresh?: any;
  classificationType: any;
  setIsFromQuoteDetail?: any;
  initialQuoteData: any;
  isQuoteDetail?: boolean;
  setQuoteRefreshDataAfterEdit?: any;
  setIsShowSkeletonInSpotQuote?: any;
  setIsDirectCarrierRateLoading?: any;
  setIsDimensionAvailable?: any;
  setIsGetRate?: any;
  isStatusWonOrLost?: boolean;
  setQuoteList?: any;
}

const EditQuoteDetail = ({
  activeTab,
  setActiveTab,
  setQuoteDetailData,
  quoteId,
  handleEditQuoteModalClose,
  setAddressDetails,
  isViewQuote = false,
  setIsDisplayDimensionsDetail = () => {},
  setIsRefresh = () => {},
  classificationType,
  setIsFromQuoteDetail = () => {},
  initialQuoteData,
  isQuoteDetail = false,
  setQuoteRefreshDataAfterEdit = () => {},
  setIsShowSkeletonInSpotQuote,
  setIsDirectCarrierRateLoading,
  setIsDimensionAvailable,
  setIsGetRate,
  isStatusWonOrLost = false,
  setQuoteList,
}: IProps) => {
  // const {
  //   googleMapStatus,
  //   isServiceLoading,
  //   isVehicleTypeLoading,
  //   vehicleTypeOptions,
  //   serviceTypes,
  //   handlingUnitOptions,
  //   isHandlingUnitLoading,
  // } = useContext(BasicContext);

  const {
    googleMapStatus,
    isServiceLoading,
    isVehicleTypeLoading,
    vehicleTypeOptions,
    serviceTypes,
    handlingUnitOptions,
    isHandlingUnitLoading,
  } = useAddressDetails();

  const isChangedForRateRef = useRef(false);
  const dispatch = useDispatch();

  let { addressDetails, dimensions, additionalService } = initialQuoteData;

  const currentFormData: IFormData = {
    addressDetail: {
      customerMasterId: addressDetails?.isCustomerDeleted
        ? ''
        : addressDetails?.customerMasterId,
      pickupDate: addressDetails?.pickupDate,
      urgency: addressDetails?.urgency,
      shipperId: addressDetails?.shipperId,
      shipperCompanyName: addressDetails?.shipperCompanyName,
      consigneeId: addressDetails?.consigneeId,
      consigneeCompanyName: addressDetails?.consigneeCompanyName,
      primaryEquipmentType: addressDetails?.primaryEquipmentType,
      secondaryEquipmentTypes:
        addressDetails?.secondaryEquipmentTypes?.split(','),
      classification: addressDetails?.classification,
      primaryEquipmentTypeFullName:
        addressDetails?.primaryEquipmentTypeFullName?.split(','),
      secondaryEquipmentTypeFullNames:
        addressDetails?.secondaryEquipmentTypeFullNames?.split(','),
      shipperAddress: {
        fullAddress: addressDetails?.shipperFullAddress,
        address1: addressDetails?.shipperAddress1,
        city: addressDetails?.shipperCity,
        state: addressDetails?.shipperState,
        country: addressDetails?.shipperCountry,
        postal: addressDetails?.shipperPostal,
        latitude: addressDetails?.shipperLatitude?.toString(),
        longitude: addressDetails?.shipperLongitude?.toString(),
        stateCode: addressDetails?.shipperStateCode,
        countryCode: addressDetails?.shipperCountryCode,
        streetNumber: addressDetails?.shipperStreetNumber,
      },
      consigneeAddress: {
        fullAddress: addressDetails?.consigneeFullAddress,
        address1: addressDetails?.consigneeAddress1,
        city: addressDetails?.consigneeCity,
        state: addressDetails?.consigneeState,
        country: addressDetails?.consigneeCountry,
        postal: addressDetails?.consigneePostal,
        latitude: addressDetails?.consigneeLatitude?.toString(),
        longitude: addressDetails?.consigneeLongitude?.toString(),
        stateCode: addressDetails?.consigneeStateCode,
        countryCode: addressDetails?.consigneeCountryCode,
        streetNumber: addressDetails?.consigneeStreetNumber,
      },
      linearFootage: addressDetails?.linearFootage,
      totalWeight: addressDetails?.totalWeight,
      insuranceCommercialValue: addressDetails?.insuranceCommercialValue,
      insuranceCurrencyType: addressDetails?.insuranceCurrencyType,
      insuranceCommodity: addressDetails?.insuranceCommodity,
    },
    dimensions: [
      {
        id: null,
        handlingUnit: '1',
        handlingUnitNo: 0,
        weight: 0,
        itemLength: 0,
        width: 0,
        height: 0,
        totalWeight: 0,
        freightClass: 0,
        isCommodity: false,
        isStack: true,
        weightMeasurement: MEASUREMENT.WEIGHT1.value,
        commodityId: null,
        commodityName: null,
        sub: null,
        description: null,
      },
    ],
  };

  const initialFormDataRef = useRef<any>(null);
  const [totalWeightValue, setTotalWeightValue] = useState(null);
  const [linearFootageValue, setLinearFootageValue] = useState<any>(null);
  const [quoteData, setQuoteData] = useState<any>({});
  const [action, setAction] = useState(initAction);
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdateLoading, setIsUpdateLoading] = useState(false);
  const [quoteFormData, setQuoteFormData] = useState<any>(currentFormData);
  const [lengthMeasurement, setLengthMeasurement] = useState(
    MEASUREMENT.LENGTH1.value
  );
  const [weightMeasurement, setWeightMeasurement] = useState(
    MEASUREMENT.WEIGHT2.value
  );

  const [isAddressOrQuoteDetailChanged, setIsAddressOrQuoteDetailChanged] =
    useState<boolean>(false);

  const [validateMeasurement, setValidateMeasurement] = useState(
    initValidateMeasurement
  );
  const [validFormData, setValidFormData] = useState<any>({
    address: null,
    dimensions: null,
    quoteDetails: null,
  });
  const [isTotalWeightManuallyChanged, setIsTotalWeightManuallyChanged] =
    useState(false);
  const [isLinearFootageManuallyChanged, setIsLinearFootageManuallyChanged] =
    useState<boolean>(false);
  const [totalDimensionsWeight, setTotalDimensionsWeight] = useState(null);
  const [totalDimensionsLinearFootage, setTotalDimensionsLinearFootage] =
    useState<any>(null);
  const [isChangeTotalWeight, setIsChangeTotalWeight] =
    useState<boolean>(false);
  const [isDimensionsChanged, setIsDimensionsChanged] =
    useState<boolean>(false);
  const [isChangeLinearFootage, setIsChangeLinearFootage] =
    useState<boolean>(false);
  const [openItems, setOpenItems] = useState(new Set());
  const [submitAction, setSubmitAction] = useState({
    isUpdateAddress: false,
    isUpdateDimension: false,
    isUpdateQuoteDetail: false,
  });
  const [isEditQuoteDisabled, setIsEditQuoteDisabled] = useState<boolean>(true);
  const { t } = useTranslation();

  useEffect(() => {
    if (isViewQuote) {
      setIsEditQuoteDisabled(false);
    }
  }, [isViewQuote]);

  const ltlTabArray = [
    {
      value: 'address',
      name: t('Common.Address'),
      isAllow: true,
    },
    {
      value: 'quote_detail',
      name: t('QuotingHub.QuotingDashboard.Quote_Details'),
      isAllow: true,
    },
    {
      value: 'dimensions',
      name: t('Common.Dimensions'),
      isAllow: true,
    },
  ];
  const ftlTabArray = [
    {
      value: 'address',
      name: t('Common.Address'),
      isAllow: true,
    },
    {
      value: 'quote_detail',
      name: t('Carrier.Spot_Quotes_Details'),
      isAllow: true,
    },
  ];

  let tabArray: any = [];

  if (quoteFormData?.addressDetail?.classification) {
    if (
      quoteFormData?.addressDetail?.classification === QUOTE_CLASSIFICATION.LTL
    ) {
      tabArray = ltlTabArray;
    } else {
      tabArray = ftlTabArray;
    }
  } else {
    if (classificationType == QUOTE_CLASSIFICATION.LTL) {
      tabArray = ltlTabArray;
    } else {
      tabArray = ftlTabArray;
    }
  }

  useEffect(() => {
    if (initialQuoteData) {
      setQuoteData(initialQuoteData);
    }
  }, [initialQuoteData]);

  useEffect(() => {
    const processData = () => {
      const dimensionData: any = [];
      const isTailgate: any = [];
      const formDataFromServices: any = {};
      const savedServicesArray: any = [];

      if (dimensions) {
        if (dimensions[0]?.weightMeasurement) {
          setWeightMeasurement(dimensions[0]?.weightMeasurement || '');
        }

        for (const dimension of dimensions) {
          delete dimension.createdAt;
          delete dimension.updatedAt;

          let freightClass = dimension.freightClass;
          let itemClass = dimension.itemClassForDayross;

          let lengthMeasurementValue = dimension.lengthMeasurement;
          setLengthMeasurement(lengthMeasurementValue);

          dimensionData.handlingUnit =
            handlingUnitOptions.length > 0 ? handlingUnitOptions[0].value : '';

          if (!freightClass || !itemClass) {
            const fetchFreightData = () => {
              const freightData = getCalculatedFreightClass({
                itemLength: dimension.itemLength,
                width: dimension.width,
                height: dimension.height,
                weight: dimension.weight,
                lengthUnit: dimension.lengthMeasurement,
                weightUnit: dimension.weightMeasurement,
              });

              dimension.freightClass = freightData?.freightClass;
              dimension.itemClassForDayross = freightData?.itemClassForDayross;
            };

            fetchFreightData();
          }

          dimensionData.push(dimension);
        }
      }

      if (additionalService) {
        additionalService.forEach((val: any) => {
          if (
            val.slug === 'tailgate_pickup' ||
            val.slug === 'tailgate_delivery'
          ) {
            isTailgate.push(val.serviceId);
          }

          if (val.slug === 'limited_access_delivery') {
            formDataFromServices.limitedAccess = true;
            formDataFromServices.limitedAccessType = val.limitedAccessType;
            formDataFromServices.limitedAccessOther = val.limitedAccessOther;
          }

          if (val.slug === 'in-bond') {
            formDataFromServices.inbond = true;
            formDataFromServices.inbondType = val.inbondType;
            formDataFromServices.inbondName = val.inbondName;
            formDataFromServices.inbondAddress = val.inbondAddress;
            formDataFromServices.inbondContactMethod = val.inbondContactMethod;
            formDataFromServices.inbondContactValue = val.inbondContactValue;
          }

          if (val.slug === 'dangerous_goods') {
            formDataFromServices.dangerousGoods = true;
            formDataFromServices.dangerGoodsType = val.dangerGoodsType;
            formDataFromServices.goodsClass = val.goodsClass;
            formDataFromServices.description = val.description;
            formDataFromServices.unitedNationsNumber = val.unitedNationsNumber;
            formDataFromServices.packagingGroup = val.packagingGroup;
            formDataFromServices.emergencyContactName =
              val.emergencyContactName;
            formDataFromServices.emergencyContactNumber =
              val.emergencyContactNumber;
            formDataFromServices.emergencyContactExt = val.emergencyContactExt;
            formDataFromServices.emergencyEapnbr = val.emergencyEapnbr;
          }

          savedServicesArray.push(val.serviceId);
        });
      }

      const serviceData = {
        serviceId: savedServicesArray.join(','),
        services: savedServicesArray,
        ...formDataFromServices,
      };

      setQuoteFormData((old: any) => ({
        ...old,
        addressDetail: currentFormData.addressDetail,
        dimensions: dimensionData.length ? dimensions : old.dimensions,
        services: {
          ...serviceData,
          isTailgate,
        },
      }));

      if (!initialFormDataRef.current) {
        initialFormDataRef.current = {
          addressDetail: currentFormData.addressDetail,
          dimensions: dimensions,
          services: {
            ...serviceData,
            isTailgate,
          },
        };
      }

      if (quoteId) {
        setIsLoading(false);
      }
    };

    if (!isHandlingUnitLoading && handlingUnitOptions?.length > 0) {
      processData();
    }
  }, [
    dimensions,
    additionalService,
    handlingUnitOptions,
    isHandlingUnitLoading,
    quoteId,
  ]);

  useEffect(() => {
    setIsFromQuoteDetail(true);

    return () => {
      setIsFromQuoteDetail(false);
    };
  }, []);

  const handleServiceActionType = (actionKey: string) => {
    setAction((old) => ({ ...old, [actionKey]: true }));
  };

  const compareArrays = (
    originalArray: any,
    modifiedArray: any,
    compareKey: any[] = []
  ) => {
    if (originalArray?.length !== modifiedArray?.length) {
      return false;
    }

    for (let i = 0; i < originalArray.length; i++) {
      const originalObj = originalArray[i];
      const modifiedObj = modifiedArray[i];

      for (let key in originalObj) {
        if (compareKey.includes(key) && originalObj[key] !== modifiedObj[key]) {
          return false;
        }
      }
    }

    return true;
  };

  const handleQuoteClosingAction = useCallback(() => {
    if (isQuoteDetail) {
      setIsDirectCarrierRateLoading(false);
      setIsDimensionAvailable(false);
      setIsGetRate(false);

      getQuote(quoteId)
        .then((response: any) => {
          setQuoteRefreshDataAfterEdit({
            response,
            isChangedForRate: isChangedForRateRef.current,
          });

          const hasDimensions = !!(response?.data?.dimensions?.length > 0);

          setIsDimensionAvailable(hasDimensions);
          setIsGetRate(hasDimensions);
          dispatch(setIsDimensionAvailableInQuote(hasDimensions));
        })
        .catch((error: any) => {
          console.log('error ', error);
        })
        .finally(() => {
          setIsDirectCarrierRateLoading(true);
          handleEditQuoteModalClose();
          setIsUpdateLoading(false);
        });
    } else {
      if (setIsRefresh) {
        setIsRefresh(true);
      }
      handleEditQuoteModalClose();
      setIsUpdateLoading(false);
    }
  }, [
    isQuoteDetail,
    quoteId,
    setQuoteRefreshDataAfterEdit,
    handleEditQuoteModalClose,
    setIsRefresh,
    quoteData,
  ]);

  const submitService = () => {
    let serviceDetail = quoteFormData.services;
    const serviceFormData: any = {
      quoteId: quoteId,
      serviceId: serviceDetail.services.join(','),
      limitedAccess: serviceDetail?.isLimitedMore,
      inbond: serviceDetail?.isInbondMore,
      dangerousGoods: serviceDetail?.isDangerousMore,
      isFromEditQuoteDetail: true,
    };

    if (serviceDetail?.isLimitedMore) {
      serviceFormData.limitedAccessType = serviceDetail?.limitedAccessType;
      serviceFormData.limitedAccessOther = serviceDetail?.limitedAccessOther;
    }

    if (serviceDetail?.isInbondMore) {
      serviceFormData.inbondType = serviceDetail?.inbondType;
      serviceFormData.inbondName = serviceDetail?.inbondName;
      serviceFormData.inbondAddress = serviceDetail?.inbondAddress;
      serviceFormData.inbondContactMethod = serviceDetail?.inbondContactMethod;
      serviceFormData.inbondContactValue = serviceDetail?.inbondContactValue;
    }

    if (serviceDetail?.isDangerousMore) {
      serviceFormData.dangerGoodsType = serviceDetail?.dangerGoodsType;
      serviceFormData.goodsClass = serviceDetail?.goodsClass;
      serviceFormData.description = serviceDetail?.description;
      serviceFormData.unitedNationsNumber = serviceDetail?.unitedNationsNumber;
      serviceFormData.packagingGroup = serviceDetail?.packagingGroup;
      serviceFormData.emergencyContactName =
        serviceDetail?.emergencyContactName;
      serviceFormData.emergencyContactNumber =
        serviceDetail?.emergencyContactNumber;
      serviceFormData.emergencyContactExt = serviceDetail?.emergencyContactExt;
      serviceFormData.emergencyEapnbr = serviceDetail?.emergencyEapnbr;
    }

    if (serviceDetail?.isDeclaredValueMore) {
      serviceFormData.declaredValue = serviceDetail?.declaredValue;
      serviceFormData.isDeclaredValue = serviceDetail?.isDeclaredValueMore;
      serviceFormData.currency = serviceDetail?.declaredValueUnit;
    }
    createUpdateService(serviceFormData)
      .then((result: any) => {
        setQuoteList((prev: any) =>
          prev?.map((i: any) =>
            i?.id === quoteId ? { ...i, selectedServices: result?.data } : i
          )
        );
        handleQuoteClosingAction();
      })
      .catch(() => {
        WalToast.error(
          t('QuotingHub.QuotingDashboard.Dimensions_service_error'),
          ''
        );
        setIsUpdateLoading(false);
      });
  };

  function containsWholeMatchForEquipmentType(str: string) {
    const strParts = str
      ? str.split(',').map((item) => item.trim().toLowerCase())
      : [];

    return ['van', 'dry van', 'reefer', 'straight truck'].some((item) =>
      strParts.includes(item.toLowerCase())
    );
  }

  const submitDimension = () => {
    const dimensionsData = quoteFormData?.dimensions
      .map((formDataField: any) => {
        const hasSomeValue = dimensionItemHasSomeValue(formDataField);

        if (hasSomeValue) {
          return formDataField;
        } else {
          return false;
        }
      })
      .filter((e: any) => e);

    if (setIsShowSkeletonInSpotQuote) {
      setIsShowSkeletonInSpotQuote(dimensionsData.length > 0);
    }

    createUpdateDimension({
      dimensions: dimensionsData,
      quoteId: quoteId,
    })
      .then((result) => {
        if (result) {
          setQuoteList((prev: any) =>
            prev?.map((i: any) =>
              i?.id === quoteId ? { ...i, dimensions: result?.data?.data } : i
            )
          );

          if (
            submitAction.isUpdateQuoteDetail ||
            submitAction.isUpdateAddress
          ) {
            submitService();
          } else {
            handleQuoteClosingAction();
          }
        }
      })
      .catch((err) => {
        setIsLoading(false);
        setIsUpdateLoading(false);
        console.error(err);
        WalToast.error(t('QuotingHub.Common.Dimensions_update_error'), '');
      });
  };

  const submitAddressDetail = () => {
    let formData = quoteFormData.addressDetail;

    if (isChangeTotalWeight) {
      formData.totalWeight = totalDimensionsWeight;
    }

    if (isChangeLinearFootage) {
      formData.linearFootage = totalDimensionsLinearFootage;
    }

    let addressValidObj = isValidAddress(quoteFormData?.addressDetail);

    let quoteDetailValidObj = isValidQuoteDetail(quoteFormData?.addressDetail);

    if (!addressValidObj?.valid) {
      setValidFormData({
        address: addressValidObj?.validFormData,
        dimensions: null,
        quoteDetails: null,
      });
      setActiveTab('address');
      setIsUpdateLoading(false);

      return true;
    }

    if (
      quoteFormData?.addressDetail?.classification !== QUOTE_CLASSIFICATION.FTL
    ) {
      let dimensionValidObj = isValidDimension(
        quoteFormData?.dimensions,
        validateMeasurement
      );

      setValidFormData({
        address: addressValidObj?.validFormData,
        dimensions:
          quoteFormData?.addressDetail?.classification !==
          QUOTE_CLASSIFICATION.FTL
            ? dimensionValidObj?.validFormData
            : null,
        quoteDetails: quoteDetailValidObj?.validFormData,
      });

      if (!dimensionValidObj?.valid) {
        setActiveTab('dimensions');
        setIsUpdateLoading(false);

        return true;
      }
    } else {
      setValidFormData({
        address: addressValidObj?.validFormData,
        dimensions: null,
        quoteDetails: quoteDetailValidObj?.validFormData,
      });
    }

    if (!quoteDetailValidObj?.valid) {
      setActiveTab('quote_detail');
      setIsUpdateLoading(false);

      return true;
    }

    const pickupDateTime = moment(formData.pickupDate)
      .hours(moment().hours())
      .minutes(moment().minutes())
      .seconds(moment().seconds())
      .utc()
      .format(`${DATE_FORMAT} ${TIME_FORMAT}`);

    const addressData: any = {
      customerMasterId: formData?.customerMasterId,
      pickupDate: pickupDateTime,
      shipperId: formData.shipperId,
      shipperCompanyName: formData.shipperCompanyName,
      shipperFullAddress: formData.shipperAddress.fullAddress,
      shipperAddress1: formData.shipperAddress.address1,
      shipperStreetNumber: formData?.shipperAddress?.streetNumber || null,
      shipperCity: formData.shipperAddress.city,
      shipperState: formData.shipperAddress.state,
      shipperCountry: formData.shipperAddress.country,
      shipperPostal: formData.shipperAddress.postal,
      shipperLatitude: formData.shipperAddress.latitude,
      shipperLongitude: formData.shipperAddress.longitude,
      shipperStateCode: formData.shipperAddress.stateCode,
      shipperCountryCode: formData.shipperAddress.countryCode,
      consigneeId: formData.consigneeId,
      consigneeCompanyName: formData.consigneeCompanyName,
      consigneeFullAddress: formData.consigneeAddress.fullAddress,
      consigneeAddress1: formData.consigneeAddress.address1,
      consigneeStreetNumber: formData?.consigneeAddress?.streetNumber || null,
      consigneeCity: formData.consigneeAddress.city,
      consigneeState: formData.consigneeAddress.state,
      consigneeCountry: formData.consigneeAddress.country,
      consigneePostal: formData.consigneeAddress.postal,
      consigneeLatitude: formData.consigneeAddress.latitude,
      consigneeLongitude: formData.consigneeAddress.longitude,
      consigneeStateCode: formData.consigneeAddress.stateCode,
      consigneeCountryCode: formData.consigneeAddress.countryCode,
      primaryEquipmentType: formData.primaryEquipmentType?.toString(),
      secondaryEquipmentTypes: formData.secondaryEquipmentTypes?.toString(),
      primaryEquipmentTypeFullName:
        formData.primaryEquipmentTypeFullName?.toString(),
      secondaryEquipmentTypeFullNames:
        formData.secondaryEquipmentTypeFullNames?.toString(),
      linearFootage:
        formData?.classification !== QUOTE_CLASSIFICATION.FTL &&
        formData.linearFootage
          ? formData?.linearFootage ?? ''
          : '',
      totalWeight: formData.totalWeight ?? undefined,
      classification: formData?.classification,
      insuranceCommercialValue: formData.insuranceCommercialValue ?? '',
      insuranceCurrencyType: formData.insuranceCurrencyType ?? 0,
      insuranceCommodity: formData.insuranceCommodity ?? '',
      isFromQuoteRequest: quoteId ? true : false,
    };

    if (window.MODE !== 'production' && formData?.emailContentId) {
      addressData.emailContentId = formData?.emailContentId;
    }

    if (window.MODE !== 'production' && formData?.urgency) {
      addressData.urgency = formData?.urgency;
    }
    let oldPickUpDate = moment(quoteData.addressDetails.pickupDate).format(
      'YYYY-MM-DD'
    );
    let newPickUpDate = moment(formData.pickupDate).format('YYYY-MM-DD');
    let currentSavedServices = null;
    let updatedServices = null;

    if (quoteData?.additionalService?.length) {
      currentSavedServices = quoteData.additionalService
        .map((val: any) => val.serviceId)
        .join(',');
    }

    if (quoteFormData?.services?.services?.length) {
      updatedServices = quoteFormData.services.services.join(',');
    }
    let isSameArray = true;

    if (formData?.classification === QUOTE_CLASSIFICATION.LTL) {
      isSameArray = compareArrays(
        quoteData?.dimensions,
        quoteFormData?.dimensions,
        [
          'handlingUnit',
          'handlingUnitNo',
          'height',
          'width',
          'itemLength',
          'weight',
          'freightClass',
          'isStack',
        ]
      );
    }

    isChangedForRateRef.current = false;

    if (
      (oldPickUpDate !== newPickUpDate ||
        quoteData.addressDetails.linearFootage !== formData.linearFootage ||
        quoteData.addressDetails.totalWeight !== formData.totalWeight ||
        quoteData?.addressDetails?.consigneeFullAddress !==
          formData.consigneeAddress.fullAddress ||
        quoteData?.addressDetails?.shipperFullAddress !==
          formData.shipperAddress.fullAddress ||
        currentSavedServices !== updatedServices ||
        !isSameArray ||
        formData?.primaryEquipmentTypeFullName?.toString() !==
          quoteData?.addressDetails?.primaryEquipmentTypeFullName?.toString() ||
        formData?.secondaryEquipmentTypeFullNames?.toString() !==
          quoteData?.addressDetails?.secondaryEquipmentTypeFullNames?.toString() ||
        quoteData.addressDetails.classification !== formData.classification) &&
      (containsWholeMatchForEquipmentType(
        formData?.primaryEquipmentTypeFullName?.toString()
      ) ||
        containsWholeMatchForEquipmentType(
          formData?.secondaryEquipmentTypeFullNames?.toString()
        )) &&
      formData.classification !== QUOTE_CLASSIFICATION.FTL &&
      quoteFormData?.dimensions.length > 0
    ) {
      addressData.isFromEditQuoteDetail = true;
      isChangedForRateRef.current = true;
    }

    if (quoteId) {
      updateQuote(quoteId, addressData)
        .then((result: any) => {
          if (result?.data) {
            setQuoteList((prev: any) =>
              // ...prev,
              prev?.map((i: any) =>
                i?.id === quoteId ? { ...i, ...result?.data } : i
              )
            );
          }

          if (addressData.isFromEditQuoteDetail) {
            if (setAddressDetails) {
              setAddressDetails((prevState: any) => ({
                ...prevState,
                ...(result?.data || {}),
              }));
            }
          }

          if (
            submitAction.isUpdateDimension &&
            quoteFormData?.addressDetail?.classification ===
              QUOTE_CLASSIFICATION.LTL
          ) {
            submitDimension();
          } else {
            submitService();
          }

          setIsLoading(false);

          if (setQuoteDetailData) {
            setQuoteDetailData([result?.data]);
          }
        })
        .catch((error: any) => {
          setIsUpdateLoading(false);

          const errMsg =
            error?.response?.status === 409
              ? error?.response?.data?.message
              : t('QuotingHub.QuotingDashboard.Dimensions_create_quote_error');
          WalToast.error(errMsg, '');
        });
    }
  };

  const updateQuoteDetail = () => {
    let isTotalWeightOver = false;
    let isItemLengthOver = false;

    if (
      quoteFormData?.addressDetail?.classification === QUOTE_CLASSIFICATION?.LTL
    ) {
      let dimensionsToCheck = quoteFormData.dimensions;
      let totalWeight = 0;

      setWeightMeasurement(dimensionsToCheck[0].weightMeasurement);
      dimensionsToCheck.forEach((dimension: any) => {
        totalWeight += dimension.totalWeight;
        const maxLengthOver =
          dimensionsToCheck[0].weightMeasurement === MEASUREMENT.WEIGHT1
            ? LBS.ITEM_LENGTH_OVER
            : KGS.ITEM_LENGTH_OVER;

        if (dimension.itemLength >= maxLengthOver) {
          isItemLengthOver = true;
        }
      });

      isTotalWeightOver =
        dimensionsToCheck[0].weightMeasurement === MEASUREMENT.WEIGHT1?.value
          ? totalWeight >= LBS.MAX_WEIGHT
          : totalWeight >= KGS.MAX_WEIGHT;
    }

    const isTailgateRequired =
      quoteFormData?.services?.isTailgate.length &&
      (isTotalWeightOver || isItemLengthOver) &&
      quoteFormData?.addressDetail?.classification ===
        QUOTE_CLASSIFICATION?.LTL;

    const isWeightMismatch =
      quoteFormData?.addressDetail?.classification ===
        QUOTE_CLASSIFICATION?.LTL &&
      quoteFormData.addressDetail.totalWeight &&
      totalDimensionsWeight &&
      totalDimensionsWeight != quoteFormData.addressDetail.totalWeight;

    const isLinearFootageMismatch =
      quoteFormData?.addressDetail?.classification ===
        QUOTE_CLASSIFICATION?.LTL &&
      quoteFormData.addressDetail.linearFootage &&
      totalDimensionsLinearFootage &&
      totalDimensionsLinearFootage != quoteFormData.addressDetail.linearFootage;

    if (isTailgateRequired) {
      setIsLoading(false);
      handleServiceActionType('tailgate');

      return;
    }

    if (isWeightMismatch) {
      handleServiceActionType('totalWeightMismatch');
      setIsUpdateLoading(false);

      return;
    }

    if (isDimensionsChanged) {
      const dimensionsTotalWeight = quoteFormData?.dimensions.reduce(
        (sum: any, item: any) => sum + (Number(item.totalWeight) || 0),
        0
      );

      if (
        Array.isArray(quoteFormData?.dimensions) &&
        quoteFormData?.dimensions?.some((item: any) => item.totalWeight > 0) &&
        quoteFormData.addressDetail.totalWeight !== dimensionsTotalWeight
      ) {
        handleServiceActionType('weightAndLinearFootageConfirm');
        setIsUpdateLoading(false);
      } else {
        setIsDimensionsChanged(false);
        submitAddressDetail();
      }

      return;
    }

    if (isLinearFootageMismatch) {
      handleServiceActionType('linearFootageMismatch');
      setIsUpdateLoading(false);

      return;
    }

    submitAddressDetail();
  };

  useEffect(() => {
    if (quoteFormData?.dimensions?.length > 0) {
      const totalDimensionsWeightData = quoteFormData?.dimensions.reduce(
        (sum: any, item: any) => +sum + (+item.totalWeight || 0),
        0
      );

      setTotalDimensionsWeight(totalDimensionsWeightData || undefined);
    }
  }, [quoteFormData]);

  useEffect(() => {
    if (quoteFormData?.dimensions?.length > 0) {
      const totalDimensionsLinearFootageData =
        formatLinearFootage(
          calculateLinearFootage(
            quoteFormData?.dimensions,
            quoteFormData?.addressDetail?.primaryEquipmentType
          )
        ) || undefined;

      setTotalDimensionsLinearFootage(
        totalDimensionsLinearFootageData || undefined
      );
    }
  }, [quoteFormData]);

  const handleModalClose = useCallback(
    (statuss: boolean) => () => {
      setAction(initAction);

      if (statuss) {
        submitAddressDetail();
      } else {
        setIsUpdateLoading(false);
      }
    },
    [action]
  );

  const handleWeightModalClose = useCallback(
    (isStatus: boolean, changeActiveTab = true) =>
      () => {
        setAction(initAction);

        if (isStatus) {
          const totalDimensionsWeightData = quoteFormData.dimensions?.reduce(
            (sum: number, item: any) => sum + (+item.totalWeight || 0),
            0
          );
          setIsUpdateLoading(true);

          setTotalDimensionsWeight(totalDimensionsWeightData);
          setIsChangeTotalWeight(true);
        } else {
          setIsUpdateLoading(false);

          if (changeActiveTab) {
            setActiveTab('dimensions');
          }
        }
      },
    [action]
  );

  const handleLinearFootageModalClose = useCallback(
    (isStatus: boolean, changeActiveTab = true) =>
      () => {
        setAction(initAction);

        if (isStatus) {
          const totalDimensionsLinearFootageData =
            formatLinearFootage(
              calculateLinearFootage(
                quoteFormData?.dimensions,
                quoteFormData?.addressDetail?.primaryEquipmentType
              )
            ) || undefined;
          setIsUpdateLoading(true);

          setTotalDimensionsLinearFootage(totalDimensionsLinearFootageData);
          setIsChangeLinearFootage(true);
        } else {
          setIsUpdateLoading(false);

          if (changeActiveTab) {
            setActiveTab('dimensions');
          }
        }
      },
    [action]
  );

  const handleWeightAndLinearFootageConfirmModalClose = useCallback(
    (isStatus: boolean) => () => {
      setAction(initAction);

      if (isStatus) {
        setIsDimensionsChanged(false);
        setIsUpdateLoading(true);
        submitAddressDetail();
      } else {
        setIsUpdateLoading(false);
      }
    },
    [action]
  );

  const isEditQuoteFormDataChanged = (isFromDimensionTab?: boolean) => {
    if (isEditQuoteDisabled) {
      if (!isFromDimensionTab) {
        setIsAddressOrQuoteDetailChanged(true);
      }
      setIsEditQuoteDisabled(false);
    }
  };

  useEffect(() => {
    if (isChangeTotalWeight) {
      submitAddressDetail();
      setIsChangeTotalWeight(false);
    }
  }, [isChangeTotalWeight]);

  useEffect(() => {
    if (isChangeLinearFootage) {
      submitAddressDetail();
      setIsChangeLinearFootage(false);
    }
  }, [isChangeLinearFootage]);

  // AUTO UPDATE WHEN DIMENSIONS ARE UPDATED, TOTAL WEIGHT IS UPDATED IN THE ADDRESS DETAILS
  // useEffect(() => {
  //   if (totalWeightValue !== null) {
  //     setQuoteFormData((prevData: any) => ({
  //       ...prevData,
  //       addressDetail: {
  //         ...prevData.addressDetail,
  //         totalWeight: totalWeightValue,
  //       },
  //     }));

  //     setQuoteData((prevQuoteData: any) => ({
  //       ...prevQuoteData,
  //       addressDetails: {
  //         ...prevQuoteData.addressDetails,
  //         totalWeight: totalWeightValue,
  //       },
  //     }));
  //   }
  // }, [totalWeightValue]);

  useEffect(() => {
    if (linearFootageValue !== null) {
      setQuoteFormData((prevData: any) => ({
        ...prevData,
        addressDetail: {
          ...prevData.addressDetail,
          linearFootage: linearFootageValue,
        },
      }));

      setQuoteData((prevQuoteData: any) => ({
        ...prevQuoteData,
        addressDetails: {
          ...prevQuoteData.addressDetails,
          linearFootage: linearFootageValue,
        },
      }));
    }
  }, [linearFootageValue]);

  return (
    <>
      {activeTab === 'address' ? (
        <AddressTab
          key={quoteData?.addressDetails?.id}
          quoteFormData={quoteFormData}
          setSubmitAction={setSubmitAction}
          setQuoteFormData={setQuoteFormData}
          isUpdateLoading={isUpdateLoading}
          setIsUpdateLoading={setIsUpdateLoading}
          updateQuoteDetail={updateQuoteDetail}
          isQuoteLoading={isLoading || isServiceLoading}
          tabArray={tabArray}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          quoteData={quoteData}
          quoteId={quoteId}
          serviceTypes={serviceTypes}
          handleClose={() => {
            setIsEditQuoteDisabled(true);
            handleEditQuoteModalClose();
          }}
          status={googleMapStatus}
          validFormDetail={validFormData?.address}
          isViewQuote={isViewQuote}
          setIsDisplayDimensionsDetail={setIsDisplayDimensionsDetail}
          isServiceLoading={isServiceLoading}
          isEditQuoteDisabled={isEditQuoteDisabled}
          setIsEditQuoteDisabled={setIsEditQuoteDisabled}
          isEditQuoteFormDataChanged={isEditQuoteFormDataChanged}
          isStatusWonOrLost={isStatusWonOrLost}
        />
      ) : (
        ''
      )}

      {activeTab === 'dimensions' ? (
        <DimensionTab
          key={quoteData?.addressDetails?.id}
          quoteFormData={quoteFormData}
          setSubmitAction={setSubmitAction}
          isQuoteLoading={isLoading}
          setQuoteFormData={setQuoteFormData}
          updateQuoteDetail={updateQuoteDetail}
          quoteId={quoteId}
          isUpdateLoading={isUpdateLoading}
          setIsUpdateLoading={setIsUpdateLoading}
          tabArray={tabArray}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          handlingUnitOptions={handlingUnitOptions}
          quoteData={quoteData}
          setLengthMeasurement={setLengthMeasurement}
          lengthMeasurement={lengthMeasurement}
          handleClose={() => {
            setIsEditQuoteDisabled(true);
            handleEditQuoteModalClose();
          }}
          setValidateMeasurement={setValidateMeasurement}
          validateMeasurement={validateMeasurement}
          validFormDetail={validFormData?.dimensions}
          isViewQuote={isViewQuote}
          setIsDisplayDimensionsDetail={setIsDisplayDimensionsDetail}
          isTotalWeightManuallyChanged={isTotalWeightManuallyChanged}
          isLinearFootageManuallyChanged={isLinearFootageManuallyChanged}
          setTotalDimensionsWeight={setTotalDimensionsWeight}
          setTotalDimensionsLinearFootage={setTotalDimensionsLinearFootage}
          isHandlingUnitLoading={isHandlingUnitLoading}
          openItems={openItems}
          setOpenItems={setOpenItems}
          setTotalWeightValue={setTotalWeightValue}
          weightMeasurement={weightMeasurement}
          setWeightMeasurement={setWeightMeasurement}
          setLinearFootageValue={setLinearFootageValue}
          setIsDimensionsChanged={setIsDimensionsChanged}
          isEditQuoteDisabled={isEditQuoteDisabled}
          setIsEditQuoteDisabled={setIsEditQuoteDisabled}
          isEditQuoteFormDataChanged={isEditQuoteFormDataChanged}
          isStatusWonOrLost={isStatusWonOrLost}
          initialFormDataRef={initialFormDataRef}
          isAddressOrQuoteDetailChanged={isAddressOrQuoteDetailChanged}
        />
      ) : (
        ''
      )}

      {activeTab === 'quote_detail' ? (
        <QuoteDetails
          key={quoteData?.addressDetails?.id}
          tabArray={tabArray}
          setSubmitAction={setSubmitAction}
          updateQuoteDetail={updateQuoteDetail}
          setQuoteFormData={setQuoteFormData}
          quoteFormData={quoteFormData}
          quoteId={quoteId}
          isQuoteLoading={isLoading}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          quoteData={quoteData}
          isUpdateLoading={isUpdateLoading}
          setIsUpdateLoading={setIsUpdateLoading}
          serviceTypes={serviceTypes}
          handleClose={() => {
            setIsEditQuoteDisabled(true);
            handleEditQuoteModalClose();
          }}
          equipmentTypeOptions={vehicleTypeOptions}
          isEquipmentTypeLoading={isVehicleTypeLoading}
          validFormDetail={validFormData?.quoteDetails}
          isViewQuote={isViewQuote}
          setIsDisplayDimensionsDetail={setIsDisplayDimensionsDetail}
          isServiceLoading={isServiceLoading}
          setIsLinearFootageManuallyChanged={setIsLinearFootageManuallyChanged}
          setIsTotalWeightManuallyChanged={setIsTotalWeightManuallyChanged}
          totalWeightValue={totalWeightValue}
          weightMeasurement={weightMeasurement}
          setWeightMeasurement={setWeightMeasurement}
          linearFootageValue={linearFootageValue}
          setLinearFootageValue={setLinearFootageValue}
          isEditQuoteDisabled={isEditQuoteDisabled}
          setIsEditQuoteDisabled={setIsEditQuoteDisabled}
          isEditQuoteFormDataChanged={isEditQuoteFormDataChanged}
          isStatusWonOrLost={isStatusWonOrLost}
        />
      ) : (
        ''
      )}

      {action.tailgate && (
        <ConfirmModal
          title={t('QuotingHub.Common.Tailgate_Over_Dimensions')}
          description={t('QuotingHub.QuotingDashboard.tailgate_warning', {
            length: FOOT,
            weight:
              weightMeasurement === MEASUREMENT.WEIGHT1.value
                ? `${LBS.MAX_WEIGHT}lbs`
                : `${KGS.MAX_WEIGHT}kgs`,
          })}
          button1={t('Common.confirm_yes')}
          button2={t('Common.Modify_Selection')}
          handleClose={handleModalClose}
        />
      )}
      {action.unusual && (
        <ConfirmModal
          title={t('QuotingHub.QuotingDashboard.Unusual_selection')}
          description={t('QuotingHub.QuotingDashboard.Unusual_selection_desc')}
          button1={t('Common.confirm_yes')}
          button2={t('Common.Modify_Selection')}
          handleClose={handleModalClose}
        />
      )}

      {action.totalWeightMismatch &&
        isValidDimension(quoteFormData?.dimensions, validateMeasurement)
          ?.valid && (
          <CommonModal
            title={<p>&nbsp;</p>}
            modalHeaderClass="border-b-0"
            modalFooterClass="border-t-0"
            handleClose={handleWeightModalClose(false, false)}
            size={'max-w-[420px]'}
            primaryBtnText={`Keep as ${totalDimensionsWeight} ${
              weightMeasurement === MEASUREMENT.WEIGHT1.value ? 'lbs' : 'kgs'
            }`}
            secondaryBtnText={t(
              'QuotingHub.QuotingDashboard.Review_Dimensions'
            )}
            secondaryBtnOnClick={handleWeightModalClose(false)}
            primaryBtnOnClick={handleWeightModalClose(true)}
          >
            <div className="px-5 pt-0.5 pb-[18px] space-y-1">
              <h6 className="text-textSecondary text-lg font-semibold">
                {t('QuotingHub.QuotingDashboard.Total_Weight_Mismatch')}
              </h6>
              <p className="text-grayLight600 text-sm font-normal">
                {t('QuotingHub.QuotingDashboard.Weight_mismatch')}
              </p>
              <p className="text-grayLight600 text-sm font-normal">
                {t('QuotingHub.QuotingDashboard.Review_Dimensions_Keep')}{' '}
                <span className="font-semibold text-primary">
                  {totalDimensionsWeight
                    ? `${totalDimensionsWeight} ${
                        weightMeasurement === MEASUREMENT.WEIGHT1.value
                          ? 'lbs'
                          : 'kgs'
                      }`
                    : ''}
                </span>
                ?
              </p>
            </div>
          </CommonModal>
        )}

      {action.linearFootageMismatch &&
        isValidDimension(quoteFormData?.dimensions, validateMeasurement)
          ?.valid && (
          <>
            <CommonModal
              title={<p>&nbsp;</p>}
              modalHeaderClass="border-b-0"
              modalFooterClass="border-t-0"
              handleClose={handleLinearFootageModalClose(false, false)}
              size={'max-w-[420px]'}
              primaryBtnText={`${t(
                'Orders.Keep_as'
              )} ${totalDimensionsLinearFootage} ft`}
              secondaryBtnText={t(
                'QuotingHub.QuotingDashboard.Review_Dimensions'
              )}
              secondaryBtnOnClick={handleLinearFootageModalClose(false)}
              primaryBtnOnClick={handleLinearFootageModalClose(true)}
            >
              <div className="px-5 pt-0.5 pb-[18px] space-y-1">
                <h6 className="text-textSecondary text-lg font-semibold">
                  {t('QuotingHub.QuotingDashboard.Linear_Footage_Mismatch')}
                </h6>
                <p className="text-grayLight600 text-sm font-normal">
                  {t(
                    'QuotingHub.QuotingDashboard.Linear_Footage_Mismatch_desc'
                  )}
                </p>
                <p className="text-grayLight600 text-sm font-normal">
                  {t('QuotingHub.QuotingDashboard.Review_Dimensions_Keep')}{' '}
                  <span className="font-semibold text-primary">
                    {totalDimensionsLinearFootage
                      ? `${totalDimensionsLinearFootage} ft`
                      : ''}
                  </span>
                  ?
                </p>
              </div>
            </CommonModal>
          </>
        )}

      {action.weightAndLinearFootageConfirm &&
        isValidDimension(quoteFormData?.dimensions, validateMeasurement)
          ?.valid && (
          <>
            <CommonModal
              title={<p>&nbsp;</p>}
              modalHeaderClass="border-b-0"
              modalFooterClass="border-t-0"
              handleClose={handleWeightAndLinearFootageConfirmModalClose(false)}
              size={'max-w-[420px]'}
              primaryBtnText={t('Common.Confirm')}
              secondaryBtnText={t('Common.Close')}
              secondaryBtnOnClick={handleWeightAndLinearFootageConfirmModalClose(
                false
              )}
              primaryBtnOnClick={handleWeightAndLinearFootageConfirmModalClose(
                true
              )}
            >
              <div className="px-5 pt-0.5 pb-[18px] space-y-1">
                <h6 className="text-textSecondary text-lg font-semibold">
                  {t('QuotingHub.QuotingDashboard.Review_Confirm_Changes')}
                </h6>
                <p className="text-grayLight600 text-sm font-normal">
                  {t(
                    'QuotingHub.QuotingDashboard.Review_and_confirm_the_updated_quote_details'
                  )}
                </p>
                <p className="text-grayLight600 text-sm font-normal">
                  {t('Common.Total_Weight')}:{' '}
                  <span className="font-semibold text-primary">
                    {quoteFormData?.addressDetail?.totalWeight
                      ? `${quoteFormData?.addressDetail?.totalWeight} ${
                          weightMeasurement === MEASUREMENT.WEIGHT1.value
                            ? 'lbs'
                            : 'kgs'
                        }`
                      : ''}
                  </span>{' '}
                  | {t('Common.Linear_Footage')}:{' '}
                  <span className="font-semibold text-primary">
                    {quoteFormData?.addressDetail?.linearFootage
                      ? `${formatLinearFootage(
                          quoteFormData?.addressDetail?.linearFootage
                        )} Ft.`
                      : ''}
                  </span>
                </p>
              </div>
            </CommonModal>
          </>
        )}
    </>
  );
};
export default EditQuoteDetail;
