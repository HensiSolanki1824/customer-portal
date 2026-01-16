import moment from 'moment';
import { dimensionObj, ORDER_DOCUMENT_TYPE } from 'src/app/Orders/order.const';
import { MEASUREMENT } from 'src/constants/common';
import {
  getDateWithSuffixFormat,
  getFormattedDateWithTime,
  getPriorityDeliveryDateTime,
  getPriorityPickupDateTime,
} from 'src/utils/CommonFunctions';
import * as Yup from 'yup';

export const constructOrderParam = (
  masterOrder: any,
  id: number,
  weightMeasurement: string,
  lengthMeasurement: string
) => ({
  shipperCompanyName: masterOrder?.shipper?.companyName,
  shipperContactName: masterOrder?.shipper?.contactName,
  shipperContactNumber: masterOrder?.shipper?.phoneNumber,
  shipperEmail: masterOrder?.shipper?.email,
  shipperFullAddress: masterOrder?.shipper?.shipperAddress?.fullAddress,
  shipperAddress1: masterOrder?.shipper?.shipperAddress?.address1,
  shipperCity: masterOrder?.shipper?.shipperAddress?.city,
  shipperState: masterOrder?.shipper?.shipperAddress?.state,
  shipperCountry: masterOrder?.shipper?.shipperAddress?.country,
  shipperPostal: masterOrder?.shipper?.shipperAddress?.postal,
  shipperLatitude: masterOrder?.shipper?.shipperAddress?.latitude,
  shipperLongitude: masterOrder?.shipper?.shipperAddress?.longitude,
  shipperStateCode: masterOrder?.shipper?.shipperAddress?.stateCode,
  shipperCountryCode: masterOrder?.shipper?.shipperAddress?.countryCode,
  consigneeCompanyName: masterOrder?.consignee?.companyName,
  consigneeContactName: masterOrder?.consignee?.contactName,
  consigneeContactNumber: masterOrder?.consignee?.phoneNumber,
  consigneeEmail: masterOrder?.consignee?.email,
  consigneeFullAddress: masterOrder?.consignee?.consigneeAddress?.fullAddress,
  consigneeAddress1: masterOrder?.consignee?.consigneeAddress?.address1,
  consigneeCity: masterOrder?.consignee?.consigneeAddress?.city,
  consigneeState: masterOrder?.consignee?.consigneeAddress?.state,
  consigneeCountry: masterOrder?.consignee?.consigneeAddress?.country,
  consigneePostal: masterOrder?.consignee?.consigneeAddress?.postal,
  consigneeLatitude: masterOrder?.consignee?.consigneeAddress?.latitude,
  consigneeLongitude: masterOrder?.consignee?.consigneeAddress?.longitude,
  consigneeStateCode: masterOrder?.consignee?.consigneeAddress?.stateCode,
  consigneeCountryCode: masterOrder?.consignee?.consigneeAddress?.countryCode,
  id,
  order_dimensions: masterOrder?.order_dimensions,
  declaredValue: masterOrder?.declaredValue,
  declaredValueUnit: masterOrder?.declaredValueUnit,
  equipmentType: masterOrder?.equipmentType,
  equipmentTypeFullName: masterOrder?.equipmentTypeFullName,
  linearFootage: masterOrder?.linearFootage,
  orderType: masterOrder?.orderType,
  poNumber: masterOrder?.poNumber,
  refNumber: masterOrder?.refNumber,
  specialNotes: masterOrder?.specialNotes,
  weightMeasurement,
  lengthMeasurement,
  additionalServices: masterOrder?.additionalServices,
  carrierPrice: masterOrder?.carrierPrice,
  salesPrice: masterOrder?.salesPrice,
});

export const filterServicesByType = (
  services: any,
  selectedServices: any,
  type: any
) => {
  if (!Array.isArray(services) || services.length === 0) return [];
  if (!Array.isArray(selectedServices) || selectedServices.length === 0)
    return [];

  const filteredService = services.filter(
    (service) => service.type === type && selectedServices.includes(service.id)
  );

  return filteredService;
};

