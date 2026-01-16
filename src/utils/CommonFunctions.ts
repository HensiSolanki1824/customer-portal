import { parsePhoneNumber } from 'libphonenumber-js';
import _ from 'lodash';
import moment from 'moment';
import 'moment-timezone';
import { get } from 'node-emoji';
import { TIMEZONE, USER_ROLE } from 'src/constants/common';
import { URLs } from 'src/constants/url';
import { BadgeType } from 'src/interface/common';
import { logError } from 'src/services/LoggingService';
import { downloadGCSPdf } from 'src/services/QuoteService';

import defaultImage from '../assets/img/default-image.jpg';
import { MEASUREMENT } from '../constants/common';

const defaultScriptId = 'google-maps-script';

// Deprecated: Use appearance parameter in functions instead of calling this hook
// This function violates Rules of Hooks when called from utility functions
export const GetAppearance = () => {
  const appearance = TIMEZONE;

  return { timezone: appearance };
};

export const preventEnterSubmit = (keyEvent: any) => {
  if ((keyEvent.charCode || keyEvent.keyCode) === 13) {
    keyEvent.preventDefault();
  }
};

export const findServiceTypeIdBySlug = (
  serviceData: any[],
  slug: string
): string | undefined => serviceData.find((val: any) => val.slug === slug)?.id;

