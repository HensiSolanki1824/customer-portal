import {
  MarkerPin01,
  CheckCircleBroken,
  Container,
  NavigationPointer01,
} from '@untitled-ui/icons-react/build/cjs';
import moment from 'moment';
import React, { useCallback, useEffect, useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import AddressDetailsModal from 'src/app/AddressBook/Modals/AddressDetailsModal';
import CommonModal from 'src/components/CommonModal';
import TabButton from 'src/components/TabButton';
import { MEASUREMENT, KGS, LBS } from 'src/constants/common';
import { RootState } from 'src/redux/store';

import { initAction } from '../../AddressDetails/Address.const';
import { IMapAddress } from '../../AddressDetails/Address.interface';
import VisualizeUnit from '../../VisualizeUnit';

import BookOrderStep1 from './BookOrderStep1';
import BookOrderStep2 from './BookOrderStep2';
import BookOrderStep3 from './BookOrderStep3';
import BookOrderStep4 from './BookOrderStep4';
import {
  BookOrderFormData,
  ValidationState,
  initBookOrderFormData,
  initValidationState,
} from './types';

interface IProps {
  handleClose: any;
  modalData?: any;
  isServiceLoading?: boolean;
  setIsShowAdditionalServiceInfoModal: (isShow: boolean) => void;
  setSearchShipper: (search: string) => void;
  setIsShowSuccessBookOrderModal: (isShow: boolean) => void;
}

const BookOrderModal = ({
  handleClose,
  modalData,
  isServiceLoading,
  setIsShowAdditionalServiceInfoModal,
  setSearchShipper,
  setIsShowSuccessBookOrderModal,
}: IProps) => {
  const { t } = useTranslation();

  const STEPS = [
    {
      name: t('BookOrder.Shipper_Details'),
      step: 1,
      value: 'step1',
      icon: <MarkerPin01 className="vertical-tab-icon-sm" />,
    },
    {
      name: t('BookOrder.Consignee_Details'),
      step: 2,
      value: 'step2',
      icon: <NavigationPointer01 className="vertical-tab-icon-sm" />,
    },
    {
      name: t('BookOrder.Order_Details'),
      step: 3,
      value: 'step3',
      icon: <Container className="vertical-tab-icon-sm" />,
    },
    {
      name: t('BookOrder.Review_Finalize'),
      step: 4,
      value: 'step4',
      icon: <CheckCircleBroken className="vertical-tab-icon-sm" />,
    },
  ];

  const {
    serviceTypes,
    shippers,
    consignees,
    shipperOptions,
    quotingDetails,
    consigneeOptions,
    isShipperLoading,
    vehicleTypeOptions,
    isVehicleTypeLoading,
    isHandlingUnitLoading,
    googleMapStatus,
  } = modalData;

  const { appearance } = useSelector((state: RootState) => state.basic);
  const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  // Main form data state
  const [formData, setFormData] = useState<BookOrderFormData>(
    initBookOrderFormData
  );
  const [addressData, setAddressData] = useState<IMapAddress>();
  const [action, setAction] = useState(initAction);

  const [validationState, setValidationState] =
    useState<ValidationState>(initValidationState);
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedServices, setSelectedServices] = useState<number[]>(
    quotingDetails?.services?.services ?? []
  );

  // Additional states for UI management
  const [isShipperBtnDisable, setIsShipperBtnDisable] = useState(false);
  const [isFormSubmitting, setIsFormSubmitting] = useState(false);
  const [step1Valid, setStep1Valid] = useState(false);
  const [step2Valid, setStep2Valid] = useState(false);
  const [step3Valid, setStep3Valid] = useState(false);
  const step1FormRef = useRef<{
    triggerValidation: () => Promise<boolean>;
    getFormData: () => any;
    resetForm: (data?: any) => void;
  }>(null);
  const step2FormRef = useRef<{
    triggerValidation: () => Promise<boolean>;
    getFormData: () => any;
    resetForm: (data?: any) => void;
  }>(null);
  const step3FormRef = useRef<{
    triggerValidation: () => Promise<boolean>;
    getFormData: () => any;
    resetForm: (data?: any) => void;
  }>(null);

  // Contact-related states
  const [contactOptions, setContactOptions] = useState<any[]>([]);
  const [isContactLoading, setIsContactLoading] = useState(false);
  const [searchContact, setSearchContact] = useState('');

  // VisualizeUnit modal states
  const [isShowVisualUnit, setIsShowVisualUnit] = useState(false);
  const [currentItem, setCurrentItem] = useState<any>({
    index: null,
    data: null,
  });

  // Initialize measurement validation for VisualizeUnit
  const initValidateMeasurement = {
    weight:
      formData.weightMeasurement === MEASUREMENT.WEIGHT2.value
        ? KGS.WEIGHT
        : LBS.WEIGHT,
    length:
      formData.weightMeasurement === MEASUREMENT.WEIGHT2.value
        ? KGS.LENGTH
        : LBS.LENGTH,
    width:
      formData.weightMeasurement === MEASUREMENT.WEIGHT2.value
        ? KGS.WIDTH
        : LBS.WIDTH,
    height:
      formData.weightMeasurement === MEASUREMENT.WEIGHT2.value
        ? KGS.HEIGHT
        : LBS.HEIGHT,
    maxTotalWeight: 100000,
  };

  const [validateMeasurement, setValidateMeasurement] = useState(
    initValidateMeasurement
  );

  // Validation Functions - Updated to work with React Hook Form validation
  const validateStep1 = async (): Promise<boolean> => {
    // Trigger validation in the BookOrderStep1 component
    if (step1FormRef.current) {
      const isValid = await step1FormRef.current.triggerValidation();

      return isValid;
    }

    return step1Valid;
  };

  const validateStep2 = async (): Promise<boolean> => {
    console.log(
      'validateStep2',
      setContactOptions,
      setIsContactLoading,
      contactOptions,
      searchContact
    );

    if (step2FormRef.current) {
      const isValid = await step2FormRef.current.triggerValidation();

      return isValid;
    }

    return step2Valid;
  };

  const validateStep3 = async (): Promise<boolean> => {
    // Trigger validation in the BookOrderStep3 component
    if (step3FormRef.current) {
      const isValid = await step3FormRef.current.triggerValidation();

      return isValid;
    }

    return step3Valid;
  };

  const validateStep4 = (): boolean => {
    let isValid = true;
    const errors: Partial<ValidationState> = {
      acceptTerms: formData.acceptTerms,
    };

    if (!errors.acceptTerms) {
      isValid = false;
    }

    setValidationState((prev) => ({ ...prev, ...errors }));

    return isValid;
  };

  const validateCurrentStep = async (): Promise<boolean> => {
    switch (currentStep) {
      case 1:
        return validateStep1();
      case 2:
        return validateStep2();
      case 3:
        return validateStep3();
      case 4:
        return validateStep4();
      default:
        return false;
    }
  };

  // Form Data Handlers - Memoized to prevent infinite re-renders
  const handleFormDataChange = useCallback(
    (newData: Partial<BookOrderFormData>) => {
      setFormData((prev: BookOrderFormData) => ({
        ...prev,
        ...newData,
      }));
    },
    []
  );

  const handleValidationChange = useCallback(
    (newValidation: Partial<ValidationState>) => {
      setValidationState((prev: ValidationState) => ({
        ...prev,
        ...newValidation,
      }));
    },
    []
  );

  // Initialize form data from existing quote details
  const initializeFromQuotingDetails = () => {
    if (quotingDetails) {
      // const shipper = shippers?.find(
      //   (s: any) => s.id === quotingDetails?.shipperId
      // );
      const consignee = consignees?.find(
        (s: any) => s.id === quotingDetails?.consigneeId
      );

      const updatedFormData: BookOrderFormData = {
        // Basic Info - directly from quotingDetails
        id: quotingDetails.id || 0,
        code: quotingDetails.code || '',
        customerMasterId: quotingDetails.customerMasterId || 0,

        // Step 1: Shipper Details (Nested Structure)
        shipperDetails: {
          id: quotingDetails.shipperId || null,
          companyName: quotingDetails.shipperCompanyName || '',
          address: {
            fullAddress: quotingDetails.shipperFullAddress || '',
            address1: quotingDetails.shipperAddress1 || '',
            streetNumber: quotingDetails.shipperStreetNumber || null,
            city: quotingDetails.shipperCity || '',
            state: quotingDetails.shipperState || '',
            stateCode: quotingDetails.shipperStateCode || '',
            country: quotingDetails.shipperCountry || '',
            countryCode: quotingDetails.shipperCountryCode || '',
            postal: quotingDetails.shipperPostal || '',
            latitude: quotingDetails.shipperLatitude || '',
            longitude: quotingDetails.shipperLongitude || '',
          },
          contact: {
            id: quotingDetails.contactId,
            name: quotingDetails.shipperName || '',
            phoneNumber: quotingDetails.shipperPhoneNumber || '',
            email: quotingDetails.shipperEmail || '',
          },
          pickup: {
            date: quotingDetails.pickupDate || new Date().toISOString(),
            time: moment(quotingDetails.pickupDate).format('HH:mm'),
            startTime: moment(quotingDetails.pickupDate).format('HH:mm') || '',
            endTime: moment(quotingDetails.pickupDate).format('HH:mm') || '',
            isWindow: false,
          },
          services: quotingDetails.selectedServices
            ? quotingDetails.selectedServices.map(
                (service: any) => service.serviceId
              )
            : [],
        },

        // Step 2: Consignee Details (Nested Structure)
        consigneeDetails: {
          id: quotingDetails.consigneeId || null,
          companyName: quotingDetails.consigneeCompanyName || '',
          address: {
            fullAddress: quotingDetails.consigneeFullAddress || '',
            address1: quotingDetails.consigneeAddress1 || '',
            streetNumber: quotingDetails.consigneeStreetNumber || null,
            city: quotingDetails.consigneeCity || '',
            state: quotingDetails.consigneeState || '',
            stateCode: quotingDetails.consigneeStateCode || '',
            country: quotingDetails.consigneeCountry || '',
            countryCode: quotingDetails.consigneeCountryCode || '',
            postal: quotingDetails.consigneePostal || '',
            latitude: quotingDetails.consigneeLatitude || '',
            longitude: quotingDetails.consigneeLongitude || '',
          },
          contact: {
            id: undefined,
            name: quotingDetails?.consigneeName || consignee?.contactName || '',
            phoneNumber:
              quotingDetails.consigneePhoneNumber ||
              consignee?.contactNumber ||
              '',
            email: quotingDetails.consigneeEmail || '',
          },
          delivery: {
            date: quotingDetails?.deliveryDate || new Date().toISOString(),
            time: moment(quotingDetails?.deliveryDate).format('HH:mm'),
            startTime:
              moment(quotingDetails?.deliveryDate).format('HH:mm') || '',
            endTime: moment(quotingDetails?.deliveryDate).format('HH:mm') || '',
            isWindow: false,
          },
        },

        // Legacy fields for backward compatibility - DEPRECATED
        consigneeId: quotingDetails.consigneeId || null,
        consigneeCompanyName: quotingDetails.consigneeCompanyName || '',
        consigneeFullAddress: quotingDetails.consigneeFullAddress || '',
        consigneeAddress1: quotingDetails.consigneeAddress1 || '',
        consigneeStreetNumber: quotingDetails.consigneeStreetNumber || null,
        consigneeCity: quotingDetails.consigneeCity || '',
        consigneeState: quotingDetails.consigneeState || '',
        consigneeStateCode: quotingDetails.consigneeStateCode || '',
        consigneeCountry: quotingDetails.consigneeCountry || '',
        consigneeCountryCode: quotingDetails.consigneeCountryCode || '',
        consigneePostal: quotingDetails.consigneePostal || '',
        consigneeLatitude: quotingDetails.consigneeLatitude || '',
        consigneeLongitude: quotingDetails.consigneeLongitude || '',
        consigneeName:
          quotingDetails?.consigneeName || consignee?.contactName || '',
        consigneePhoneNumber:
          quotingDetails.consigneePhoneNumber ||
          consignee?.contactNumber ||
          null,
        consigneeEmail: quotingDetails.consigneeEmail || null,
        deliveryDate: quotingDetails?.deliveryDate || new Date().toISOString(),
        deliveryTime: moment(quotingDetails?.deliveryDate).format('HH:mm'),
        deliveryStartTime:
          moment(quotingDetails?.deliveryDate).format('HH:mm') || '',
        deliveryEndTime:
          moment(quotingDetails?.deliveryDate).format('HH:mm') || '',
        deliveryIsWindow: false,
        // Step 3: Order Details (Nested Structure)
        orderDetails: {
          classification:
            (quotingDetails.classification as 'ltl' | 'ftl') || 'ltl',
          urgency: (quotingDetails.urgency as 'live' | 'qfr') || 'live',
          equipment: {
            primary: {
              type: quotingDetails.primaryEquipmentType || '',
              fullName: quotingDetails.primaryEquipmentTypeFullName || '',
            },
            secondary: {
              types: quotingDetails.secondaryEquipmentTypes || '',
              fullNames: quotingDetails.secondaryEquipmentTypeFullNames || '',
            },
          },
          specifications: {
            linearFootage: quotingDetails.linearFootage?.toString() || '',
            totalWeight: quotingDetails.totalWeight?.toString() || '',
            weightMeasurement: MEASUREMENT.WEIGHT1.value || 'KGS',
            lengthMeasurement: MEASUREMENT.LENGTH1.value || 'FOOT',
          },
          insurance: {
            commercialValue: quotingDetails.insuranceCommercialValue || '',
            currencyType:
              (quotingDetails.insuranceCurrencyType as 'CAD' | 'USD') || 'CAD',
            commodity: quotingDetails.insuranceCommodity || '',
          },
          services: quotingDetails.selectedServices
            ? quotingDetails.selectedServices.map(
                (service: any) => service.serviceId
              )
            : [],
          dimensions: quotingDetails?.dimensions || [
            {
              id: null,
              handlingUnit: '1',
              handlingUnitNo: 1,
              weight: 0,
              itemLength: 0,
              width: 0,
              height: 0,
              totalWeight: 0,
              freightClass: 0,
              isCommodity: false,
              isStack: true,
              weightMeasurement: MEASUREMENT.WEIGHT1.value, // 'lbs'
              commodityId: null,
              commodityName: null,
              sub: null,
              description: null,
            },
          ],
        },

        // Step 4: Review & Finalize (Nested Structure)
        reviewDetails: {
          acceptTerms: false,
          additionalNotes: '',
        },

        // Legacy fields for backward compatibility - DEPRECATED
        classification:
          (quotingDetails.classification as 'ltl' | 'ftl') || 'ltl',
        urgency: (quotingDetails.urgency as 'live' | 'qfr') || 'live',
        primaryEquipmentType: quotingDetails.primaryEquipmentType || '',
        primaryEquipmentTypeFullName:
          quotingDetails.primaryEquipmentTypeFullName || '',
        secondaryEquipmentTypes: quotingDetails.secondaryEquipmentTypes || '',
        secondaryEquipmentTypeFullNames:
          quotingDetails.secondaryEquipmentTypeFullNames || '',
        linearFootage: quotingDetails.linearFootage?.toString() || '',
        totalWeight: quotingDetails.totalWeight?.toString() || '',
        insuranceCommercialValue: quotingDetails.insuranceCommercialValue || '',
        insuranceCurrencyType:
          (quotingDetails.insuranceCurrencyType as 'CAD' | 'USD') || 'CAD',
        insuranceCommodity: quotingDetails.insuranceCommodity || '',
        selectedServices: quotingDetails.selectedServices
          ? quotingDetails.selectedServices.map(
              (service: any) => service.serviceId
            )
          : [],
        dimensions: quotingDetails?.dimensions || [
          {
            id: null,
            handlingUnit: '1',
            handlingUnitNo: 1,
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
        weightMeasurement: MEASUREMENT.WEIGHT1.value, // 'lbs'
        lengthMeasurement: MEASUREMENT.LENGTH1.value, // 'in'
        acceptTerms: false,
        additionalNotes: '',
      };

      // Set selected services from quotingDetails
      if (
        quotingDetails.selectedServices &&
        quotingDetails.selectedServices.length > 0
      ) {
        const serviceIds = quotingDetails.selectedServices.map(
          (service: any) => service.serviceId
        );
        setSelectedServices(serviceIds);
      }

      setFormData(updatedFormData);
    }
  };

  useEffect(() => {
    initializeFromQuotingDetails();
  }, [quotingDetails?.id]); // Only depend on quote ID to avoid infinite loops

  // Update measurement validation when weight measurement changes
  useEffect(() => {
    const newValidateMeasurement = {
      weight:
        formData.weightMeasurement === MEASUREMENT.WEIGHT2.value
          ? KGS.WEIGHT
          : LBS.WEIGHT,
      length:
        formData.weightMeasurement === MEASUREMENT.WEIGHT2.value
          ? KGS.LENGTH
          : LBS.LENGTH,
      width:
        formData.weightMeasurement === MEASUREMENT.WEIGHT2.value
          ? KGS.WIDTH
          : LBS.WIDTH,
      height:
        formData.weightMeasurement === MEASUREMENT.WEIGHT2.value
          ? KGS.HEIGHT
          : LBS.HEIGHT,
      maxTotalWeight: 100000,
    };
    setValidateMeasurement(newValidateMeasurement);
  }, [formData.weightMeasurement]);

  // Service Management
  const handleServiceUpdate = (
    serviceType: 'PICKUP' | 'DELIVERY',
    newServices: number[],
    currentServices: number[]
  ) => {
    const serviceTypeIds =
      serviceTypes?.[serviceType]?.map((s: any) => s.id) || [];

    const filteredServices = currentServices.filter(
      (serviceId) => !serviceTypeIds.includes(serviceId)
    );

    if (newServices && newServices.length > 0) {
      return [...filteredServices, ...newServices];
    }

    return filteredServices;
  };

  const handleServiceChange = useCallback((services: number[]) => {
    setSelectedServices(services);
  }, []);

  // Date/Time Handlers
  const checkPickupDate = (value: any) => {
    const pickupDate = moment(value);
    const today = moment().startOf('day');
    const onePM = moment().set({
      hour: 13,
      minute: 0,
      second: 0,
      millisecond: 0,
    });

    const isSameDay = pickupDate.isSame(today, 'day');
    const isAfterOnePM = pickupDate.isAfter(onePM);

    if (isSameDay && isAfterOnePM) {
      console.warn('Pickup time is after 1 PM today');

      return false;
    }

    return true;
  };

  const handleDateChange = (event: any) => {
    const { name, value } = event;
    const formattedDate = moment(value)
      .tz(appearance?.timezone ?? browserTimezone)
      .format('YYYY-MM-DD HH:mm:ss');

    if (name === 'pickupDate') {
      handleFormDataChange({
        pickupDate: formattedDate, // Legacy compatibility
        shipperDetails: {
          ...formData.shipperDetails,
          pickup: {
            ...formData.shipperDetails.pickup,
            date: formattedDate,
          },
        },
      });
    } else if (name === 'deliveryDate') {
      handleFormDataChange({
        deliveryDate: formattedDate, // Legacy compatibility
        consigneeDetails: {
          ...formData.consigneeDetails,
          delivery: {
            ...formData.consigneeDetails.delivery,
            date: formattedDate,
          },
        },
      });
    }

    checkPickupDate(value);
  };

  // Select Handlers - Shipper Selection
  const handleShipperSelect = (event: any) => {
    if (event && event.value) {
      const shipper = shippers?.find((s: any) => s.id === event.value);

      if (shipper) {
        const updatedFormData: Partial<BookOrderFormData> = {
          // Legacy compatibility - DEPRECATED
          shipperId: shipper.id || null,
          shipperCompanyName: shipper.companyName || '',
          shipperFullAddress: shipper.fullAddress || '',
          shipperAddress1: shipper.address1 || '',
          shipperStreetNumber: shipper.streetNumber || null,
          shipperCity: shipper.city || '',
          shipperState: shipper.state || '',
          shipperStateCode: shipper.stateCode || '',
          shipperCountry: shipper.country || '',
          shipperCountryCode: shipper.countryCode || '',
          shipperPostal: shipper.postal || '',
          shipperLatitude: shipper.latitude || '',
          shipperLongitude: shipper.longitude || '',
          // Nested structure
          shipperDetails: {
            ...formData.shipperDetails,
            id: shipper.id || null,
            companyName: shipper.companyName || '',
            address: {
              ...formData.shipperDetails.address,
              fullAddress: shipper.fullAddress || '',
              address1: shipper.address1 || '',
              streetNumber: shipper.streetNumber || null,
              city: shipper.city || '',
              state: shipper.state || '',
              stateCode: shipper.stateCode || '',
              country: shipper.country || '',
              countryCode: shipper.countryCode || '',
              postal: shipper.postal || '',
              latitude: shipper.latitude || '',
              longitude: shipper.longitude || '',
            },
          },
        };

        const shipperServices =
          shipper?.pickupAdditionalService?.map((id: any) => Number(id)) || [];

        handleFormDataChange(updatedFormData);
        setSelectedServices((currentServices) =>
          handleServiceUpdate('PICKUP', shipperServices, currentServices)
        );
        setIsShipperBtnDisable(false);
      }
    } else {
      // Clear shipper
      const clearedShipperData: Partial<BookOrderFormData> = {
        shipperId: null,
        shipperCompanyName: '',
        shipperFullAddress: '',
        shipperAddress1: '',
        shipperStreetNumber: null,
        shipperCity: '',
        shipperState: '',
        shipperStateCode: '',
        shipperCountry: '',
        shipperCountryCode: '',
        shipperPostal: '',
        shipperLatitude: '',
        shipperLongitude: '',
        shipperName: '',
        shipperPhoneNumber: null,
        shipperEmail: null,
      };

      handleFormDataChange(clearedShipperData);
      setSelectedServices((currentServices) =>
        handleServiceUpdate('PICKUP', [], currentServices)
      );
      setIsShipperBtnDisable(true);
    }
  };

  const handleConsigneeSelect = (event: any) => {
    if (event && event.value) {
      const consignee = consignees?.find((c: any) => c.id === event.value);

      if (consignee) {
        const updatedFormData: Partial<BookOrderFormData> = {
          // Legacy compatibility - DEPRECATED
          consigneeId: consignee.id || null,
          consigneeCompanyName: consignee.companyName || '',
          consigneeFullAddress: consignee.fullAddress || '',
          consigneeAddress1: consignee.address1 || '',
          consigneeStreetNumber: consignee.streetNumber || null,
          consigneeCity: consignee.city || '',
          consigneeState: consignee.state || '',
          consigneeStateCode: consignee.stateCode || '',
          consigneeCountry: consignee.country || '',
          consigneeCountryCode: consignee.countryCode || '',
          consigneePostal: consignee.postal || '',
          consigneeLatitude: consignee.latitude || '',
          consigneeLongitude: consignee.longitude || '',
          // Nested structure
          consigneeDetails: {
            ...formData.consigneeDetails,
            id: consignee.id || null,
            companyName: consignee.companyName || '',
            address: {
              ...formData.consigneeDetails.address,
              fullAddress: consignee.fullAddress || '',
              address1: consignee.address1 || '',
              streetNumber: consignee.streetNumber || null,
              city: consignee.city || '',
              state: consignee.state || '',
              stateCode: consignee.stateCode || '',
              country: consignee.country || '',
              countryCode: consignee.countryCode || '',
              postal: consignee.postal || '',
              latitude: consignee.latitude || '',
              longitude: consignee.longitude || '',
            },
          },
        };

        const consigneeServices =
          consignee?.deliveryAdditionalService?.map((id: any) => Number(id)) ||
          [];

        handleFormDataChange(updatedFormData);
        setSelectedServices((currentServices) =>
          handleServiceUpdate('DELIVERY', consigneeServices, currentServices)
        );
        // Consignee selected successfully
      }
    } else {
      // Clear consignee
      const clearedConsigneeData: Partial<BookOrderFormData> = {
        consigneeId: null,
        consigneeCompanyName: '',
        consigneeFullAddress: '',
        consigneeAddress1: '',
        consigneeStreetNumber: null,
        consigneeCity: '',
        consigneeState: '',
        consigneeStateCode: '',
        consigneeCountry: '',
        consigneeCountryCode: '',
        consigneePostal: '',
        consigneeLatitude: '',
        consigneeLongitude: '',
        consigneeName: null,
        consigneePhoneNumber: null,
        consigneeEmail: null,
      };

      handleFormDataChange(clearedConsigneeData);
      setSelectedServices((currentServices) =>
        handleServiceUpdate('DELIVERY', [], currentServices)
      );
      // Consignee cleared
    }
  };

  // Main Select Handler
  const handleSelectChange = (name: string) => (event: any) => {
    if (name === 'shipperId') {
      handleShipperSelect(event);
    } else if (name === 'consigneeId') {
      handleConsigneeSelect(event);
    } else {
      // Handle other select changes
      const newData = { [name]: event ? event.value : null };
      handleFormDataChange(newData as Partial<BookOrderFormData>);
    }
  };

  const handleDrawerClose = useCallback(() => {
    setAction(initAction);
  }, []);

  // Helper function to map shipper data to IMapAddress
  const mapShipperToIMapAddress = (shipperData: any): IMapAddress => ({
    fullAddress: shipperData.shipperFullAddress || '',
    address1: shipperData.shipperAddress1 || '',
    city: shipperData.shipperCity || '',
    state: shipperData.shipperState || '',
    country: shipperData.shipperCountry || '',
    postal: shipperData.shipperPostal || '',
    latitude: shipperData.shipperLatitude || '',
    longitude: shipperData.shipperLongitude || '',
    stateCode: shipperData.shipperStateCode || '',
    countryCode: shipperData.shipperCountryCode || '',
    companyName: shipperData.shipperCompanyName || '',
    streetNumber: shipperData.shipperStreetNumber || null,
  });

  // Helper function to map consignee data to IMapAddress
  const mapConsigneeToIMapAddress = (consigneeData: any): IMapAddress => ({
    fullAddress: consigneeData.consigneeFullAddress || '',
    address1: consigneeData.consigneeAddress1 || '',
    city: consigneeData.consigneeCity || '',
    state: consigneeData.consigneeState || '',
    country: consigneeData.consigneeCountry || '',
    postal: consigneeData.consigneePostal || '',
    latitude: consigneeData.consigneeLatitude || '',
    longitude: consigneeData.consigneeLongitude || '',
    stateCode: consigneeData.consigneeStateCode || '',
    countryCode: consigneeData.consigneeCountryCode || '',
    companyName: consigneeData.consigneeCompanyName || '',
    streetNumber: consigneeData.consigneeStreetNumber || null,
  });

  // Action Handlers
  const handleActionType =
    (actionKey: any, mode: any = null) =>
    () => {
      if (mode === 'addressUpdate' && actionKey === 'shipper') {
        const filteredShipper = Object.fromEntries(
          Object.entries(formData).filter(([key]) => key.startsWith('shipper'))
        );

        const mappedShipperAddress = mapShipperToIMapAddress(filteredShipper);
        setAddressData(mappedShipperAddress);
      }

      if (mode === 'addressUpdate' && actionKey === 'consignee') {
        const filteredConsignee = Object.fromEntries(
          Object.entries(formData).filter(([key]) =>
            key.startsWith('consignee')
          )
        );

        const mappedConsigneeAddress =
          mapConsigneeToIMapAddress(filteredConsignee);
        setAddressData(mappedConsigneeAddress);
      }
      setAction((old: any) => ({ ...old, [actionKey]: true, mode }));
      // setIsAddressModalOpen(true);
      console.log(`Handling action: ${actionKey}, mode: ${mode}`);
      // Handle address updates or other actions here
    };

  const saveShipperDetails = (type: string) => () => {
    console.log(`Saving ${type} details`);
    // Implement save logic here if needed
  };

  // Final Form Submission
  const handleFinalSubmit = async () => {
    const step1IsValid = await validateStep1();

    if (
      step1IsValid &&
      (await validateStep2()) &&
      (await validateStep3()) &&
      validateStep4()
    ) {
      setIsFormSubmitting(true);

      try {
        const finalPayload = {
          // Basic Information
          quoteId: formData.id,
          customerMasterId: formData.customerMasterId,
          contactId: formData.contactId,

          // Shipper Information (nested structure FIRST, flat fields as fallback)
          shipperId: formData.shipperDetails?.id || formData.shipperId,
          shipperCompanyName:
            formData.shipperDetails?.companyName || formData.shipperCompanyName,
          shipperFullAddress:
            formData.shipperDetails?.address?.fullAddress ||
            formData.shipperFullAddress,
          shipperAddress1:
            formData.shipperDetails?.address?.address1 ||
            formData.shipperAddress1,
          shipperStreetNumber:
            formData.shipperDetails?.address?.streetNumber ||
            formData.shipperStreetNumber,
          shipperCity:
            formData.shipperDetails?.address?.city || formData.shipperCity,
          shipperState:
            formData.shipperDetails?.address?.state || formData.shipperState,
          shipperStateCode:
            formData.shipperDetails?.address?.stateCode ||
            formData.shipperStateCode,
          shipperCountry:
            formData.shipperDetails?.address?.country ||
            formData.shipperCountry,
          shipperCountryCode:
            formData.shipperDetails?.address?.countryCode ||
            formData.shipperCountryCode,
          shipperPostal:
            formData.shipperDetails?.address?.postal || formData.shipperPostal,
          shipperLatitude:
            formData.shipperDetails?.address?.latitude ||
            formData.shipperLatitude,
          shipperLongitude:
            formData.shipperDetails?.address?.longitude ||
            formData.shipperLongitude,
          shipperName:
            formData.shipperDetails?.contact?.name || formData.shipperName,
          shipperPhoneNumber:
            formData.shipperDetails?.contact?.phoneNumber ||
            formData.shipperPhoneNumber,
          shipperEmail:
            formData.shipperDetails?.contact?.email || formData.shipperEmail,

          // Pickup Information (nested structure FIRST, flat fields as fallback)
          pickupDate:
            formData.shipperDetails?.pickup?.date || formData.pickupDate,
          pickupTime:
            formData.shipperDetails?.pickup?.isWindow || formData.pickupIsWindow
              ? `${
                  formData.shipperDetails?.pickup?.startTime ||
                  formData.pickupStartTime
                }-${
                  formData.shipperDetails?.pickup?.endTime ||
                  formData.pickupEndTime
                }`
              : formData.shipperDetails?.pickup?.time || formData.pickupTime,
          pickupIsWindow:
            formData.shipperDetails?.pickup?.isWindow ||
            formData.pickupIsWindow,

          // Consignee Information (nested structure FIRST, flat fields as fallback)
          consigneeId: formData.consigneeDetails?.id || formData.consigneeId,
          consigneeCompanyName:
            formData.consigneeDetails?.companyName ||
            formData.consigneeCompanyName,
          consigneeFullAddress:
            formData.consigneeDetails?.address?.fullAddress ||
            formData.consigneeFullAddress,
          consigneeAddress1:
            formData.consigneeDetails?.address?.address1 ||
            formData.consigneeAddress1,
          consigneeStreetNumber:
            formData.consigneeDetails?.address?.streetNumber ||
            formData.consigneeStreetNumber,
          consigneeCity:
            formData.consigneeDetails?.address?.city || formData.consigneeCity,
          consigneeState:
            formData.consigneeDetails?.address?.state ||
            formData.consigneeState,
          consigneeStateCode:
            formData.consigneeDetails?.address?.stateCode ||
            formData.consigneeStateCode,
          consigneeCountry:
            formData.consigneeDetails?.address?.country ||
            formData.consigneeCountry,
          consigneeCountryCode:
            formData.consigneeDetails?.address?.countryCode ||
            formData.consigneeCountryCode,
          consigneePostal:
            formData.consigneeDetails?.address?.postal ||
            formData.consigneePostal,
          consigneeLatitude:
            formData.consigneeDetails?.address?.latitude ||
            formData.consigneeLatitude,
          consigneeLongitude:
            formData.consigneeDetails?.address?.longitude ||
            formData.consigneeLongitude,
          consigneeName:
            formData.consigneeDetails?.contact?.name || formData.consigneeName,
          consigneePhoneNumber:
            formData.consigneeDetails?.contact?.phoneNumber ||
            formData.consigneePhoneNumber,
          consigneeEmail:
            formData.consigneeDetails?.contact?.email ||
            formData.consigneeEmail,

          // Delivery Information (nested structure FIRST, flat fields as fallback)
          deliveryDate:
            formData.consigneeDetails?.delivery?.date || formData.deliveryDate,
          deliveryTime:
            formData.consigneeDetails?.delivery?.isWindow ||
            formData.deliveryIsWindow
              ? `${
                  formData.consigneeDetails?.delivery?.startTime ||
                  formData.deliveryStartTime
                }-${
                  formData.consigneeDetails?.delivery?.endTime ||
                  formData.deliveryEndTime
                }`
              : formData.consigneeDetails?.delivery?.time ||
                formData.deliveryTime,
          deliveryIsWindow:
            formData.consigneeDetails?.delivery?.isWindow ||
            formData.deliveryIsWindow,

          // Order Details (nested structure FIRST, flat fields as fallback)
          classification:
            formData.orderDetails?.classification || formData.classification,
          urgency: formData.orderDetails?.urgency || formData.urgency,
          totalWeight:
            formData.orderDetails?.specifications?.totalWeight ||
            formData.totalWeight,
          linearFootage:
            formData.orderDetails?.specifications?.linearFootage ||
            formData.linearFootage,
          weightMeasurement:
            formData.orderDetails?.specifications?.weightMeasurement ||
            formData.weightMeasurement,
          lengthMeasurement:
            formData.orderDetails?.specifications?.lengthMeasurement ||
            formData.lengthMeasurement,
          primaryEquipmentType:
            formData.orderDetails?.equipment?.primary?.type ||
            formData.primaryEquipmentType,
          primaryEquipmentTypeFullName:
            formData.orderDetails?.equipment?.primary?.fullName ||
            formData.primaryEquipmentTypeFullName,
          secondaryEquipmentTypes:
            formData.orderDetails?.equipment?.secondary?.types ||
            formData.secondaryEquipmentTypes,
          secondaryEquipmentTypeFullNames:
            formData.orderDetails?.equipment?.secondary?.fullNames ||
            formData.secondaryEquipmentTypeFullNames,
          insuranceCommercialValue:
            formData.orderDetails?.insurance?.commercialValue ||
            formData.insuranceCommercialValue,
          insuranceCurrencyType:
            formData.orderDetails?.insurance?.currencyType ||
            formData.insuranceCurrencyType,
          insuranceCommodity:
            formData.orderDetails?.insurance?.commodity ||
            formData.insuranceCommodity,

          // Additional Services (nested structure FIRST, flat fields as fallback)
          selectedServices:
            formData.orderDetails?.services || formData.selectedServices,
          allServices: selectedServices,

          // Dimensions (nested structure FIRST, flat fields as fallback)
          dimensions: formData.orderDetails?.dimensions || formData.dimensions,

          // Final Details (nested structure FIRST, flat fields as fallback)
          acceptTerms:
            formData.reviewDetails?.acceptTerms || formData.acceptTerms,
          additionalNotes:
            formData.reviewDetails?.additionalNotes || formData.additionalNotes,

          // Meta Information
          submittedAt: new Date().toISOString(),
          browserTimezone,
        };

        console.log(JSON.stringify(finalPayload, null, 2));

        handleClose(false);
        setIsShowSuccessBookOrderModal(true);
      } catch (error) {
        console.error('Error submitting order:', error);
      } finally {
        setIsFormSubmitting(false);
      }
    }
  };

  // Step Navigation
  const handleTabChange = (e: any) => {
    const tabValue = e.target.dataset.value;

    if (tabValue) {
      const stepNumber = STEPS.find((step) => step.value === tabValue)?.step;

      if (stepNumber) {
        setCurrentStep(stepNumber);
      }
    }
  };

  const handleNextStep = async () => {
    const isValid = await validateCurrentStep();

    if (isValid) {
      if (currentStep < 4) {
        setCurrentStep((prev) => prev + 1);
      } else {
        handleFinalSubmit();
      }
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    } else {
      handleClose(false);
    }
  };

  const handleAddressSelection = (value: any) => {
    if (action.shipper) {
      setFormData((old) => ({
        ...old,
        shipperFullAddress: value?.fullAddress,
        shipperAddress1: value?.address1,
        shipperStreetNumber: value?.streetNumber,
        shipperCity: value?.city,
        shipperState: value?.state,
        shipperStateCode: value?.stateCode,
        shipperCountry: value?.country,
        shipperCountryCode: value?.countryCode,
        shipperPostal: value?.postal,
        shipperLatitude: value?.latitude,
        shipperLongitude: value?.longitude,
        shipperName: value?.companyName,
        shipperPhoneNumber: value?.phoneNumber,
        shipperEmail: value?.email,
      }));
    } else if (action.consignee) {
      setFormData((old) => ({
        ...old,
        consigneeFullAddress: value?.fullAddress,
        consigneeAddress1: value?.address1,
        consigneeStreetNumber: value?.streetNumber,
        consigneeCity: value?.city,
        consigneeState: value?.state,
        consigneeStateCode: value?.stateCode,
        consigneeCountry: value?.country,
        consigneeCountryCode: value?.countryCode,
        consigneePostal: value?.postal,
        consigneeLatitude: value?.latitude,
        consigneeLongitude: value?.longitude,
        consigneeName: value?.companyName,
        consigneePhoneNumber: value?.phoneNumber,
        consigneeEmail: value?.email,
      }));
    }
  };

  return (
    <>
      <CommonModal
        title={'Confirm Order'}
        handleClose={() => handleClose(false)}
        size={'max-w-[1050px] h-[88vh]'}
        ModalWithSidebar={true}
        modalClassName="flex flex-col"
        secondaryBtnText={currentStep === 1 ? 'Cancel' : 'Back'}
        secondaryBtnOnClick={handlePreviousStep}
        primaryBtnText={currentStep === 4 ? 'Submit Order' : 'Next'}
        primaryBtnOnClick={handleNextStep}
        primaryBtnLoading={isFormSubmitting}
        primaryBtnDisabled={isFormSubmitting}
        ContentLeft={
          <>
            <TabButton
              activeClassName="tab-box-vertical-active"
              isModalTabVerticalSidebar={true}
              isVerticalBoxTab={true}
              tabArray={STEPS}
              isActive={STEPS.find((step) => step.step === currentStep)?.value}
              handleOnClick={handleTabChange}
            />
          </>
        }
      >
        <div className="flex flex-1 overflow-auto">
          <div className="flex-1 px-4 py-4 overflow-auto custom-scrollbar-v2 scrollbar-hide">
            <div className="space-y-5">
              {currentStep === 1 && (
                <BookOrderStep1
                  ref={step1FormRef}
                  formData={formData}
                  onFormDataChange={handleFormDataChange}
                  serviceTypes={serviceTypes}
                  isServiceLoading={isServiceLoading}
                  setIsShowAdditionalServiceInfoModal={
                    setIsShowAdditionalServiceInfoModal
                  }
                  isShipperActivityLoading={false}
                  isShipperLoading={isShipperLoading}
                  isLoading={false}
                  handleActionType={handleActionType}
                  saveShipperDetails={saveShipperDetails}
                  isShipperBtnDisable={isShipperBtnDisable}
                  setSearchShipper={setSearchShipper}
                  selectedShipperOption={shipperOptions}
                  handleSelectChange={handleSelectChange}
                  handleDateChange={handleDateChange}
                  appearance={appearance}
                  browserTimezone={browserTimezone}
                  selectedServices={selectedServices}
                  onServiceChange={handleServiceChange}
                  onValidation={setStep1Valid}
                  contactOptions={contactOptions}
                  isContactLoading={isContactLoading}
                  setSearchContact={setSearchContact}
                />
              )}
              {currentStep === 2 && (
                <BookOrderStep2
                  ref={step2FormRef}
                  formData={formData}
                  onFormDataChange={handleFormDataChange}
                  onValidation={setStep2Valid}
                  validationErrors={validationState}
                  onValidationChange={handleValidationChange}
                  serviceTypes={serviceTypes}
                  isServiceLoading={isServiceLoading}
                  setIsShowAdditionalServiceInfoModal={
                    setIsShowAdditionalServiceInfoModal
                  }
                  selectedConsigneeOption={consigneeOptions}
                  handleActionType={handleActionType}
                  handleSelectChange={handleSelectChange}
                  handleDateChange={handleDateChange}
                  selectedServices={selectedServices}
                  onServiceChange={handleServiceChange}
                  appearance={appearance}
                  browserTimezone={browserTimezone}
                  contactOptions={contactOptions}
                  isContactLoading={isContactLoading}
                  setSearchContact={setSearchContact}
                />
              )}
              {currentStep === 3 && (
                <BookOrderStep3
                  ref={step3FormRef}
                  formData={formData}
                  onFormDataChange={handleFormDataChange}
                  onValidation={setStep3Valid}
                  validationErrors={validationState}
                  onValidationChange={handleValidationChange}
                  primaryEquipmentTypes={vehicleTypeOptions}
                  secondaryEquipmentTypes={vehicleTypeOptions}
                  isPrimaryEquipmentLoading={isVehicleTypeLoading}
                  isSecondaryEquipmentLoading={isHandlingUnitLoading}
                  handlingUnitOptions={modalData?.handlingUnitOptions || []}
                  isHandlingUnitLoading={
                    modalData?.isHandlingUnitLoading || false
                  }
                  currentItem={currentItem}
                  setCurrentItem={setCurrentItem}
                  setIsShowVisualUnit={setIsShowVisualUnit}
                  validateMeasurement={validateMeasurement}
                />
              )}
              {currentStep === 4 && (
                <BookOrderStep4
                  formData={formData}
                  appearance={appearance}
                  browserTimezone={browserTimezone}
                  totalCost={null} // Add total cost calculation if available
                  estimatedTransitTime={null} // Add estimated transit time if available
                  onFormDataChange={handleFormDataChange}
                  handlingUnitOptions={modalData?.handlingUnitOptions || []}
                />
              )}
            </div>
          </div>
        </div>
      </CommonModal>

      <AddressDetailsModal
        isOpen={
          action.mode === 'addressCreate' || action.mode === 'addressUpdate'
        }
        mode={action.mode}
        handleClose={handleDrawerClose}
        setAddressData={handleAddressSelection}
        addressType={action}
        addressData={addressData}
        status={googleMapStatus}
      />

      {isShowVisualUnit && currentItem && (
        <VisualizeUnit
          setDimensionsFormData={(updateFn: any) => {
            if (typeof updateFn === 'function') {
              const newFormData = updateFn({ dimensions: formData.dimensions });
              handleFormDataChange({
                dimensions: newFormData.dimensions,
              });
            } else {
              handleFormDataChange({
                dimensions: updateFn.dimensions,
              });
            }
          }}
          currentItem={currentItem}
          unitArr={modalData?.handlingUnitOptions || []}
          handleClose={() => {
            setIsShowVisualUnit(false);
            setCurrentItem({ index: null, data: null });
          }}
          weightMeasurement={formData.weightMeasurement}
          lengthMeasurement={formData.lengthMeasurement}
          validateMeasurement={validateMeasurement}
          isFormDataHaveKey={true}
          isViewQuote={false}
          setIsEditQuoteDisabled={() => {}}
          isStatusWonOrLost={false}
          parentFreightClass={
            formData?.dimensions?.[currentItem?.index]?.freightClass
          }
        />
      )}
    </>
  );
};
export default BookOrderModal;