export const getModifiedCategories = (
  currentValues: Record<string, any>,
  selectedQuote: Record<string, any>
): {
  isAddressChanged: boolean;
  isDimensionChanged: boolean;
  isAdditionalServiceChanged: boolean;
  checkAdditionalServiceChanged: (
    serviceType: 'PICKUP' | 'DELIVERY' | 'OTHER' | false,
    serviceList: any[]
  ) => boolean;
} => {
  if (!selectedQuote)
    return {
      isAddressChanged: false,
      isDimensionChanged: false,
      isAdditionalServiceChanged: false,
      checkAdditionalServiceChanged: () => false,
    };

  const addressFields = [
    'fullAddress',
    'address1',
    'city',
    'state',
    'country',
    'postal',
    'latitude',
    'longitude',
    'stateCode',
    'countryCode',
  ];

  const capitalizeFirstLetter = (str: string) =>
    str.charAt(0).toUpperCase() + str.slice(1);

  const isAddressChanged = (() => {
    const currentShipperAddress = currentValues?.shipper?.shipperAddress || {};
    const selectedShipperAddress = selectedQuote?.quote || {};
    const currentConsigneeAddress =
      currentValues?.consignee?.consigneeAddress || {};
    const selectedConsigneeAddress = selectedQuote?.quote || {};

    const isShipperChanged = addressFields.some(
      (field) =>
        currentShipperAddress[field] !==
        selectedShipperAddress[`shipper${capitalizeFirstLetter(field)}`]
    );

    const isConsigneeChanged = addressFields.some(
      (field) =>
        currentConsigneeAddress[field] !==
        selectedConsigneeAddress[`consignee${capitalizeFirstLetter(field)}`]
    );

    return isShipperChanged || isConsigneeChanged;
  })();

  const isDimensionChanged = (() => {
    const currentDimensions = currentValues.order_dimensions || [];
    const selectedDimensions = selectedQuote?.dimensions || [];

    if (currentDimensions.length !== selectedDimensions.length) return true;

    return currentDimensions.some((currDim: any, index: number) => {
      const selDim = selectedDimensions[index] || {};

      return (
        currDim.length !== selDim.length ||
        currDim.width !== selDim.width ||
        currDim.height !== selDim.height ||
        currDim.weight !== selDim.weight
      );
    });
  })();

  const checkAdditionalServiceChanged = (
    serviceType: 'PICKUP' | 'DELIVERY' | 'OTHER' | false,
    serviceList: any[]
  ) => {
    const currentServices = currentValues?.additionalServices || {};
    const selectedServices = selectedQuote?.additionalServices || {};

    let currentServiceIds = Array.isArray(currentServices?.serviceId)
      ? currentServices.serviceId.sort()
      : [];
    let selectedServiceIds = Array.isArray(selectedServices?.serviceId)
      ? selectedServices.serviceId.sort()
      : [];

    if (serviceType) {
      const servicesListToCheck = serviceList
        .filter((e) => e.type === serviceType)
        .map((e) => e.id);

      currentServiceIds = currentServiceIds.filter((csi: any) =>
        servicesListToCheck.includes(csi)
      );

      selectedServiceIds = selectedServiceIds.filter((ssi: any) =>
        servicesListToCheck.includes(ssi)
      );

      currentServiceIds = currentServiceIds.sort();
      selectedServiceIds = selectedServiceIds.sort();
    }

    const hasServiceIdChanged =
      currentServiceIds.length !== selectedServiceIds.length ||
      currentServiceIds.some(
        (id: any, index: number) => id !== selectedServiceIds[index]
      );

    return hasServiceIdChanged;
  };

  const isAdditionalServiceChanged = checkAdditionalServiceChanged(false, []);

  return {
    isAddressChanged,
    isDimensionChanged,
    isAdditionalServiceChanged,
    checkAdditionalServiceChanged,
  };
};

export const mapAddress = (type: string, selectedQuote: any) => ({
  fullAddress: selectedQuote?.quote?.[`${type}FullAddress`] || '',
  address1: selectedQuote?.quote?.[`${type}Address1`] || '',
  city: selectedQuote?.quote?.[`${type}City`] || '',
  state: selectedQuote?.quote?.[`${type}State`] || '',
  country: selectedQuote?.quote?.[`${type}Country`] || '',
  postal: selectedQuote?.quote?.[`${type}Postal`] || '',
  latitude: selectedQuote?.quote?.[`${type}Latitude`] || '',
  longitude: selectedQuote?.quote?.[`${type}Longitude`] || '',
  stateCode: selectedQuote?.quote?.[`${type}StateCode`] || '',
  countryCode: selectedQuote?.quote?.[`${type}CountryCode`] || '',
  streetNumber: selectedQuote?.quote?.[`${type}StreetNumber`] || '',
});