export const getFormattedDateIgnoringTime = (
  date: any,
  format = 'MMMM Do, YYYY',
  showTodayWithDate = true,
  isTodayTomorrowOnly = false,
  ignoreDefaultDayFormat = false
) => {
  if (!date) {
    return '';
  }

  const dateValue =
    typeof date === 'string'
      ? date?.split('T')[0]
      : `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

  const appearance = GetAppearance();
  const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const timezone = appearance?.timezone || browserTimezone || 'UTC';

  const momentDate = moment(dateValue);

  if (showTodayWithDate) {
    const selectedDateString = momentDate.format('YYYY-MM-DD');

    // Safely get timezone-aware moment objects with fallback
    let todayMoment: moment.Moment;
    let yesterdayMoment: moment.Moment;
    let tomorrowMoment: moment.Moment;

    try {
      // Use moment.tz static method if available, otherwise fallback to instance method
      const momentTz = (moment as any).tz;

      if (typeof momentTz === 'function') {
        todayMoment = momentTz(timezone).startOf('day');
        yesterdayMoment = momentTz(timezone).subtract(1, 'days').startOf('day');
        tomorrowMoment = momentTz(timezone).add(1, 'days').startOf('day');
      } else if (typeof moment().tz === 'function') {
        todayMoment = moment().tz(timezone).startOf('day');
        yesterdayMoment = moment()
          .tz(timezone)
          .subtract(1, 'days')
          .startOf('day');
        tomorrowMoment = moment().tz(timezone).add(1, 'days').startOf('day');
      } else {
        // Fallback to regular moment if timezone plugin not available
        todayMoment = moment().startOf('day');
        yesterdayMoment = moment().subtract(1, 'days').startOf('day');
        tomorrowMoment = moment().add(1, 'days').startOf('day');
      }
    } catch (error) {
      // If timezone is invalid, fallback to regular moment
      todayMoment = moment().startOf('day');
      yesterdayMoment = moment().subtract(1, 'days').startOf('day');
      tomorrowMoment = moment().add(1, 'days').startOf('day');
    }

    const todayString = todayMoment.format('YYYY-MM-DD');
    const yesterdayString = yesterdayMoment.format('YYYY-MM-DD');
    const tomorrowString = tomorrowMoment.format('YYYY-MM-DD');

    const currentDate = moment(selectedDateString);
    const today = moment(todayString);
    const yesterday = moment(yesterdayString);
    const tomorrow = moment(tomorrowString);

    if (currentDate.isSame(today, 'day')) {
      return isTodayTomorrowOnly
        ? 'Today'
        : `Today, ${momentDate.format(format)}`;
    } else if (currentDate.isSame(yesterday, 'day')) {
      return isTodayTomorrowOnly
        ? 'Yesterday'
        : `Yesterday, ${momentDate.format(format)}`;
    } else if (currentDate.isSame(tomorrow, 'day')) {
      return isTodayTomorrowOnly
        ? 'Tomorrow'
        : `Tomorrow, ${momentDate.format(format)}`;
    } else {
      if (ignoreDefaultDayFormat) {
        return momentDate.format(format);
      } else {
        return momentDate.format(`dddd, ${format}`);
      }
    }
  }

  return momentDate.format(format);
};

export const tempCalculateReminderDateTime = (dateString: string): string => {
  const tempDate = new Date(dateString);
  const formattedDate = `${tempDate.getFullYear()}-${String(
    tempDate.getMonth() + 1
  ).padStart(2, '0')}-${String(tempDate.getDate()).padStart(2, '0')}`;

  return formattedDate;
};

export const getOS = () => {
  const userAgent = window.navigator.userAgent;
  const platform = window.navigator.platform;
  const macosPlatforms = ['Macintosh', 'MacIntel', 'MacPPC', 'Mac68K'];
  const windowsPlatforms = ['Win32', 'Win64', 'Windows', 'WinCE'];
  const iosPlatforms = ['iPhone', 'iPad', 'iPod'];

  if (macosPlatforms.indexOf(platform) !== -1) {
    return 'Mac OS';
  } else if (iosPlatforms.indexOf(platform) !== -1) {
    return 'iOS';
  } else if (windowsPlatforms.indexOf(platform) !== -1) {
    return 'Windows';
  } else if (/Android/.test(userAgent)) {
    return 'Android';
  } else if (/Linux/.test(platform)) {
    return 'Linux';
  }

  return 'Unknown';
};

export const getSelectBoxOptions = (
  data: Array<any>,
  value: string = 'id',
  label: string = 'name',
  isImage: boolean = false,
  imageUrl: string = 'imageUrl',
  image: string = 'image',
  members: string = 'members',
  secondLabel: any = null,
  isSort: boolean = false,
  defaultImg: any = null,
  fallbackLabel: string = ''
) => {
  if (!Array.isArray(data)) {
    data = [data];
  }

  if (isSort) {
    data.sort((a, b) => {
      const aLabel = a[label] || '';
      const bLabel = b[label] || '';

      return aLabel.localeCompare(bLabel);
    });
  }

  return data.map((dataItem: any) => {
    const primaryLabel = dataItem[label] || '';
    const secondary = secondLabel ? dataItem[secondLabel] || '' : '';
    const combinedLabel = `${primaryLabel} ${secondary}`.trim();
    const displayLabel =
      combinedLabel || (fallbackLabel ? dataItem[fallbackLabel] || '' : '');

    return {
      value: dataItem[value],
      label: displayLabel,
      members: dataItem[members],
      image: isImage
        ? dataItem[image]
          ? dataItem[imageUrl] !== null
            ? dataItem[imageUrl] + dataItem[image]
            : dataItem[image]
          : defaultImg
        : defaultImg,
      isImage: isImage,
    };
  });
};

export const getShortName = (name: string = '') => {
  const shortName = name
    .split(' ')
    .map((word) => word.charAt(0))
    .slice(0, 2)
    .join('');

  return shortName;
};

export const onError = (event: any) => {
  event.target.src = defaultImage;
};

export const stringWithDot = (stringToBeCut: string, length = 7) =>
  stringToBeCut.length > length
    ? `${stringToBeCut.substring(0, length - 3)}...`
    : stringToBeCut;

export const capitalizeFirstLetterAndDash = (str: string) => {
  const words = str?.split('-');
  const capitalizedWords = words.map(
    (word) => word.charAt(0).toUpperCase() + word.slice(1)
  );
  const result = capitalizedWords.join('-');

  return result;
};

export const capitalizeFirstLetterSpace = (str: string) => {
  const words = str?.split(' ');
  const capitalizedWords = words.map(
    (word) => word.charAt(0).toUpperCase() + word.slice(1)
  );
  const result = capitalizedWords.join(' ');

  return result;
};

export const fileToBase64 = (file: File): Promise<string> =>
  new Promise<string>((resolve, reject) => {
    if (!file) {
      reject(new Error('No file provided'));

      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = () => {
      const base64String = reader.result?.toString()?.split(',')[1];

      if (base64String) {
        resolve(base64String);
      } else {
        reject(new Error('Failed to convert file to base64'));
      }
    };

    reader.onerror = (error) => {
      reject(error);
    };
  });

export const getFormattedNumber = (
  number: any,
  isDecimal: boolean = true,
  isDisplayDollar = false,
  isParseInt = false
) => {
  var options: Intl.NumberFormatOptions = {};

  if (isDecimal) {
    options = Number.isInteger(number)
      ? { minimumFractionDigits: 0, maximumFractionDigits: 0 }
      : { minimumFractionDigits: 2, maximumFractionDigits: 2 };
  }

  if (isParseInt) {
    number = parseInt(number);
  }
  const formattedNumber = new Intl.NumberFormat('en-US', options).format(
    number
  );

  if (isDisplayDollar) {
    if (number >= 0) {
      return formattedNumber;
    } else {
      return `-$${formattedNumber.replace('-', '')}`;
    }
  }

  return formattedNumber;
};

export const createDateWithoutTimezoneConversion = (inputDate: Date | any) => {
  if (!inputDate) return undefined;

  // Check if it's a moment object
  if (
    inputDate._isAMomentObject ||
    (inputDate.year && typeof inputDate.year === 'function')
  ) {
    return new Date(
      inputDate.year(),
      inputDate.month(),
      inputDate.date(),
      0,
      0,
      0,
      0
    );
  }

  // Check if it's a Date object
  if (inputDate instanceof Date && !isNaN(inputDate.getTime())) {
    return new Date(
      inputDate.getFullYear(),
      inputDate.getMonth(),
      inputDate.getDate(),
      0,
      0,
      0,
      0
    );
  }

  return undefined;
};

export const formatBigNumberToAbbreviation = (num: number) => {
  if (Math.abs(num) >= 1.0e9) {
    return `${(num / 1.0e9).toFixed(2).replace(/\.?0+$/, '')}B`;
  } else if (Math.abs(num) >= 1.0e6) {
    return `${(num / 1.0e6).toFixed(2).replace(/\.?0+$/, '')}M`;
  } else if (Math.abs(num) >= 1.0e3) {
    return `${(num / 1.0e3).toFixed(1).replace(/\.?0+$/, '')}K`;
  } else {
    return num.toString();
  }
};

export const DateFormat = (val: any) => {
  let formattedDate = '';

  if (val) {
    const date = new Date(val);
    formattedDate = date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    });
  }

  return formattedDate;
};

export const getDateRange = (
  appearance: any,
  range: any,
  allTimeStartDate?: any
) => {
  switch (range) {
    case 'last_7_days':
      return {
        start: moment().subtract(6, 'days').toDate(),
        end: moment().toDate(),
      };
    case 'last_30_days':
      return {
        start: moment().subtract(29, 'days').toDate(),
        end: moment().toDate(),
      };
    case 'last_90_days':
      return {
        start: moment().subtract(89, 'days').toDate(),
        end: moment().toDate(),
      };
    case 'last_year':
      return {
        start: moment().subtract(1, 'year').toDate(),
        end: moment().toDate(),
      };

    case 'monthly': {
      const today = moment().tz(appearance.timezone);

      return {
        start: today
          .clone()
          .startOf('month')
          .set({
            hour: today.hour(),
            minute: today.minute(),
            second: today.second(),
            millisecond: today.millisecond(),
          })
          .toDate(),
        end: today
          .clone()
          .endOf('month')
          .set({
            hour: today.hour(),
            minute: today.minute(),
            second: today.second(),
            millisecond: today.millisecond(),
          })
          .toDate(),
      };
    }

    case 'weekly': {
      const today = moment().tz(appearance.timezone);

      return {
        start: today
          .clone()
          .isoWeekday(0)
          .set({
            hour: today.hour(),
            minute: today.minute(),
            second: today.second(),
            millisecond: today.millisecond(),
          })
          .toDate(),
        end: today
          .clone()
          .isoWeekday(6)
          .set({
            hour: today.hour(),
            minute: today.minute(),
            second: today.second(),
            millisecond: today.millisecond(),
          })
          .toDate(),
      };
    }

    case 'quarterly': {
      const today = moment().tz(appearance.timezone);

      return {
        start: today
          .clone()
          .startOf('quarter')
          .set({
            hour: today.hour(),
            minute: today.minute(),
            second: today.second(),
            millisecond: today.millisecond(),
          })
          .toDate(),
        end: today
          .clone()
          .endOf('quarter')
          .set({
            hour: today.hour(),
            minute: today.minute(),
            second: today.second(),
            millisecond: today.millisecond(),
          })
          .toDate(),
      };
    }

    case 'yearly': {
      const today = moment().tz(appearance.timezone);

      return {
        start: today
          .clone()
          .startOf('year')
          .set({
            hour: today.hour(),
            minute: today.minute(),
            second: today.second(),
            millisecond: today.millisecond(),
          })
          .toDate(),
        end: today
          .clone()
          .endOf('year')
          .set({
            hour: today.hour(),
            minute: today.minute(),
            second: today.second(),
            millisecond: today.millisecond(),
          })
          .toDate(),
      };
    }
    case 'daily':
      return {
        start: moment().toDate(),
        end: moment().toDate(),
      };

    case 'all_time': {
      const today = moment().tz(appearance.timezone);

      return {
        start: moment(allTimeStartDate, 'YYYY-MM-DD')
          .tz(appearance.timezone)
          .set({
            hour: today.hour(),
            minute: today.minute(),
            second: today.second(),
            millisecond: today.millisecond(),
          })
          .toDate(),

        end: today
          .clone()
          .set({
            hour: today.hour(),
            minute: today.minute(),
            second: today.second(),
            millisecond: today.millisecond(),
          })
          .toDate(),
      };
    }
    default:
      return {};
  }
};

export const dateToDayAndTime = (dateString: any) => {
  const date = new Date(dateString);

  // const options = { weekday: "long", hour: "2-digit", minute: "2-digit" };
  return date.toLocaleString('en-US', {
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const calculateNiceMaximum = (maxDataValue: any, tickAmount: any) => {
  let rawStep = maxDataValue / tickAmount;
  let magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  let normalizedStep = rawStep / magnitude;

  let adjustedStep;

  if (normalizedStep <= 1) {
    adjustedStep = 1;
  } else if (normalizedStep <= 2) {
    adjustedStep = 2;
  } else if (normalizedStep <= 5) {
    adjustedStep = 5;
  } else {
    adjustedStep = 10;
  }

  let customMax =
    Math.ceil(maxDataValue / (magnitude * adjustedStep)) *
    (magnitude * adjustedStep);
  customMax = Math.max(customMax, maxDataValue);

  return customMax;
};

export const TimeConverter = (inputDateTime: any, appearance?: any) => {
  const momentDateTime = moment
    .utc(inputDateTime)
    .tz(appearance?.timezone ?? TIMEZONE);

  return momentDateTime.format('dddd hh:mm A');
};

export const getDateWithSuffixFormat = (date: string) => {
  const day = moment.utc(date, 'MMM Do YYYY').date();

  const suffixRegex = /(\d+)(st|nd|rd|th)/;

  const formattedDate = date.replace(suffixRegex, (match, p1, p2) => {
    if (day >= 11 && day <= 13) {
      return `${p1}<sup>th</sup>`;
    } else {
      switch (p2) {
        case 'st':
          return `${p1}<sup>st</sup>`;
        case 'nd':
          return `${p1}<sup>nd</sup>`;
        case 'rd':
          return `${p1}<sup>rd</sup>`;
        default:
          return `${p1}<sup>th</sup>`;
      }
    }
  });

  return formattedDate;
};

export const getFormattedDate = (
  date: any,
  format = 'MMMM Do, YYYY',
  isTimeDisplay = false,
  convertTimezone = false,
  appearance?: any
) => {
  const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  // const momentDate = moment.utc(date).tz(browserTimezone);
  let momentDate = moment(date);

  if (convertTimezone) {
    momentDate = moment.utc(date).tz(appearance?.timezone ?? browserTimezone);
  }
  const today = moment().startOf('day');
  const yesterday = moment().subtract(1, 'days').startOf('day');
  const tomorrow = moment().add(1, 'days').startOf('day');

  if (momentDate.isSame(today, 'day')) {
    if (!isTimeDisplay) return `Today `;
    else return `Today, ${momentDate.format('hh:mm A')}`;
  } else if (momentDate.isSame(yesterday, 'day')) {
    if (!isTimeDisplay) return `Yesterday`;
    else return `Yesterday, ${momentDate.format('hh:mm A')}`;
  } else if (momentDate.isSame(tomorrow, 'day')) {
    if (!isTimeDisplay) return `Tomorrow`;
    else return `Tomorrow, ${momentDate.format('hh:mm A')}`;
  } else {
    return momentDate.format(format);
  }
};

export const getLabelByValue = (value: any, arr?: any) => {
  const obj: any = arr ?? MEASUREMENT;

  for (const key in obj) {
    if (obj[key].value === value) {
      return obj[key].label;
    }
  }

  return null;
};

export const capitalizeFirstLetter = (str: string) => {
  if (str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  return str;
};

export const isValidJSON = (str: any) => {
  try {
    JSON.parse(str);

    return true;
  } catch (e) {
    return false;
  }
};

export const customFromNow = (date: any) => {
  const dateTime = moment.utc(date);
  const duration = moment.duration(moment().diff(moment(dateTime)));

  const years = duration.years();
  const months = duration.months();
  const days = duration.days();
  const hours = duration.hours();
  const minutes = duration.minutes();
  const seconds = duration.seconds();

  let result = '';

  if (years > 0) {
    result = `${years}y ago`;
  } else if (months > 0) {
    result = `${months}mo ago`;
  } else if (days > 0) {
    result = `${days}d ago`;
  } else if (hours > 0) {
    result = `${hours}h ago`;
  } else if (minutes > 0) {
    result = `${minutes}m ago`;
  } else {
    result = `${seconds}s ago`;
  }

  return result.trim();
};

export const getTimeDifference = (givenDate: any) => {
  const now = new Date() as any;
  const pastDate = new Date(givenDate) as any;
  const differenceInMs = now - pastDate;

  const differenceInSeconds = Math.floor(differenceInMs / 1000);
  const differenceInMinutes = Math.floor(differenceInSeconds / 60);
  const differenceInHours = Math.floor(differenceInMinutes / 60);

  const years = Math.floor(differenceInHours / (24 * 365));
  const months = Math.floor(differenceInHours / (24 * 30)) % 12;
  const days = Math.floor(differenceInHours / 24) % 30;
  const hours = differenceInHours % 24;
  const minutes = differenceInMinutes % 60;
  const seconds = differenceInSeconds % 60;

  return { years, months, days, hours, differenceInHours, minutes, seconds };
};

export const downloadPdf = (url: string, name: string = 'invoice.pdf') => {
  downloadGCSPdf(url)
    .then((response: any) => {
      const blob = new Blob([response.data]);
      const pdfUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = pdfUrl;
      link.target = '_blank';
      link.download = name;
      link.dispatchEvent(new MouseEvent('click'));
      link.remove();
      URL.revokeObjectURL(pdfUrl);
    })
    .catch(console.error);
};

export const convertToGBMBKB = (val: any) => {
  const input = parseFloat(val);
  const gb = 1024 * 1024 * 1024;
  const mb = 1024 * 1024;
  const kb = 1024;
  var convertedVal: any = 0;

  if (input > gb) {
    convertedVal = `${Math.round(val / gb)} GB`;
  } else if (input > mb && input < gb) {
    convertedVal = `${Math.round(val / mb)} MB`;
  } else if (input > kb && input < mb) {
    convertedVal = `${Math.round(val / kb)} KB`;
  } else if (input < kb) {
    convertedVal = `${Math.round(input)} Bytes`;
  }

  return convertedVal;
};

export const convertBase64ToFile = (appLogoImage: any) => {
  try {
    const imageExtension = appLogoImage.substring(
      appLogoImage.indexOf('/') + 1,
      appLogoImage.indexOf(';base64')
    );

    const currentTimestamp = Date.now();
    const randomNum = Math.floor(1000000000 + Math.random() * 9000000000);
    const filename = `${currentTimestamp}_${randomNum}.${imageExtension}`;

    const base64Data = appLogoImage.replace(/^data:[^;]+;base64,/, '');

    const uint8Array = Uint8Array.from(atob(base64Data), (c) =>
      c.charCodeAt(0)
    );

    const blob = new Blob([uint8Array], {
      type: 'application/octet-stream',
    });

    const convertedFile = new File([blob], filename, {
      type: 'application/octet-stream',
    });

    return {
      convertedFile: convertedFile,
      filename: filename,
    };
  } catch (error: any) {
    logError(error, {
      errorMessage: error?.message || 'Error converting base64 to file',
      errorLocation: 'convertBase64ToFile',
      storeInDatabase: true,
      logToConsole: true,
    });
  }
};

export const getCountryName = (countryCode: any, locale = 'en') => {
  try {
    const regionNames = new Intl.DisplayNames([locale], { type: 'region' });

    return regionNames.of(countryCode) || 'Unknown Country';
  } catch (error) {
    return 'Invalid Country Code';
  }
};

export const getCountryFlag = (countryCode: any) => {
  if (!countryCode) return '';

  return String.fromCodePoint(
    ...[...countryCode.toUpperCase()].map((char) => 127397 + char.charCodeAt())
  );
};

export const formatDateWithRelative = (date: Date | null) => {
  if (!date) return '';

  const today = moment();
  console.log('🚀 ~ formatDateWithRelative ~ today:', today, new Date());
  const dateToCheck = moment(date);
  const tomorrow = moment().add(1, 'day');
  const yesterday = moment().subtract(1, 'day');

  if (dateToCheck.isSame(today)) {
    return `Today, ${moment(date).format('MMMM Do, YYYY')}`;
  } else if (dateToCheck.isSame(tomorrow)) {
    return `Tomorrow, ${moment(date).format('MMMM Do, YYYY')}`;
  } else if (dateToCheck.isSame(yesterday)) {
    return `Yesterday, ${moment(date).format('MMMM Do, YYYY')}`;
  }

  return moment(date).format('dddd, MMMM Do, YYYY');
};

const getOrdinalSuffix = (day: number) => {
  if (day > 3 && day < 21) return 'th'; // 4-20th

  switch (day % 10) {
    case 1:
      return 'st';
    case 2:
      return 'nd';
    case 3:
      return 'rd';
    default:
      return 'th';
  }
};

// Function to format the date
export const formatDate = (date: string | moment.Moment) => {
  const momentDate = moment.isMoment(date) ? date : moment(date);
  const day = momentDate.date(); // Get the day of the month (e.g., 1, 2, 3, etc.)
  const ordinalSuffix = getOrdinalSuffix(day);

  // Check if the date is today
  if (momentDate.isSame(moment(), 'day')) {
    return `Today, ${momentDate.format(
      'MMMM'
    )} ${day}<sup>${ordinalSuffix}</sup>, ${momentDate.format('YYYY')}`;
  }

  // Check if the date is yesterday
  if (momentDate.isSame(moment().subtract(1, 'days'), 'day')) {
    return `Yesterday, ${momentDate.format(
      'MMMM'
    )} ${day}<sup>${ordinalSuffix}</sup>, ${momentDate.format('YYYY')}`;
  }

  if (momentDate.isSame(moment().add(1, 'days'), 'day')) {
    return `Tomorrow, ${momentDate.format(
      'MMMM'
    )} ${day}<sup>${ordinalSuffix}</sup>, ${momentDate.format('YYYY')}`;
  }

  // Otherwise, return a formatted date (weekday, month day, year)
  return `${momentDate.format('dddd')}, ${momentDate.format(
    'MMMM'
  )} ${day}<sup>${ordinalSuffix}</sup>, ${momentDate.format('YYYY')}`;
};

export const getUserAccountTypeColor = (accountType: string) => {
  if (accountType === USER_ROLE.ADMIN) {
    return 'success';
  } else if (accountType === USER_ROLE.USER) {
    return 'purple';
  }
};

export const checkFileTypeValidation = (
  uploadedFile: any,
  type: string[] = ['image/svg+xml', 'image/png', 'image/jpeg']
) => {
  const validType = type;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const validationResults = _.map(uploadedFile, (file: File) => {
    if (!validType.includes(file.type)) {
      return {
        result: false,
        message: 'Invalid file format. Please upload a valid image file.',
      };
    } else {
      return { result: true, message: '' };
    }
  });

  return validationResults;
};

export const loadGoogleMapsScript = (
  googleKey: string,
  scriptId: any = defaultScriptId
) => {
  if (document.getElementById(scriptId)) {
    return;
  }

  if (window.google?.maps?.places) {
    if (typeof window.initMap === 'function') {
      window.initMap();
    }

    return;
  }

  if (!window.initMap) {
    window.initMap = function () {
      console.log('Maps initialization from utility function');
    };
  }

  const script = document.createElement('script');
  script.id = scriptId;
  script.src = `${URLs.GOOGLE_MAP_API}/js?key=${googleKey}&libraries=places,visualization&callback=initMap`;
  script.async = true;
  script.defer = true;

  script.onerror = function () {
    console.error('Failed to load Google Maps script');
  };

  document.head.appendChild(script);
};

export const getBadgeTypeByMinutes = (
  date: string
): { type: BadgeType; clockType: string } => {
  const elapsedMinutes = moment().diff(moment.utc(date), 'minutes');

  if (elapsedMinutes <= 30) {
    return { type: 'success', clockType: 'text-success500' };
  } else if (elapsedMinutes > 30 && elapsedMinutes <= 120) {
    return { type: 'yellow', clockType: 'text-orange500' };
  } else {
    return { type: 'red', clockType: 'text-red500' };
  }
};

export const currentDateToDifference = (
  date: any,
  diffIn: 'seconds' | 'minutes' | 'hours' | 'days' = 'seconds',
  isDiffFromCurrent = true
): any => {
  if (!date) {
    return '-';
  }

  const now = moment().utc();
  const lastUpdate = moment.utc(date);
  let difference;

  if (isDiffFromCurrent) {
    difference = now.diff(lastUpdate, `${diffIn}`);
  } else {
    difference = lastUpdate.diff(now, `${diffIn}`);
  }

  return difference;
};

export const formatAddress = (address: string | false) => {
  if (typeof address === 'string') {
    address = address.replace(/Ã©/g, 'é');
    address = address.replace(/Ã‰/g, 'É');
    address = address.replace(/%/g, '');
    address = address.replace(/Ã /g, 'à');
    address = address.replace(/Ã¨/g, 'è');
    address = address.replace(/Ã¬/g, 'ì');
    address = address.replace(/Ã²/g, 'ò');
    address = address.replace(/Ã¹/g, 'ù');
    address = address.replace(/Ã‚/g, 'Â');
    address = address.replace(/Ã‹/g, 'Ë');
    address = address.replace(/ÃŠ/g, 'Ê');
    address = address.replace(/Ã‹/g, 'Ë');
    address = address.replace(/Ã¯/g, 'ï');
    address = address.replace(/Ã´/g, 'ô');
    address = address.replace(/Ã¶/g, 'ö');
    address = address.replace(/Ã»/g, 'û');
    address = address.replace(/Ã¼/g, 'ü');
    address = address.replace(/Ã§Ã /g, 'ç');
    address = address.replace(/ÃŸ/g, 'ß');
    address = address.replace(/Ã¦/g, 'æ');
    address = address.replace(/Ã¸/g, 'ø');
    address = address.replace(/Ã¥/g, 'å');
    address = address.replace(/Ã¢/g, 'â');
    address = address.replace(/Ã‘/g, 'Ñ');
    address = address.replace(/Ã¡/g, 'á');
    address = address.replace(/Ã³/g, 'ó');

    return address;
  }

  return address;
};

export const formatLastUpdate = (dateRaw: any): string => {
  const now = moment();
  const date = moment(dateRaw);
  const diffMs = now.diff(date); // Difference in milliseconds

  // Ensure difference is non-negative (handle future dates by showing absolute format)
  if (diffMs < 0) {
    // Format: 29th Apr 2025 10:28 AM
    return date.format('Do MMM YYYY h:mm A');
  }

  const diffDays = now.diff(date, 'days');

  // If 3 days or older, use absolute format
  if (diffDays >= 3) {
    // Format: 29th Apr 2025 10:28 AM
    return date.format('Do MMM YYYY h:mm A');
  }

  // --- Custom Relative Formatting Logic ---

  // Calculate precise differences using moment's duration
  const duration = moment.duration(diffMs);
  const days = Math.floor(duration.asDays()); // Whole days
  const hours = Math.floor(duration.asHours()) % 24; // Hours within the day
  const minutes = Math.floor(duration.asMinutes()) % 60; // Minutes within the hour

  if (days > 0) {
    if (hours > 0) {
      // e.g., "1 day 3 hours ago", "2 days 5 hours ago"
      return `${days} day${days > 1 ? 's' : ''} ${hours} hour${
        hours > 1 ? 's' : ''
      } ago`;
    } else {
      // e.g., "1 day ago", "2 days ago"
      return `${days} day${days > 1 ? 's' : ''} ago`;
    }
  }

  // Use total hours if no days
  const totalHours = Math.floor(duration.asHours());

  if (totalHours > 0) {
    if (minutes > 0) {
      // e.g., "1 hour 30 minutes ago", "2 hours 15 minutes ago"
      return `${totalHours} hour${totalHours > 1 ? 's' : ''} ${minutes} minute${
        minutes > 1 ? 's' : ''
      } ago`;
    } else {
      // e.g., "1h ago", "2h ago"
      return `${totalHours}h ago`;
    }
  }

  // Use total minutes if less than an hour
  const totalMinutes = Math.floor(duration.asMinutes());

  if (totalMinutes > 0) {
    // e.g., "15m ago" (Changed to "m" for consistency with "h")
    return `${totalMinutes}m ago`;
  }

  return 'Just now';
};

export const getFormattedDateWithTime = (
  date: any,
  format = 'MMMM Do, YYYY',
  isTimeDisplay = false,
  convertTimezone = false,
  appearance?: any,
  isTimeDisplayFormat = '[at] hh:mm A',
  isTimeFormatString = ' '
) => {
  if (!date) {
    return '-';
  }
  const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  let momentDate = moment(date);

  if (convertTimezone) {
    momentDate = moment.utc(date).tz(appearance?.timezone ?? browserTimezone);
  }
  const today = moment().startOf('day');
  const yesterday = moment().subtract(1, 'days').startOf('day');
  const tomorrow = moment().add(1, 'days').startOf('day');

  if (momentDate.isSame(today, 'day')) {
    if (!isTimeDisplay) return `Today `;
    else
      return `Today${isTimeFormatString}${momentDate.format(
        `${isTimeDisplayFormat}`
      )}`;
  } else if (momentDate.isSame(yesterday, 'day')) {
    if (!isTimeDisplay) return `Yesterday`;
    else
      return `Yesterday${isTimeFormatString}${momentDate.format(
        `${isTimeDisplayFormat}`
      )}`;
  } else if (momentDate.isSame(tomorrow, 'day')) {
    if (!isTimeDisplay) return `Tomorrow`;
    else
      return `Tomorrow${isTimeFormatString}${momentDate.format(
        `${isTimeDisplayFormat}`
      )}`;
  } else {
    return momentDate.format(format);
  }
};

export const lastLocationUpdateToShowDotColor = (date: any): string => {
  const now = moment().utc();
  const lastUpdate = moment.utc(date);

  const differenceInHours = now.diff(lastUpdate, 'hours');

  if (differenceInHours < 6) {
    return `green`;
  } else if (differenceInHours >= 6 && differenceInHours <= 12) {
    return `yellow`;
  } else if (differenceInHours > 12) {
    return `red`;
  } else {
    return `green`;
  }
};

export const convertUtcToUserTimezone = (
  utcDateTime?: string,
  format?: string,
  getAsString?: boolean,
  userTimezone: string = 'UTC'
) => {
  if (!utcDateTime) return moment().tz(userTimezone).toDate();
  const newDateString = moment
    .utc(utcDateTime)
    .tz(userTimezone)
    .format(format || 'YYYY-MM-DD HH:mm');
  if (getAsString) return newDateString;
  const newDate = new Date(newDateString);

  return newDate;
};

export const getEmoji = (name: string | null) => (name ? get(name) : null);

export const formatLinearFootage = (linearFootage: number | string) => {
  if (typeof linearFootage === 'string') {
    linearFootage = Number(linearFootage);
  }

  if (isNaN(linearFootage)) {
    return 0;
  }

  return Math.ceil(linearFootage) as any;
};

export const calculateLinearFootageV2 = (
  items: any[],
  trailerType: 'DRY_VAN' | 'FLATBED' = 'DRY_VAN',
  truckWidth = 98
) => {
  // Initialize comprehensive response object
  const response = {
    linearFootage: 0,
    trailerType,
    trailerUtilization: 0,
    totalItems: 0,
    processedItems: 0,
    warnings: [] as string[],
    errors: [] as string[],
    details: {
      calculation: '',
      breakdown: [] as any[],
      rows: [] as any[],
      skippedItems: [] as any[],
    },
    summary: {
      totalPallets: 0,
      totalRows: 0,
      averageLength: 0,
      maxWidth: 0,
      stackableItems: 0,
      nonStackableItems: 0,
    },
  };

  // Validate input
  if (!items || !items.length) {
    response.errors.push('No items provided for calculation');

    return response;
  }

  response.totalItems = items.length;

  // FLATBED: Items can be placed side by side, but last row counts as whole row
  if (trailerType === 'FLATBED') {
    let totalLength = 0;
    let processedCount = 0;
    const breakdown: any[] = [];
    const flatbedWidth = 102; // Standard flatbed width in inches

    items.forEach((item, index) => {
      const itemResult = {
        index,
        handlingUnitNo: item.handlingUnitNo,
        dimensions: `${item.itemLength || 0}" × ${item.width || 0}" × ${
          item.height || 0
        }"`,
        processed: false,
        contribution: 0,
        reason: '',
      };

      // Validate required fields
      if (
        !item.handlingUnitNo ||
        !item.itemLength ||
        !item.width ||
        !item.height
      ) {
        itemResult.reason = 'Missing required dimensions';
        response.details.skippedItems.push(itemResult);

        return;
      }

      const units = Number(item.handlingUnitNo) || 0;
      const itemLength = Number(item.itemLength) || 0;
      const itemWidth = Number(item.width) || 0;
      const itemWeight = Number(item.weight) || 0;

      if (units <= 0 || itemLength <= 0 || itemWidth <= 0 || itemWeight <= 0) {
        itemResult.reason = 'Invalid dimensions and weight (must be > 0)';
        response.details.skippedItems.push(itemResult);

        return;
      }

      // Calculate how many items can fit side by side
      const itemsPerRow = Math.floor(flatbedWidth / itemWidth);

      if (itemsPerRow === 0) {
        itemResult.reason = `Item width (${itemWidth}") exceeds flatbed width (${flatbedWidth}")`;
        response.details.skippedItems.push(itemResult);

        return;
      }

      // For FLATBED: Items can share rows, but last row always counts as full row
      const totalRows = Math.ceil(units / itemsPerRow);
      const itemTotalLength = totalRows * itemLength;

      totalLength += itemTotalLength;
      processedCount++;

      itemResult.processed = true;
      itemResult.contribution = Math.round((itemTotalLength / 12) * 100) / 100;

      // Create detailed reason
      if (units === 1) {
        itemResult.reason = `${units} unit × ${itemLength}" = ${itemTotalLength}" = ${itemResult.contribution} ft`;
      } else if (totalRows === 1) {
        itemResult.reason = `${units} units in 1 row (${itemsPerRow} can fit per row) × ${itemLength}" = ${itemTotalLength}" = ${itemResult.contribution} ft`;
      } else {
        const lastRowItems = units % itemsPerRow || itemsPerRow;
        itemResult.reason = `${units} units in ${totalRows} rows (${itemsPerRow} per row, last row: ${lastRowItems} items but counts as full row) × ${itemLength}" = ${itemTotalLength}" = ${itemResult.contribution} ft`;
      }

      // Create consistent breakdown object for UI compatibility
      const consistentBreakdownItem = {
        ...itemResult,
        rowNumber: index + 1,
        length: itemLength,
        linearFootage: itemResult.contribution,
        groups: [
          {
            dimensions: itemResult.dimensions,
            quantity:
              totalRows === 1
                ? `${units}x (1 row)`
                : `${Math.min(
                    units,
                    itemsPerRow
                  )}x per row (${totalRows} rows total)`,
            stackable: Boolean(item.isStack),
            stackingInfo: item.isStack ? 'Stackable' : 'Not stackable',
          },
        ],
      };

      breakdown.push(consistentBreakdownItem);
      response.summary.totalPallets += units;
    });

    response.linearFootage = Math.round((totalLength / 12) * 100) / 100;
    response.processedItems = processedCount;
    response.details.calculation = `FLATBED: Items can be placed side by side, last row counts as whole row = ${totalLength}" ÷ 12 = ${response.linearFootage} ft`;
    response.details.breakdown = breakdown;
    response.trailerUtilization =
      Math.round((response.linearFootage / 53) * 100 * 100) / 100;

    if (response.linearFootage > 53) {
      response.warnings.push(
        `Linear footage (${response.linearFootage} ft) exceeds single trailer capacity (53 ft). This requires multiple trailers.`
      );
    }

    return response;
  }

  // DRY VAN: Complex algorithm with grouping, stacking, and width pairing

  // Step 1: Group identical items and validate
  const groupedItems = new Map();
  let processedCount = 0;

  items.forEach((item, index) => {
    const itemResult = {
      index,
      handlingUnitNo: item.handlingUnitNo,
      dimensions: `${item.itemLength || 0}" × ${item.width || 0}" × ${
        item.height || 0
      }"`,
      weight: item.weight || 0,
      stackable: Boolean(item.isStack),
      processed: false,
      reason: '',
    };

    // Validate required fields
    if (
      !item.handlingUnitNo ||
      !item.itemLength ||
      !item.width ||
      !item.height
    ) {
      itemResult.reason = 'Missing required dimensions';
      response.details.skippedItems.push(itemResult);

      return;
    }

    const units = Number(item.handlingUnitNo) || 0;
    const itemLength = Number(item.itemLength) || 0;
    const itemWidth = Number(item.width) || 0;
    const itemHeight = Number(item.height) || 0;
    const itemWeight = Number(item.weight) || 0;
    const isStackable = Boolean(item.isStack);

    // Validate dimensions
    if (
      units <= 0 ||
      itemLength <= 0 ||
      itemWidth <= 0 ||
      itemHeight <= 0 ||
      itemWeight <= 0
    ) {
      itemResult.reason = 'Invalid dimensions and weight (must be > 0)';
      response.details.skippedItems.push(itemResult);

      return;
    }

    // Check size limits
    if (itemWidth > truckWidth) {
      itemResult.reason = `Width (${itemWidth}") exceeds trailer width (${truckWidth}")`;
      response.details.skippedItems.push(itemResult);

      return;
    }

    if (itemLength > 636) {
      itemResult.reason = `Length (${itemLength}") exceeds trailer length (636")`;
      response.details.skippedItems.push(itemResult);

      return;
    }

    // Stacking validation - height limit
    if (isStackable && itemHeight > 48) {
      response.warnings.push(
        `Item ${
          index + 1
        }: Height (${itemHeight}") exceeds stackable limit (48"). Stacking disabled.`
      );
    }

    // Stacking validation - weight limit
    if (isStackable && itemWeight > 900) {
      response.warnings.push(
        `Item ${
          index + 1
        }: Weight (${itemWeight} lbs) exceeds stackable limit (900 lbs). Stacking disabled to prevent exceeding 1800 lb spot limit.`
      );
    }

    // Process valid item
    processedCount++;
    itemResult.processed = true;
    itemResult.reason = 'Successfully processed';

    // Create unique key for grouping (include weight for stacking validation)
    const key = `${itemLength}-${itemWidth}-${itemHeight}-${itemWeight}-${isStackable}`;

    if (groupedItems.has(key)) {
      groupedItems.get(key).quantity += units;
      groupedItems.get(key).originalItems.push(index);
    } else {
      groupedItems.set(key, {
        length: itemLength,
        width: itemWidth,
        height: itemHeight,
        weight: itemWeight,
        stackable: isStackable,
        quantity: units,
        originalItems: [index],
      });
    }

    response.summary.totalPallets += units;
    response.summary.maxWidth = Math.max(response.summary.maxWidth, itemWidth);

    if (isStackable && itemHeight <= 48 && itemWeight <= 900) {
      response.summary.stackableItems += units;
    } else {
      response.summary.nonStackableItems += units;
    }
  });

  response.processedItems = processedCount;

  if (groupedItems.size === 0) {
    response.errors.push('No valid items to process');

    return response;
  }

  // Step 2: Convert to array and sort by width (for pairing optimization)
  const groups = Array.from(groupedItems.values()).sort(
    (a, b) => b.width - a.width
  );

  // Step 3: Calculate rows needed for each group
  const rowGroups = groups.map((group) => {
    // Calculate how many items can fit per row based on width
    const itemsPerRow = Math.floor(truckWidth / group.width);

    let rowsNeeded;
    let stackingInfo = '';

    // Check if item can actually be stacked (both dimensions and weight)
    const canStack =
      group.stackable && group.height <= 48 && group.weight <= 900;

    if (canStack) {
      // Can stack up to 2 high, so each row can hold itemsPerRow * 2 items
      const itemsPerRowWithStacking = itemsPerRow * 2;
      rowsNeeded = Math.ceil(group.quantity / itemsPerRowWithStacking);
      stackingInfo = `Stackable (${group.quantity} units, ${itemsPerRow} per row × 2 high → ${rowsNeeded} rows)`;
    } else {
      // No stacking, each row holds itemsPerRow items
      rowsNeeded = Math.ceil(group.quantity / itemsPerRow);

      // Determine why stacking is disabled
      if (!group.stackable) {
        stackingInfo = `Not stackable (disabled, ${itemsPerRow} per row → ${rowsNeeded} rows)`;
      } else if (group.height > 48) {
        stackingInfo = `Not stackable (height ${group.height}" > 48", ${itemsPerRow} per row → ${rowsNeeded} rows)`;
      } else if (group.weight > 900) {
        stackingInfo = `Not stackable (weight ${group.weight} lbs > 900 lbs limit, ${itemsPerRow} per row → ${rowsNeeded} rows)`;
      }
    }

    return {
      ...group,
      rowsNeeded,
      stackingInfo,
      itemsPerRow,
    };
  });

  // Step 4: Pair groups within width limit
  const trailerRows: Array<{
    length: number;
    width: number;
    groups: any[];
    pairingInfo: string;
  }> = [];
  const usedGroups = new Set<number>();

  rowGroups.forEach((group, index) => {
    if (usedGroups.has(index)) return;

    // Try to pair this group with others
    let currentRowWidth = group.width;
    let currentRowLength = group.length;
    let currentRowGroups = [{ ...group, groupIndex: index }];
    let pairingInfo = `${group.width}" wide`;

    // Look for groups that can fit in remaining width
    for (let i = index + 1; i < rowGroups.length; i++) {
      if (usedGroups.has(i)) continue;

      const otherGroup = rowGroups[i];

      if (currentRowWidth + otherGroup.width <= truckWidth) {
        currentRowWidth += otherGroup.width;
        currentRowLength = Math.max(currentRowLength, otherGroup.length);
        currentRowGroups.push({ ...otherGroup, groupIndex: i });
        pairingInfo += ` + ${otherGroup.width}" = ${currentRowWidth}" (paired)`;
        usedGroups.add(i);
      }
    }

    // Add rows for this pairing
    const maxRowsInPairing = Math.max(
      ...currentRowGroups.map((g) => g.rowsNeeded)
    );

    for (let row = 0; row < maxRowsInPairing; row++) {
      trailerRows.push({
        length: currentRowLength,
        width: currentRowWidth,
        groups: currentRowGroups.filter((g) => row < g.rowsNeeded),
        pairingInfo: row === 0 ? pairingInfo : `Row ${row + 1} of pairing`,
      });
    }

    usedGroups.add(index);
  });

  // Step 5: Calculate total linear footage and build detailed breakdown
  let totalLinearFootage = 0;
  const detailedBreakdown: any[] = [];

  // Track how many items of each group have been placed so far
  const groupItemsPlaced = new Map<number, number>();

  trailerRows.forEach((row, index) => {
    const rowFootage = row.length / 12;
    totalLinearFootage += rowFootage;

    detailedBreakdown.push({
      rowNumber: index + 1,
      length: row.length,
      linearFootage: Math.round(rowFootage * 100) / 100,
      width: row.width,
      pairingInfo: row.pairingInfo,
      // Add FLATBED-compatible fields for consistency
      handlingUnitNo: row.groups.reduce((sum, g) => sum + g.quantity, 0),
      dimensions: row.groups[0]
        ? `${row.groups[0].length}" × ${row.groups[0].width}" × ${row.groups[0].height}"`
        : '',
      contribution: Math.round(rowFootage * 100) / 100,
      reason: `Row calculation: ${row.length}" ÷ 12 = ${
        Math.round(rowFootage * 100) / 100
      } ft`,
      groups: row.groups.map((g) => {
        // Calculate actual quantity for this specific row
        const itemsPerRow = g.itemsPerRow || Math.floor(truckWidth / g.width);
        const canStack = g.stackable && g.height <= 48 && g.weight <= 900;
        const maxItemsThisRow = canStack ? itemsPerRow * 2 : itemsPerRow;

        // Get how many items of this group have been placed in previous rows
        const itemsAlreadyPlaced = groupItemsPlaced.get(g.groupIndex) || 0;
        const remainingItems = g.quantity - itemsAlreadyPlaced;
        const quantityThisRow = Math.min(maxItemsThisRow, remainingItems);

        // Update the count of items placed for this group
        groupItemsPlaced.set(
          g.groupIndex,
          itemsAlreadyPlaced + quantityThisRow
        );

        return {
          dimensions: `${g.length}" × ${g.width}" × ${g.height}"`,
          weight: `${g.weight} lbs`,
          quantity: quantityThisRow,
          stackable: g.stackable,
          stackingInfo: g.stackingInfo,
        };
      }),
    });
  });

  response.linearFootage = Math.round(totalLinearFootage * 100) / 100;
  response.details.calculation = `DRY VAN: ${trailerRows.length} rows, total ${response.linearFootage} ft`;
  response.details.breakdown = detailedBreakdown;
  response.details.rows = trailerRows;
  response.trailerUtilization =
    Math.round((response.linearFootage / 53) * 100 * 100) / 100;
  response.summary.totalRows = trailerRows.length;
  response.summary.averageLength =
    response.summary.totalRows > 0
      ? Math.round((totalLinearFootage / response.summary.totalRows) * 100) /
        100
      : 0;

  // Add warnings
  if (response.linearFootage > 53) {
    response.warnings.push(
      `Linear footage (${response.linearFootage} ft) exceeds single trailer capacity (53 ft). This requires multiple trailers.`
    );
  }

  if (response.details.skippedItems.length > 0) {
    response.warnings.push(
      `${response.details.skippedItems.length} items were skipped due to invalid dimensions or size limits.`
    );
  }

  if (response.trailerUtilization < 50) {
    response.warnings.push(
      `Low trailer utilization (${response.trailerUtilization}%). Consider consolidating shipments.`
    );
  }

  return response;
};

