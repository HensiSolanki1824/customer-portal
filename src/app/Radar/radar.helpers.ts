import mapboxgl from 'mapbox-gl';
import moment from 'moment';
import { BadgeType } from 'src/interface/common';
import { convertUtcToUserTimezone } from 'src/utils/CommonFunctions';

export const NoDataFound = (status: any, activeFilter: any) => {
  const type = ['in-transit', 'delivered'].includes(status)
    ? 'shipments'
    : 'orders';

  const labels: any = {
    last_7_days: `No ${type} have been ${status} in the last 7 days`,
    last_30_days: `No ${type} have been ${status} in the last 30 days`,
    last_90_days: `No ${type} have been ${status} in the last 90 days`,
    last_year: `No ${type} have been ${status} in the last year`,
    weekly: `No ${type} have been ${status} this week`,
    monthly: `No ${type} have been ${status} this month`,
    quarterly: `No ${type} have been ${status} this quarter`,
    yearly: `No ${type} have been ${status} this year`,
    all_time: `No ${type} have been ${status} till today`,
    Today: `No ${type} have been ${status} today`,
    Yesterday: `No ${type} were ${status} yesterday`,
    Tomorrow: `No ${type} will be ${status} tomorrow`,
  };

  return labels[activeFilter] || `No Orders found`;
};

export const formatTo1PM = (dateString: string, appearance?: any) => {
  if (!dateString) return undefined;
  // Check if dateString already has a time component other than 00:00:00
  const date = moment(dateString);
  const hasTimeComponent =
    date.hours() !== 0 || date.minutes() !== 0 || date.seconds() !== 0;

  // Only set to 1 AM if no time component is present
  if (!hasTimeComponent) {
    const userTimezone = appearance?.timezone || 'UTC';
    const isTimeSet = moment(dateString).tz(userTimezone);
    isTimeSet.set({
      hour: 13,
      minute: 0,
      second: 0,
      millisecond: 0,
    });

    return isTimeSet.utc().format('YYYY-MM-DD HH:mm:ss');
  }

  return date.format('YYYY-MM-DD HH:mm:ss');
};

// Add this utility function to convert time from 24-hour to 12-hour format
export const convertTo12HourFormat = (timeStr: string) => {
  if (!timeStr) return '';

  const [hours, minutes] = timeStr.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 || 12; // Convert 0 to 12 for midnight

  return `${hour12}:${minutes.toString().padStart(2, '0')} ${period}`;
};

export const dateIsThereInDateFilter = (
  dates: (string | null)[],
  filterDate: string,
  timeZone: any
) => {
  let isDateThere = false;

  for (const date of dates) {
    if (date) {
      if (
        convertUtcToUserTimezone(date, 'YYYY-MM-DD', true, timeZone) ===
        filterDate
      ) {
        isDateThere = true;
      }
      break;
    }
  }

  return isDateThere;
};

export const checkLocationUpdate = (date: string, userTimezone: string) => {
  if (!date) {
    return '-';
  }
  const givenDate = date;
  const dateUtc = moment.utc(givenDate, 'YYYY-MM-DD HH:mm:ss');
  const nowUtc = moment.utc();
  const startOfWeekUtc = moment.utc().startOf('week');
  const endOfWeekUtc = moment.utc().endOf('week');

  const diffInMinutes = nowUtc.diff(dateUtc, 'minutes');
  const diffInHours = nowUtc.diff(dateUtc, 'hours');

  const yesterdayUtc = moment.utc().subtract(1, 'days').startOf('day');

  if (diffInMinutes < 1) {
    return 'just now';
  } else if (diffInMinutes < 60) {
    return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
  } else if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
  } else if (dateUtc.isSame(yesterdayUtc, 'day')) {
    return `yesterday at ${convertUtcToUserTimezone(
      date,
      'h:mmA',
      true,
      userTimezone
    )}`;
  } else if (dateUtc.isBetween(startOfWeekUtc, endOfWeekUtc, null, '[]')) {
    return `${convertUtcToUserTimezone(
      date,
      'dddd [at] h:mmA',
      true,
      userTimezone
    )}`;
  } else {
    return `${convertUtcToUserTimezone(
      date,
      'MMMM Do YYYY [at] h:mmA',
      true,
      userTimezone
    )}`;
  }
};

export async function calculatePredictiveIndexWithMapBox(params: {
  pickupTime: string | null;
  deliveryTime: string | null;
  currentLocation: {
    latitude: number;
    longitude: number;
    timestamp: string;
  };
  totalDistance: number; // in km
  updateLocationToDestinationDistance: number; // in km
}) {
  const {
    pickupTime,
    deliveryTime,
    currentLocation,
    totalDistance,
    updateLocationToDestinationDistance,
  } = params;
  // Set Mapbox access token
  mapboxgl.accessToken = window?.MAPBOX_ACCESSTOKEN!;

  // 1. Calculate Total Available Time
  const pickup = new Date(pickupTime || '');
  const delivery = new Date(deliveryTime || '');

  const totalAvailableTimeMs = delivery.getTime() - pickup.getTime();
  const totalAvailableTimeHours = totalAvailableTimeMs / (1000 * 60 * 60);
  let distanceFromOrigin = totalDistance - updateLocationToDestinationDistance;
  let progressBarPercentage = 0;

  try {
    // 2. Calculate progress percentage based on actual route distance
    const currentTime = new Date(currentLocation.timestamp);
    const elapsedTimeMs = currentTime.getTime() - pickup.getTime();
    const elapsedTimeHours = elapsedTimeMs / (1000 * 60 * 60);

    const progressPercentage = Math.min(
      (distanceFromOrigin / totalDistance) * 100,
      100
    );

    if (progressPercentage <= 0) {
      progressBarPercentage = 0;
    } else if (progressPercentage >= 100) {
      progressBarPercentage = 100;
    } else {
      progressBarPercentage = Math.round(progressPercentage);
    }

    // 3. Calculate expected vs actual time progress
    const expectedTimeForProgress =
      (progressPercentage / 100) * totalAvailableTimeHours;
    const actualDelay = elapsedTimeHours - expectedTimeForProgress;
    // 4. Calculate cumulative delay
    const cumulativeDelayHours = Math.max(0, actualDelay);
    // 5. Determine status based on delay percentage
    const delayPercentage =
      (cumulativeDelayHours / totalAvailableTimeHours) * 100;
    let status: 'On Track' | 'At Risk' | 'Delayed' | 'Critical Delay';
    let dbStatus: 'on_track' | 'at_risk' | 'delayed' | 'critical_delay';

    if (delayPercentage < 10) {
      status = 'On Track';
      dbStatus = 'on_track';
    } else if (delayPercentage < 20) {
      status = 'At Risk';
      dbStatus = 'at_risk';
    } else if (delayPercentage < 40) {
      status = 'Delayed';
      dbStatus = 'delayed';
    } else {
      status = 'Critical Delay';
      dbStatus = 'critical_delay';
    }

    // Return the result
    return {
      status,
      dbStatus,
      progressBarPercentage,
    };
  } catch (error: any) {
    return null;
  }
}

export const mileToKm = (miles: number) => miles * 1.60934;

export const getBadgeType = (status: any) => {
  let type: BadgeType = 'success';

  if (status === 'draft' || status === 'cancelled' || status === 'dispatched') {
    type = 'pink';
  } else if (status === 'booked' || status === 'delivered') {
    type = 'lightblue';
  } else if (status === 'in-transit' || status === 'booking_failed') {
    type = 'error';
  } else if (status === 'completed') {
    type = 'gray';
  } else {
    type = 'red';
  }

  return type;
};