export const mapShipperConsignee = (type: string, selectedQuote: any) => ({
  id: selectedQuote?.quote?.[`${type}Id`] || null,
  companyName: selectedQuote?.quote?.[`${type}CompanyName`] || '',
  contactId: selectedQuote?.quote?.[`${type}ContactId`] || null,
  contactName: selectedQuote?.quote?.[`${type}ContactName`] || '',
  phoneNumber: selectedQuote?.quote?.[`${type}ContactNumber`] || '',
  email: selectedQuote?.quote?.[`${type}Email`] || '',
  [type === 'shipper' ? 'shipperAddress' : 'consigneeAddress']: mapAddress(
    type,
    selectedQuote
  ),
});

export const reverseMapAddress = (type: string, address: any) => ({
  [`${type}FullAddress`]: address.fullAddress || '',
  [`${type}Address1`]: address.address1 || '',
  [`${type}City`]: address.city || '',
  [`${type}State`]: address.state || '',
  [`${type}Country`]: address.country || '',
  [`${type}Postal`]: address.postal || '',
  [`${type}Latitude`]: address.latitude || '',
  [`${type}Longitude`]: address.longitude || '',
  [`${type}StateCode`]: address.stateCode || '',
  [`${type}CountryCode`]: address.countryCode || '',
});

export const reverseMapShipperConsignee = (
  type: string,
  shipperConsignee: any
) => ({
  [`${type}Id`]: shipperConsignee.id || null,
  [`${type}CompanyName`]: shipperConsignee.companyName || '',
  [`${type}ContactId`]: shipperConsignee.contactId || null,
  [`${type}ContactName`]: shipperConsignee.contactName || '',
  [`${type}ContactNumber`]: shipperConsignee.phoneNumber || '',
  [`${type}Email`]: shipperConsignee.email || '',
  ...reverseMapAddress(type, shipperConsignee[`${type}Address`]),
});

export const getEmailMessageForAppointMent = (
  actionType: any,
  currentLegData: any
) => {
  switch (actionType) {
    case 'carrier-pickup-appointment':
      return `I hope this message finds you well. We would like to arrange a carrier appointment for pick-up of your order: #${currentLegData?.legId}. Please let us know when you are available.`;
    case 'carrier-delivery-appointment':
      return `I hope this message finds you well. We would like to arrange a carrier appointment for delivery of your order: #${currentLegData?.legId}. Please let us know when you are available.`;
    case 'shipper-appointment':
      return `This is to inform you that your shipment with order #${currentLegData?.legId} is scheduled for pick-up. Kindly confirm the available time for pick-up.`;
    case 'delivery-appointment':
      return `We would like to confirm the delivery details for your order #${currentLegData?.legId}. Please provide us with the suitable time for the delivery.`;
    default:
      return `I hope this message finds you well. Please provide us with the required details for order #${currentLegData?.legId}.`;
  }
};

export const createDateTimeValidation = (
  dateField: string,
  timeField: string
) => ({
  [dateField]: Yup.date()
    .nullable()
    .test(
      `${dateField}-required-if-time`,
      'Appointment Date is required if time is provided',
      function (value) {
        const { [timeField]: time } = this.parent;

        return !time || !!value;
      }
    ),

  [timeField]: Yup.string()
    .nullable()
    .test(
      `${timeField}-required-if-date`,
      'Appointment Time is required if date is provided',
      function (value) {
        const { [dateField]: date } = this.parent;

        return !date || !!value;
      }
    )
    .test('valid-time', 'Invalid time', function (value) {
      const { [dateField]: date } = this.parent;

      if (!date || !value || value === '') return true;

      const [hours, minutes] = value.split(':').map(Number);

      return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
    })
    .test(
      'not-past-time',
      'Appointment time cannot be in the past',
      function (value) {
        const { [dateField]: date } = this.parent;

        if (!date || !value) return true;

        const selectedDateTime = moment.tz(
          `${moment.utc(date).local().format('YYYY-MM-DD')} ${value}`,
          'YYYY-MM-DD HH:mm',
          moment.tz.guess()
        );

        return selectedDateTime.isSameOrAfter(moment().local());
      }
    ),
});