export const calculateLinearFootageV3 = (items: any[], truckWidth = 98) => {
  const TRAILER_LENGTH_FT = 53;
  const TRAILER_WIDTH_INCHES = truckWidth;
  if (items.length === 0)
    return { totalLinearFeet: 0, percentUsed: 0, placements: [] };

  const placements: any = [];
  let totalLinearFeet = 0;

  // Process each freight group individually
  items.forEach((group) => {
    // First apply stacking logic - if stackable, we can put 2 pallets per position
    const effectiveQuantity = group.stackable
      ? Math.ceil(group.quantity / 2)
      : group.quantity;

    // Calculate how many pallets can fit side-by-side within 98" width
    const palletsPerRow = Math.floor(TRAILER_WIDTH_INCHES / group.width);

    // Calculate how many rows are needed for this freight group
    const rowsNeeded = Math.ceil(effectiveQuantity / palletsPerRow);

    // LTL Optimization Logic:
    // If pallet width <= 48", calculate each pallet individually (half its length)
    // If pallet width > 48" up to 96", calculate per row normally
    let adjustedLinearFeet = 0;

    if (group.width <= 48) {
      // Individual pallet calculation - each pallet gets half its length
      adjustedLinearFeet = effectiveQuantity * (group.length / 12) * 0.5;
    } else {
      // Full row calculation - standard logic
      adjustedLinearFeet = rowsNeeded * (group.length / 12);
    }

    totalLinearFeet += adjustedLinearFeet;

    // Create placement record
    placements.push({
      type: 'freight_group',
      group,
      effectiveQuantity,
      palletsPerRow,
      rowsNeeded,
      adjustedLinearFeet,
      stackingInfo: group.stackable
        ? `${group.quantity} pallets (${Math.ceil(
            group.quantity / 2
          )} positions when stacked)`
        : `${group.quantity} pallets`,
      optimizationNote:
        group.width <= 48
          ? `Individual pallet calculation (width ${group.width}" ≤ 48")`
          : `Full-row calculation (width ${group.width}" > 48")`,
      calculationMethod:
        group.width <= 48
          ? `${effectiveQuantity} pallets x ${(group.length / 12).toFixed(
              1
            )} ft x 0.5 = ${adjustedLinearFeet.toFixed(2)} ft`
          : `${rowsNeeded} rows x ${(group.length / 12).toFixed(
              1
            )} ft = ${adjustedLinearFeet.toFixed(2)} ft`,
    });
  });

  const percentUsed = (totalLinearFeet / TRAILER_LENGTH_FT) * 100;

  return { totalLinearFeet, percentUsed, placements };
};

