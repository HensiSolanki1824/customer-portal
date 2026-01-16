import moment from 'moment';

import { IShipperConsigneeDetailsFormData } from './ShipperConsigneeDetails.interface';

export const buildShipperConsigneeDetails = (
  formData: IShipperConsigneeDetailsFormData,
  isShipper: boolean
) => {
  const {
    id,
    companyName,
    shipperAddress,
    contactId,
    contactName,
    phoneNumber,
    email,
    startDateTime,
    endDateTime,
    isWindow,
    shipperPickupAppointmentStatus,
    carrierPickupAppointmentStatus,
    expectedPickupTime,
    pickupInstruction,
    deliveryInstruction,
  } = formData;

  const shipperDetails = {
    shipperId: id,
    shipperCompanyName: companyName,
    shipperFullAddress: shipperAddress?.fullAddress,
    shipperAddress1: shipperAddress?.address1,
    shipperStreetNumber: shipperAddress?.streetNumber,
    shipperCity: shipperAddress?.city,
    shipperState: shipperAddress?.state,
    shipperStateCode: shipperAddress?.stateCode,
    shipperCountry: shipperAddress?.country,
    shipperCountryCode: shipperAddress?.countryCode,
    shipperPostal: shipperAddress?.postal,
    shipperLatitude: shipperAddress?.latitude,
    shipperLongitude: shipperAddress?.longitude,
    shipperTimeZone: shipperAddress?.timezone,
    shipperContactId: contactId,
    shipperContactName: contactName,
    shipperContactNumber: phoneNumber,
    shipperEmail: email,
    startDateTime: startDateTime,
    endDateTime: endDateTime,
    isWindow: isWindow,
    isAppointment: true,
    timezone: shipperAddress?.timezone,
    shipperAppointmentStatus: shipperPickupAppointmentStatus,
    carrierAppointmentStatus: carrierPickupAppointmentStatus,
    expectedPickupTime: expectedPickupTime,
    pickupInstruction: pickupInstruction || '',
  };

  const consigneeDetails = {
    consigneeId: id,
    consigneeCompanyName: companyName,
    consigneeFullAddress: shipperAddress?.fullAddress,
    consigneeAddress1: shipperAddress?.address1,
    consigneeStreetNumber: shipperAddress?.streetNumber,
    consigneeCity: shipperAddress?.city,
    consigneeState: shipperAddress?.state,
    consigneeStateCode: shipperAddress?.stateCode,
    consigneeCountry: shipperAddress?.country,
    consigneeCountryCode: shipperAddress?.countryCode,
    consigneePostal: shipperAddress?.postal,
    consigneeLatitude: shipperAddress?.latitude,
    consigneeLongitude: shipperAddress?.longitude,
    consigneeTimeZone: shipperAddress?.timezone,
    consigneeContactId: contactId,
    consigneeContactName: contactName,
    consigneeContactNumber: phoneNumber,
    consigneeEmail: email,
    startDateTime: startDateTime,
    endDateTime: endDateTime,
    isWindow: isWindow,
    isAppointment: true,
    timezone: shipperAddress?.timezone,
    consigneeAppointmentStatus: shipperPickupAppointmentStatus,
    carrierAppointmentStatus: carrierPickupAppointmentStatus,
    expectedPickupTime: expectedPickupTime,
    deliveryInstruction: deliveryInstruction || '',
  };

  return isShipper ? shipperDetails : consigneeDetails;
};

export const preparePayloadForReduxStore = (
  formData: IShipperConsigneeDetailsFormData
) => {
  const startDateTimeShipperPayload =
    formData?.expectedPickupTime && formData?.shipperAddress?.timezone
      ? moment
          .tz(
            `${formData?.expectedPickupTime} ${formData?.startDateTime}`,
            'YYYY-MM-DD HH:mm',
            formData?.shipperAddress?.timezone
          )
          .utc()
          .format('YYYY-MM-DD HH:mm:ss')
      : '';
  const endDateTimeShipperPayload =
    formData?.expectedPickupTime && formData?.shipperAddress?.timezone
      ? moment
          .tz(
            `${formData?.expectedPickupTime} ${formData?.endDateTime}`,
            'YYYY-MM-DD HH:mm',
            formData?.shipperAddress?.timezone
          )
          .utc()
          .format('YYYY-MM-DD HH:mm:ss')
      : '';

  const startDateTimeConsigneePayload =
    formData?.expectedPickupTime && formData?.shipperAddress?.timezone
      ? moment
          .tz(
            `${formData?.expectedPickupTime} ${formData?.startDateTime}`,
            'YYYY-MM-DD HH:mm',
            formData?.shipperAddress?.timezone
          )
          .utc()
          .format('YYYY-MM-DD HH:mm:ss')
      : '';
  const endDateTimeConsigneePayload =
    formData?.expectedPickupTime && formData?.shipperAddress?.timezone
      ? moment
          .tz(
            `${formData?.expectedPickupTime} ${formData?.endDateTime}`,
            'YYYY-MM-DD HH:mm',
            formData?.shipperAddress?.timezone
          )
          .utc()
          .format('YYYY-MM-DD HH:mm:ss')
      : '';

  const shipperDetails = {
    ...buildShipperConsigneeDetails(formData, true),
    startDateTime: startDateTimeShipperPayload,
    endDateTime: formData?.isWindow ? endDateTimeShipperPayload : undefined,
  };

  const consigneeDetails = {
    ...buildShipperConsigneeDetails(formData, false),
    startDateTime: startDateTimeConsigneePayload,
    endDateTime: formData?.isWindow ? endDateTimeConsigneePayload : undefined,
  };

  return {
    shipperDetails,
    consigneeDetails,
  };
};