export const setAppointmentValues = (order: any) => {
  const getDateTimeParts = (datetime: any) =>
    datetime ? datetime.split(' ') : [undefined, undefined];

  const convertToLocalDate = (datetime: any) =>
    datetime ? moment.utc(datetime).local().toDate() : undefined;

  const convertToLocalTime = (datetime: any) =>
    datetime ? moment.utc(datetime).local().format('HH:mm') : undefined;

  const [shipperAppointmentStartDate] = getDateTimeParts(
    order?.shipperAppointmentStartDateTime
  );
  const [shipperAppointmentEndDate] = getDateTimeParts(
    order?.shipperAppointmentEndDateTime
  );
  const [carrierPickupAppointmentStartDate] = getDateTimeParts(
    order?.carrierPickupAppointmentStartDateTime
  );
  const [carrierPickupAppointmentEndDate] = getDateTimeParts(
    order?.carrierPickupAppointmentEndDateTime
  );
  const [deliveryAppointmentStartDate] = getDateTimeParts(
    order?.deliveryAppointmentStartDateTime
  );
  const [deliveryAppointmentEndDate] = getDateTimeParts(
    order?.deliveryAppointmentEndDateTime
  );
  const [carrierDeliveryAppointmentStartDate] = getDateTimeParts(
    order?.carrierDeliveryAppointmentStartDateTime
  );
  const [carrierDeliveryAppointmentEndDate] = getDateTimeParts(
    order?.carrierDeliveryAppointmentEndDateTime
  );

  return {
    shipperAppointmentStartDate: convertToLocalDate(
      shipperAppointmentStartDate
    ),
    shipperAppointmentStartTime: convertToLocalTime(
      order?.shipperAppointmentStartDateTime
    ),
    shipperAppointmentEndDate: convertToLocalDate(shipperAppointmentEndDate),
    shipperAppointmentEndTime: convertToLocalTime(
      order?.shipperAppointmentEndDateTime
    ),

    carrierPickupAppointmentStartDate: convertToLocalDate(
      carrierPickupAppointmentStartDate
    ),
    carrierPickupAppointmentStartTime: convertToLocalTime(
      order?.carrierPickupAppointmentStartDateTime
    ),

    carrierPickupAppointmentEndDate: convertToLocalDate(
      carrierPickupAppointmentEndDate
    ),
    carrierPickupAppointmentEndTime: convertToLocalTime(
      order?.carrierPickupAppointmentEndDateTime
    ),

    deliveryAppointmentStartDate: convertToLocalDate(
      deliveryAppointmentStartDate
    ),

    deliveryAppointmentStartTime: convertToLocalTime(
      order?.deliveryAppointmentStartDateTime
    ),

    deliveryAppointmentEndDate: convertToLocalDate(deliveryAppointmentEndDate),

    deliveryAppointmentEndTime: convertToLocalTime(
      order?.deliveryAppointmentEndDateTime
    ),

    carrierDeliveryAppointmentStartDate: convertToLocalDate(
      carrierDeliveryAppointmentStartDate
    ),
    carrierDeliveryAppointmentStartTime: convertToLocalTime(
      order?.carrierDeliveryAppointmentStartDateTime
    ),

    carrierDeliveryAppointmentEndDate: convertToLocalDate(
      carrierDeliveryAppointmentEndDate
    ),

    carrierDeliveryAppointmentEndTime: convertToLocalTime(
      order?.carrierDeliveryAppointmentEndDateTime
    ),
  };
};