export const calculateLinearFootage = (
  items: any[],
  primaryEquipmentType: string | false = false,
  iscalculatefromOrderDimensions = false,
  orderWeightMeasurement = 'LBS', // order specific as not getting from items
  weightMeasurement = undefined
) => {
  console.log('primaryEquipmentType temp ', primaryEquipmentType);
  if (!items || !items.length) return 0;

  let isWeightMeasurementInKgsCms: boolean = false;

  if (iscalculatefromOrderDimensions) {
    isWeightMeasurementInKgsCms = orderWeightMeasurement === 'KGS';
  } else {
    const isCheckWeightMeasurement =
      weightMeasurement ?? items[0]?.weightMeasurement;
    isWeightMeasurementInKgsCms = isCheckWeightMeasurement === 'KGS';
  }

  // Conversion constants
  const INCHES_TO_CM = 2.54;
  const LBS_TO_KG = 0.453592;
  const CM_TO_INCHES = 1 / INCHES_TO_CM;

  // STEP 1: Map input items to V3 format
  const mappedItems = items.map((item) => {
    // Get length field based on iscalculatefromOrderDimensions
    const itemLength = iscalculatefromOrderDimensions
      ? Number(item.length) || 0
      : Number(item.itemLength) || 0;
    const itemQuantity = Number(item.handlingUnitNo) || 0;
    let itemWidth = Number(item.width) || 0;
    let itemHeight = Number(item.height) || 0;
    let itemWeight = Number(item.weight) || 0;
    let convertedItemLength = itemLength;

    // Convert from metric to imperial if needed (since V3 function expects inches/lbs)
    if (isWeightMeasurementInKgsCms) {
      // Convert from cm to inches for dimensions
      itemWidth = itemWidth * CM_TO_INCHES;
      convertedItemLength = itemLength * CM_TO_INCHES;
      itemHeight = itemHeight * CM_TO_INCHES;
      // Convert from kg to lbs for weight
      itemWeight = itemWeight / LBS_TO_KG;
    }

    const mappedItem: any = {
      quantity: itemQuantity,
      width: itemWidth,
      length: convertedItemLength,
      height: itemHeight,
      weight: itemWeight,
      stackable: Boolean(!item.isStack),
    };

    return mappedItem;
  });

  console.log('mappedItems after conversion ', mappedItems);

  const result = calculateLinearFootageV3(mappedItems, 98);
  console.log('result.totalLinearFeet', result.totalLinearFeet);

  return result.totalLinearFeet || 0;
};

export const formatNumberWithCommas = (
  num: string | number | null | undefined,
  locale: string = 'en-US'
): string => {
  if (num === null || num === undefined || num === '') return '';

  const cleanValue = typeof num === 'string' ? num.replace(/,/g, '') : num;

  const numericValue = Number(cleanValue);
  if (isNaN(numericValue)) return '';

  return new Intl.NumberFormat(locale).format(numericValue);
};

const cmToInch = (input: any) => input * 0.393701;
const kgToLBS = (input: any) => input * 2.2046;

const calculateFreightClassForDayRoss = ({
  length,
  width,
  height,
  weight,
  unit = 'INCHES',
  weightUnit = 'KGS',
}: {
  length: any;
  width: any;
  height: any;
  weight: any;
  unit: 'INCHES' | 'CM';
  weightUnit: 'LBS' | 'KGS';
}) => {
  // Convert dimensions to inches if in cm
  if (unit === 'CM') {
    length = cmToInch(length);
    width = cmToInch(width);
    height = cmToInch(weight);
  }

  // Convert weight to pounds if in kg
  if (weightUnit === 'KGS') {
    weight = kgToLBS(weight);
  }

  // Calculate density (pounds per cubic foot)
  const volumeInCubicFeet = (length * width * height) / 1728; // 1 cubic foot = 1728 cubic inches
  const density = weight / volumeInCubicFeet;

  // Determine freight class based on density
  let freightClass;

  if (density < 1) {
    freightClass = 500;
  } else if (density < 2) {
    freightClass = 400;
  } else if (density < 4) {
    freightClass = 250;
  } else if (density < 5) {
    freightClass = 200;
  } else if (density < 6) {
    freightClass = 150;
  } else if (density < 8) {
    freightClass = 125;
  } else if (density < 10) {
    freightClass = 100;
  } else if (density < 12) {
    freightClass = 85;
  } else {
    freightClass = 50;
  }

  return freightClass;
};