export const processOrderData = (order: any) => {
  let salesPrice: any = order.salesPrice;
  let carrierPrice: any = [];
  let documents: any = [];
  let claim: any = [];
  let dispute: any = [];

  if (order?.carrierPrice && order?.carrierPrice?.length > 0) {
    carrierPrice = order.carrierPrice.map((carrier: any) => {
      let additionalCharge = carrier.additional_charge
        ? JSON.parse(carrier.additional_charge)
        : [];

      if (additionalCharge?.length > 0) {
        additionalCharge = additionalCharge?.map((charge: any) => ({
          ...charge,
          isOtherCharge: charge?.isOtherCharge,
          otherCharge: charge?.isOtherCharge ? charge.charge : null,
          charge: charge?.isOtherCharge ? 'other' : charge?.charge,
        }));
      }

      const carrierData = carrier.carrier ? JSON.parse(carrier.carrier) : [];

      return {
        ...carrier,
        additional_charge: additionalCharge,
        carrier: carrierData,
      };
    });
  }

  if (order?.documents) {
    documents = Array.isArray(order?.documents)
      ? order?.documents
      : JSON.parse(order?.documents);
  }

  if (order?.claim) {
    claim = Array.isArray(order?.claim)
      ? order?.claim
      : JSON.parse(order?.claim);
  }

  if (order?.dispute) {
    dispute = Array.isArray(order?.dispute)
      ? order?.dispute
      : JSON.parse(order?.dispute);
  }

  return {
    shipper: {
      companyName: order?.shipperCompanyName || '',
      id: order?.shipperId || null,
      contactId: order?.shipperContactId || null,
      contactName: order?.shipperContactName || '',
      phoneNumber: order?.shipperContactNumber || '',
      email: order?.shipperEmail || '',
      shipperAddress: {
        fullAddress: order?.shipperFullAddress || '',
        address1: order?.shipperAddress1 || '',
        city: order?.shipperCity || '',
        state: order?.shipperState || '',
        country: order?.shipperCountry || '',
        postal: order?.shipperPostal || '',
        latitude: order?.shipperLatitude || '',
        longitude: order?.shipperLongitude || '',
        stateCode: order?.shipperStateCode || '',
        countryCode: order?.shipperCountryCode || '',
        streetNumber: order?.shipperStreetNumber || '',
      },
    },
    consignee: {
      id: order?.consigneeId || null,
      contactId: order?.consigneeContactId || null,
      companyName: order?.consigneeCompanyName || '',
      contactName: order?.consigneeContactName || '',
      phoneNumber: order?.consigneeContactNumber || '',
      email: order?.consigneeEmail || '',
      consigneeAddress: {
        fullAddress: order?.consigneeFullAddress || '',
        address1: order?.consigneeAddress1 || '',
        city: order?.consigneeCity || '',
        state: order?.consigneeState || '',
        country: order?.consigneeCountry || '',
        postal: order?.consigneePostal || '',
        latitude: order?.consigneeLatitude || '',
        longitude: order?.consigneeLongitude || '',
        stateCode: order?.consigneeStateCode || '',
        countryCode: order?.consigneeCountryCode || '',
        streetNumber: order?.consigneeStreetNumber || '',
      },
    },
    orderType: order?.orderType || 'ltl',
    equipmentType: order?.equipmentType || 'V',
    equipmentTypeFullName: order?.equipmentTypeFullName || 'Dry Van',
    poNumber: order?.poNumber || '',
    refNumber: order?.refNumber || '',
    linearFootage: order?.linearFootage || undefined,
    totalWeight: order?.totalWeight || undefined,
    declaredValue: order?.declaredValue || undefined,
    specialNotes: order?.specialNotes || '',
    declaredValueUnit: order?.declaredValueUnit || 'CAD',
    order_dimensions:
      order?.order_dimensions?.length > 0
        ? order?.order_dimensions
        : [dimensionObj],
    additionalServices: order?.additionalServices || null,
    salesPrice,
    carrierPrice,

    carrierPickupAppointmentStartDateTime:
      order?.carrierPickupAppointmentStartDateTime,
    carrierPickupAppointmentEndDateTime:
      order?.carrierPickupAppointmentEndDateTime,
    carrierPickupAppointmentStatus: order?.carrierPickupAppointmentStatus,
    carrierPickupAppointmentHasWindow: order?.carrierPickupAppointmentHasWindow,
    carrierPickupAppointmentCreatedById:
      order?.carrierPickupAppointmentCreatedById,
    carrierPickupAppointmentCreatedBy: order?.carrierPickupAppointmentCreatedBy,
    carrierPickupAppointmentCreatedAt: order?.carrierPickupAppointmentCreatedAt,

    carrierDeliveryAppointmentStartDateTime:
      order?.carrierDeliveryAppointmentStartDateTime,
    carrierDeliveryAppointmentEndDateTime:
      order?.carrierDeliveryAppointmentEndDateTime,
    carrierDeliveryAppointmentStatus: order?.carrierDeliveryAppointmentStatus,
    carrierDeliveryAppointmentHasWindow:
      order?.carrierDeliveryAppointmentHasWindow,
    carrierDeliveryAppointmentCreatedById:
      order?.carrierDeliveryAppointmentCreatedById,
    carrierDeliveryAppointmentCreatedBy:
      order?.carrierDeliveryAppointmentCreatedBy,
    carrierDeliveryAppointmentCreatedAt:
      order?.carrierDeliveryAppointmentCreatedAt,

    shipperAppointmentStartDateTime: order?.shipperAppointmentStartDateTime,
    shipperAppointmentEndDateTime: order?.shipperAppointmentEndDateTime,
    shipperAppointmentStatus: order?.shipperAppointmentStatus,
    shipperAppointmentHasWindow: order?.shipperAppointmentHasWindow,
    shipperAppointmentCreatedById: order?.shipperAppointmentCreatedById,
    shipperAppointmentCreatedBy: order?.shipperAppointmentCreatedBy,
    shipperAppointmentCreatedAt: order?.shipperAppointmentCreatedAt,

    deliveryAppointmentStartDateTime: order?.deliveryAppointmentStartDateTime,
    deliveryAppointmentEndDateTime: order?.deliveryAppointmentEndDateTime,
    deliveryAppointmentStatus: order?.deliveryAppointmentStatus,
    deliveryAppointmentHasWindow: order?.deliveryAppointmentHasWindow,
    deliveryAppointmentCreatedById: order?.deliveryAppointmentCreatedById,
    deliveryAppointmentCreatedBy: order?.deliveryAppointmentCreatedBy,
    deliveryAppointmentCreatedAt: order?.deliveryAppointmentCreatedAt,

    quoteId: order?.quoteId,
    activeCarrierId: order?.activeCarrierId,
    id: order?.id ?? 0,
    orderId: order?.orderId ?? null,
    legId: order?.legId ?? null,
    orderStatus: order?.orderStatus,
    customerMasterId: order?.customerMasterId,
    cadRate: order?.cadRate,
    usdRate: order?.usdRate,
    customerName: order?.customerName,
    customerEmail: order?.customerEmail,
    customerImage: order?.customerImage,
    customerImageUrl: order?.customerImageUrl,
    claimId: order?.claimId,
    disputeId: order?.disputeId,
    createdAt: order?.createdAt,
    documents: documents,
    claim: claim[0] ? Object.assign({}, claim[0]) : {},
    dispute: dispute[0] ? Object.assign({}, dispute[0]) : {},
    salesRepEmail: order?.salesRepEmail,
    salesRepFirstName: order?.salesRepFirstName,
    salesRepId: order?.salesRepId,
    salesRepLastName: order?.salesRepLastName,
    legPosition: order?.legPosition,
    isLastLeg: order?.isLastLeg,
    expectedPickupTime: order?.expectedPickupTime,
    expectedEstimatedDeliveryTime: order?.expectedEstimatedDeliveryTime,
    weightMeasurement:
      order?.order_dimensions?.length > 0
        ? order?.order_dimensions?.[0]?.weightMeasurement
        : MEASUREMENT.WEIGHT1.value,
    lengthMeasurement:
      order?.order_dimensions?.length > 0
        ? order?.order_dimensions?.[0]?.lengthMeasurement
        : MEASUREMENT.LENGTH1.value,
    isRateConfirmationSent: order?.isRateConfirmationSent,
    rateConfirmationSentAt: order?.rateConfirmationSentAt,
    isPodRequestSent: order?.isPodRequestSent,
    podRequestSentAt: order?.podRequestSentAt,
    isPodRejected: order?.isPodRejected,
    isPodUploaded: order?.isPodUploaded,
    isRateConfirmationAcceptedByCarrier:
      order?.isRateConfirmationAcceptedByCarrier,
    rateConfirmationAcceptedByCarrierAt:
      order?.rateConfirmationAcceptedByCarrierAt,
    brokerId: order?.brokerId,
    brokerName: order?.brokerName,
    brokerEmail: order?.brokerEmail,
    roserocketPublicId: order?.roserocketPublicId,
    rossRocketId: order?.rossRocketId,
    quoteRossRocketId: order?.quoteRossRocketId,
    actualPickupTime: order?.actualPickupTime,
    actualEstimatedDeliveryTime: order?.actualEstimatedDeliveryTime,
    isCustomerInvoicetSent: order?.isCustomerInvoicetSent,
    customerInvoiceSentAt: order?.customerInvoiceSentAt,
    pickupNumber: order?.pickupNumber,
    deliveryNumber: order?.deliveryNumber,
    commodity: order?.commodity,
    lastLocation: order?.lastLocation,
  };
};