function calculateFreightClass({
  weightLbs,
  lengthIn,
  widthIn,
  heightIn,
  unit = 'INCHES',
  weightUnit = 'KGS',
}: {
  weightLbs: any;
  lengthIn: any;
  widthIn: any;
  heightIn: any;
  unit: 'INCHES' | 'CM';
  weightUnit: 'LBS' | 'KGS';
}) {
  // Convert dimensions to inches if in cm
  if (unit === 'CM') {
    lengthIn = cmToInch(lengthIn);
    widthIn = cmToInch(widthIn);
    heightIn = cmToInch(heightIn);
  }

  // Convert weight to pounds if in kg
  if (weightUnit === 'KGS') {
    weightLbs = kgToLBS(weightLbs);
  }

  // Convert dimensions to cubic feet
  const volumeCubicFeet = (lengthIn * widthIn * heightIn) / 1728;
  if (volumeCubicFeet === 0) return null;

  const density = weightLbs / volumeCubicFeet;

  // Freight class thresholds (density in lbs/ft³)
  const classTable = [
    { minDensity: 50, freightClass: 50 },
    { minDensity: 35, freightClass: 55 },
    { minDensity: 30, freightClass: 60 },
    { minDensity: 22.5, freightClass: 65 },
    { minDensity: 15, freightClass: 70 },
    { minDensity: 13.5, freightClass: 77.5 },
    { minDensity: 12, freightClass: 85 },
    { minDensity: 10.5, freightClass: 92.5 },
    { minDensity: 9, freightClass: 100 },
    { minDensity: 8, freightClass: 110 },
    { minDensity: 7, freightClass: 125 },
    { minDensity: 6, freightClass: 150 },
    { minDensity: 5, freightClass: 175 },
    { minDensity: 4, freightClass: 200 },
    { minDensity: 3, freightClass: 250 },
    { minDensity: 2, freightClass: 300 },
    { minDensity: 1, freightClass: 400 },
    { minDensity: 0, freightClass: 500 },
  ];

  const matchedClass = classTable.find((row) => density >= row.minDensity);

  return matchedClass ? matchedClass.freightClass : null;
}

export const getCalculatedFreightClass = (data: any) => {
  const freightClass = calculateFreightClass({
    weightLbs: data.weight,
    lengthIn: data.itemLength,
    widthIn: data.width,
    heightIn: data.height,
    unit: data.lengthUnit,
    weightUnit: data.weightUnit,
  });

  const itemClassForDayross = calculateFreightClassForDayRoss({
    length: data.itemLength,
    width: data.width,
    height: data.height,
    weight: data.weight,
    unit: data.lengthUnit,
    weightUnit: data.weightUnit,
  });

  const responsePayload = {
    freightClass,
    itemClassForDayross,
  };

  return responsePayload;
};

export const containsMatchForPrimaryEquipmentType = (str: string) => {
  if (!str) return false;

  const checkPrimaryEquipmentType = [
    'van',
    'dry van',
    'reefer',
    'straight truck',
  ].some((item) => item.toLowerCase().includes(str.toLowerCase()));

  return checkPrimaryEquipmentType;
};

export const formatDecimalNumber = (
  num: number | string = 0,
  decimalPlaces: number = 2
): number => {
  if (typeof num === 'string') {
    const result = parseFloat(num).toFixed(decimalPlaces);

    return parseFloat(result);
  }

  return parseFloat(parseFloat(num.toString()).toFixed(decimalPlaces));
};