export const getNextAction = (
  status: any,
  data: {
    checkCarrierAssigned: boolean;
    currentLocation: any;
    documents: any[];
    activeLegData: any;
    activeLegCarrier: any[];
    appearance: any;
  }
) => {
  const {
    checkCarrierAssigned,
    currentLocation,
    documents,
    activeLegData,
    activeLegCarrier,
    appearance,
  } = data;

  // Get priority pickup and delivery dates using centralized logic
  const priorityPickupDateTime = getPriorityPickupDateTime(
    activeLegData,
    appearance
  );
  const priorityDeliveryDateTime = getPriorityDeliveryDateTime(
    activeLegData,
    appearance
  );

  const shipperAppointmentStartDateTime =
    activeLegData?.shipperAppointmentStartDateTime;
  const carrierPickupAppointmentStartDateTime =
    activeLegData?.carrierPickupAppointmentStartDateTime;
  const shipperAppointmentEndDateTime =
    activeLegData?.shipperAppointmentEndDateTime;
  const shipperAppointmentHasWindow =
    activeLegData?.shipperAppointmentHasWindow;
  const isLastLeg = activeLegData?.isLastLeg;
  const carrier =
    activeLegData?.carrierPrice?.length > 0
      ? activeLegData?.carrierPrice?.[0]?.carrier
      : [];

  const isPassedAnHour =
    moment()
      .utc()
      .diff(moment.utc(activeLegData?.rateConfirmationSentAt), 'hours') >= 1;

  const podCollectionLinkSentAt = activeLegData?.podRequestSentAt
    ? moment
        .utc(activeLegData?.podRequestSentAt)
        .tz(appearance?.timezone)
        .format('Do MMM YYYY [at] hh:mm A')
    : null;

  const customerName = activeLegData?.customerName;
  const customerInvoiceSentAt = activeLegData?.customerInvoiceSentAt
    ? moment
        .utc(activeLegData?.customerInvoiceSentAt)
        .tz(appearance?.timezone)
        .format('Do MMM YYYY [at] hh:mm A')
    : null;

  switch (status) {
    case 'booked':
      if (!checkCarrierAssigned) {
        return {
          title: 'Order Created - Assign a Carrier',
          description:
            'To dispatch this order, please assign a carrier to generate the rate confirmation.',
        };
      }

      return {
        title: 'Order Booked',
        description: 'Your order has been successfully booked.',
      };

    case 'dispatched': {
      if (
        (shipperAppointmentStartDateTime ||
          carrierPickupAppointmentStartDateTime) &&
        !activeLegData?.isRateConfirmationSent
      ) {
        const appointmentTime = shipperAppointmentHasWindow
          ? `${moment
              .utc(priorityPickupDateTime)
              .tz(appearance?.timezone)
              .format('hh:mm A')} - ${moment
              .utc(shipperAppointmentEndDateTime)
              .tz(appearance?.timezone)
              .format('hh:mm A')}`
          : moment
              .utc(priorityPickupDateTime)
              .tz(appearance?.timezone)
              .format('hh:mm A');

        return {
          title: `Pickup Appointment Scheduled ${getFormattedDateWithTime(
            priorityPickupDateTime,
            'dddd, MMM Do',
            false,
            true,
            appearance
          )} at ${appointmentTime}`,
          description: 'Pick the exact time between carrier and shipper',
        };
      }

      if (
        !isPassedAnHour &&
        activeLegData?.isRateConfirmationSent &&
        activeLegCarrier?.length > 0
      ) {
        return {
          title: 'Order Dispatched - Rate Confirmation Sent',
          description: `Sent to ${
            activeLegCarrier[0]?.carrier?.name
          }. on ${getFormattedDateWithTime(
            activeLegData?.rateConfirmationSentAt,
            'dddd, MMM Do',
            true,
            true,
            appearance
          )}. You can schedule the pickup or wait for carrier confirmation.`,
        };
      }

      if (isPassedAnHour && activeLegData?.isRateConfirmationSent) {
        const formattedPickupDateWithTime = getFormattedDateWithTime(
          priorityPickupDateTime,
          'dddd, MMM Do',
          true,
          true,
          appearance
        );
        const pickingUpFormattedDate = getDateWithSuffixFormat(
          formattedPickupDateWithTime
        );
        const isSameWeekPickup = moment
          .utc(priorityPickupDateTime)
          .tz(appearance?.timezone)
          .isSame(moment().tz(appearance?.timezone), 'week');

        return {
          title: `Order Dispatched. Picking up ${
            isSameWeekPickup ? 'this' : 'on'
          } ${pickingUpFormattedDate}`,
          description:
            'The pickup time has been scheduled. Mark as picked up once the carrier confirms loading.',
        };
      }

      return {
        title: 'Order Dispatched - Send Carrier Rate Confirmation',
        description: `A carrier is assigned, but the Rate Confirmation hasn't been sent. Please confirm rates before pickup.`,
      };
    }

    case 'in-transit': {
      const customDocuments = documents?.filter(
        (doc: any) => doc?.documentType === ORDER_DOCUMENT_TYPE.CUSTOMS_DOCUMENT
      );

      if (
        currentLocation &&
        activeLegData?.consignee?.consigneeAddress?.countryCode !==
          activeLegData?.shipper?.shipperAddress?.countryCode &&
        !(customDocuments?.length > 0)
      ) {
        const locationUpdatedAt = moment
          .utc(currentLocation.createdAt)
          .fromNow();

        return {
          title: 'Shipment In Transit. Customs Documents Required',
          description: `Last location update was ${locationUpdatedAt} near ${currentLocation?.state}. Please upload customs documents to avoid delays.`,
        };
      }

      if (currentLocation) {
        const city = currentLocation?.city;
        const stateCode = currentLocation?.stateCode;

        const locationUpdatedAt = moment
          .utc(currentLocation.createdAt)
          .fromNow();

        const estimatedTimeToDelivery = moment
          .utc(priorityDeliveryDateTime)
          .from(moment.utc());

        return {
          title: `Shipment In Transit. Last reported near ${city}, ${stateCode}`,
          description: `Last known location updated ${locationUpdatedAt}. Estimated time to delivery is ${estimatedTimeToDelivery}.`,
        };
      }

      return {
        title: 'Shipment In Transit',
        description: 'The location status has not been updated.',
      };
    }

    case 'delivered': {
      const podDocument = documents?.find(
        (doc: any) => doc.documentType === 'POD'
      );

      const isDocuementApproved =
        podDocument?.length > 0 ? podDocument?.isApproved : false;

      const isPODUploaded = activeLegData?.isPodUploaded;
      const isPodRejected = activeLegData?.isPodRejected;

      if (isPodRejected) {
        return {
          title: 'Documents Rejected - Carrier Action Required.',
          description: `We have notified ${carrier?.name} to reupload corrected documents. The order remains on hold until new documents are submitted.`,
        };
      }

      if (isPODUploaded) {
        return {
          title: 'POD & Invoice Uploaded. Please review documents.',
          description: `${carrier?.name} uploaded the documents with no additional charges. Please review and approve.`,
        };
      }

      if (podDocument?.length > 0) {
        return {
          title: 'Shipment Delivered. Please Request And Review POD',
          description: 'Waiting for the carrier to provide POD and invoice',
        };
      }

      if (isDocuementApproved) {
        return {
          title: 'Documents Approved. Please Invoice Your Customer.',
          description:
            'All carrier documents and charges are settled. Proceed with invoicing your customer.',
        };
      }

      if (podDocument) {
        return {
          title: 'Order Delivered. Awaiting Carrier POD & Invoice.',
          description: `POD collection link was sent to ${carrier?.name} on ${podCollectionLinkSentAt}. We'll notify you once the carrier uploads their documents.`,
        };
      }

      if (activeLegData?.isPodRequestSent) {
        return {
          title: 'Order Delivered. Awaiting Carrier POD & Invoice.',
          description: `POD collection link was sent to ${carrier?.name} on ${podCollectionLinkSentAt}. We'll notify you once the carrier uploads their documents.`,
        };
      }

      return {
        title: 'Order Delivered. Collect POD & Invoice.',
        description:
          'Send a secure link to the carrier so they can upload the POD and invoice for payment processing',
      };

      return {
        title: isLastLeg
          ? 'Customer Invoiced, Awaiting Payment'
          : 'Preparing Next Delivery',
        description: isLastLeg
          ? 'Payment will be processed via QuickBooks'
          : 'The order is being prepared for the next delivery leg',
        isOrderInReview: false,
        isInvoiced: true,
      };
    }

    case 'dispute': {
      return {
        title: 'Order on Hold. Dispute In Progress.',
        description: `The carrier's invoice is being disputed. Resolve the dispute to proceed with final billing.`,
        isOrderInReview: true,
      };
    }

    case 'invoice-created':
      return {
        title: 'Documents Approved. Please Invoice Your Customer.',
        description:
          'All carrier documents and charges are settled. Proceed with invoicing your customer.',
        isInvoiced: true,
      };

    case 'invoice-sent':
      return {
        title: 'Customer Invoice Sent. Awaiting Payment.',
        description: `Invoice sent to ${customerName} on ${customerInvoiceSentAt}. Awaiting payment confirmation.`,
        isInvoiced: true,
      };

    case 'invoice-paid':
      return {
        title: 'Customer Invoice Paid. Order Completed.',
        description:
          'Payment received from Olivia Rhye on 27th Feb 2025 at 03:30 PM. This order is now completed.',
      };

    case 'claim':
      return {
        title: 'Order On Hold. Claim in Progress',
        description:
          'A claim has been filed for this shipment. Please review the claim details and determine next steps',
        isOrderInReview: true,
      };

    case 'completed':
      return {
        title: 'Order Completed. Customer Payment Received.',
        description:
          'All final billing and payment steps are complete. This order is now completed.',
        isOrderCompleted: true,
      };

    default:
      return {
        title: 'Order Created - Assign a Carrier',
        description:
          'To dispatch this order, please assign a carrier to generate the rate confirmation.',
      };
  }
};