export const normalizeToOneDigitPrecision = (num: any) => {
  num = Number(num);

  if (!num || isNaN(num) || !isFinite(num)) {
    return 0;
  }

  return Number(num.toPrecision(1));
};

export const formatNumberWithRoundOff = (
  num: any,
  decimalPlaces: number = 2
) => {
  num = Number(num);

  if (!num || isNaN(num) || !isFinite(num)) {
    return 0;
  }

  return Number(num.toFixed(decimalPlaces));
};

export const formatDateValue = (
  date: any,
  isDateDisplay: boolean = true,
  format: string = 'MMMM Do, YYYY'
) => {
  const momentDate = moment(date).utc().startOf('day');
  const today = moment().utc().startOf('day');
  const yesterday = moment().utc().subtract(1, 'days').startOf('day');
  const tomorrow = moment().utc().add(1, 'days').startOf('day');

  if (momentDate.isSame(today, 'day')) {
    return isDateDisplay ? `Today, ${momentDate.format(format)}` : `Today`;
  } else if (momentDate.isSame(yesterday, 'day')) {
    return isDateDisplay
      ? `Yesterday, ${momentDate.format(format)}`
      : `Yesterday`;
  } else if (momentDate.isSame(tomorrow, 'day')) {
    return isDateDisplay
      ? `Tomorrow, ${momentDate.format(format)}`
      : `Tomorrow`;
  } else {
    return momentDate.format(`dddd, ${format}`);
  }
};

export const usePhone = () => {
  const setFormatPhone = (phone: string) => {
    try {
      if (phone) {
        const number = parsePhoneNumber(phone, 'US');

        return number.isValid() ? number.formatNational() : phone;
      }

      return phone;
    } catch (error: any) {
      return phone;
    }
  };

  const getFormatPhone = (phone: string) => {
    phone = phone && phone.includes(',') ? phone.split(',')[0] : phone;

    try {
      const number = parsePhoneNumber(phone, 'US');
      let formattedNumber = phone;

      if (number.isValid()) {
        formattedNumber =
          number.getType() === 'TOLL_FREE'
            ? number.formatInternational()
            : number.formatNational();
      }

      return formattedNumber
        .replace('+', '')
        .replace('(', '')
        .replace(')', '')
        .split(' ')
        .join('-');
    } catch (error: any) {
      return phone;
    }
  };

  const getPhone = (phone: string) => {
    phone = phone && phone.includes(',') ? phone.split(',')[0] : phone;

    try {
      const number = parsePhoneNumber(phone, 'US');

      return number.isValid() ? number.number : phone;
    } catch (error: any) {
      return phone;
    }
  };

  const getFormatPhoneWithPlus = (phone: any) => {
    if (!phone) return '';

    try {
      const cleanedPhone = phone.toString().replace(/[^\d+]/g, '');

      let phoneNumber = parsePhoneNumber(cleanedPhone, 'US');

      // If invalid with US region, try with Canada region
      if (!phoneNumber.isValid()) {
        phoneNumber = parsePhoneNumber(cleanedPhone, 'CA');
      }

      if (phoneNumber.isValid()) {
        return `+${
          phoneNumber.countryCallingCode
        } (${phoneNumber.nationalNumber.slice(
          0,
          3
        )}) ${phoneNumber.nationalNumber.slice(
          3,
          6
        )}-${phoneNumber.nationalNumber.slice(6)}`;
      }

      // If not a valid North American number, format as 10-digit number
      if (cleanedPhone.length >= 10) {
        const nationalNumber = cleanedPhone.slice(-10);

        return `+${phoneNumber.countryCallingCode} (${nationalNumber.slice(
          0,
          3
        )}) ${nationalNumber.slice(3, 6)}-${nationalNumber.slice(6)}`;
      }

      return phone;
    } catch (error: any) {
      return phone;
    }
  };

  return { setFormatPhone, getFormatPhone, getPhone, getFormatPhoneWithPlus };
};

export const getPriorityPickupDateTime = (
  activeLegData: any,
  appearance: any
) => {
  // 1. Carrier Pickup Appointment (highest priority)
  if (activeLegData?.carrierPickupAppointmentStartDateTime) {
    const hasWindow = activeLegData?.carrierPickupAppointmentHasWindow;

    if (hasWindow && activeLegData?.carrierPickupAppointmentEndDateTime) {
      return activeLegData.carrierPickupAppointmentEndDateTime;
    }

    return activeLegData.carrierPickupAppointmentStartDateTime;
  }

  // 2. Shipper Pickup Appointment
  if (activeLegData?.shipperAppointmentStartDateTime) {
    const hasWindow = activeLegData?.shipperAppointmentHasWindow;

    if (hasWindow && activeLegData?.shipperAppointmentEndDateTime) {
      return activeLegData.shipperAppointmentEndDateTime;
    }

    return activeLegData.shipperAppointmentStartDateTime;
  }

  // 3. Expected Pickup Date (fallback)
  if (activeLegData?.expectedPickupTime) {
    return moment
      .utc(activeLegData.expectedPickupTime)
      .tz(appearance?.timezone)
      .startOf('day')
      .hour(12)
      .utc()
      .format('YYYY-MM-DD HH:mm:ss');
  }
};

export const getPriorityDeliveryDateTime = (
  activeLegData: any,
  appearance: any
) => {
  // 1. Carrier Delivery Appointment (highest priority)
  if (activeLegData?.carrierDeliveryAppointmentStartDateTime) {
    const hasWindow = activeLegData?.carrierDeliveryAppointmentHasWindow;

    if (hasWindow && activeLegData?.carrierDeliveryAppointmentEndDateTime) {
      return activeLegData.carrierDeliveryAppointmentEndDateTime;
    }

    return activeLegData.carrierDeliveryAppointmentStartDateTime;
  }

  // 2. Consignee Delivery Appointment
  if (activeLegData?.deliveryAppointmentStartDateTime) {
    const hasWindow = activeLegData?.deliveryAppointmentHasWindow;

    if (hasWindow && activeLegData?.deliveryAppointmentEndDateTime) {
      return activeLegData.deliveryAppointmentEndDateTime;
    }

    return activeLegData.deliveryAppointmentStartDateTime;
  }

  // 3. Expected Delivery Date (fallback)
  if (activeLegData?.expectedEstimatedDeliveryTime) {
    // Read as UTC, extract date, convert to user timezone, set to 3 PM in that timezone, then convert back to UTC

    return moment
      .utc(activeLegData.expectedEstimatedDeliveryTime)
      .tz(appearance?.timezone)
      .startOf('day')
      .hour(15)
      .utc()
      .format('YYYY-MM-DD HH:mm:ss');
  }
};
