import {
  BezierCurve03,
  Building01,
  Building07,
  Calendar,
  CalendarDate,
  ClockFastForward,
  File02,
  FileCheck03,
  Home05,
  Package,
  PackageX,
  Snowflake02,
  ThermometerWarm,
  Truck01,
  Truck02,
  User01,
  User03,
  Tool02,
} from '@untitled-ui/icons-react/build/cjs';
import { BadgeType } from 'src/interface/common';

export const APP_FULL_NAME: string = window.FULL_NAME as string;
export const REGION_CODE: any = window.REGION_CODE;
export const TIMEZONE: any = window.TIMEZONE;
// export const DATE_FORMAT: string = 'DD/MM/YYYY';
export const DATE_FORMAT: string = 'MMM DD, YYYY';
export const TIME_FORMAT: string = 'hh:mm:ss A';

export const FOOT = 5;
export const HANDLING_UNIT_NUMBER = 999;

export const ROSE_ROCKET = {
  QUOTE_URL: window.ROSE_ROCKET_QUOTE_URL,
};

export const REGULAR_EXPRESSION_NEW = {
  EMAIL: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,15}$/,
  TEXT: (maxChars: number) => new RegExp(`^.{1,${maxChars}}$`),
  DIGIT_DECIMAL: (maxDigits: number) => {
    const intPart = `[1-9]\\d{0,${maxDigits - 1}}`;
    const decimalPart = `(\\.\\d{0,2})?`;
    const zeroCase = `0(\\.\\d{0,2})?`;
    const pattern = `^(${zeroCase}|${intPart}${decimalPart})$`;

    return new RegExp(pattern);
  },
  DIGIT_DECIMAL_WITH_NEGATIVE: (maxDigits: number) => {
    const intPart = `[1-9]\\d{0,${maxDigits - 1}}`;
    const decimalPart = `(\\.\\d{0,2})?`;
    const zeroCase = `0(\\.\\d{0,2})?`;

    const validNumbers = `(${zeroCase}|${intPart}${decimalPart})`;

    const loneMinusSign = '|-';
    const partialDecimal = `|(0|[1-9]\\d{0,${maxDigits - 1}})\\.`;

    const pattern = `^(${validNumbers}|-${validNumbers}${loneMinusSign}${partialDecimal})$`;

    return new RegExp(pattern);
  },
  DIGIT_ABSOLUTE: (maxDigits: number, allowZeroToEnter: boolean = false) => {
    const secondPartMaxDigits = maxDigits - 1;

    // Determine the allowed range for the first digit
    const firstDigitRange = allowZeroToEnter ? '[0-9]' : '[1-9]';

    const pattern = `^(0|${firstDigitRange}\\d{0,${secondPartMaxDigits}})$`;

    return new RegExp(pattern);
  },
  DIGIT_ABSOLUTE_WITH_NEGATIVE: (maxDigits: number) => {
    const secondPartMaxDigits = maxDigits - 1;
    const validNumbers = `(0|[1-9]\\d{0,${secondPartMaxDigits}})`;
    const loneMinusSign = '|-';
    const pattern = `^(${validNumbers}|-${validNumbers}${loneMinusSign})$`;

    return new RegExp(pattern);
  },
  PATH_CHECK: /\[(\d+)\]/,
};

export const LBS = {
  WEIGHT: 6000,
  LENGTH: 144, // Inches
  WIDTH: 96, // Inches
  HEIGHT: 96, // Inches
  ITEM_LENGTH_OVER: FOOT * 12, // Inches
  MAX_WEIGHT: 2500,
};

export const MARGIN_TYPE = {
  VALUE: 'VALUE',
  PERCENTAGE: 'PERCENTAGE',
};

export const LBS_MAX_VALUES = {
  LENGTH: 144, // itemLength
  WIDTH: 96,
  HEIGHT: 96,
  MAX_WEIGHT: 100000, // totalWeight
  ITEM_LENGTH_OVER: FOOT * 12,
  TAILGATE_MAX_WEIGHT: 2500,
};

export const KGS_MAX_VALUES = {
  LENGTH: Math.ceil(LBS_MAX_VALUES.LENGTH / 0.3937), // itemLength
  WIDTH: Math.ceil(LBS_MAX_VALUES.WIDTH / 0.3937),
  HEIGHT: Math.ceil(LBS_MAX_VALUES.HEIGHT / 0.3937),
  MAX_WEIGHT: Math.ceil(LBS_MAX_VALUES.MAX_WEIGHT / 2.2046), // totalWeight
  ITEM_LENGTH_OVER: Math.ceil(FOOT * 30.48),
  TAILGATE_MAX_WEIGHT: Math.ceil(LBS.MAX_WEIGHT / 2.2046),
};

// export const MEASUREMENT = {
//     WEIGHT1: "LBS",
//     WEIGHT2: "KGS",

//     LENGTH1: "INCHES",
//     LENGTH2: "CM",
// };

export const QUOTE_TABS = {
  ADDRESS: 'address',
  QUOTE_DETAIL: 'quote_detail',
  DIMENSIONS: 'dimensions',
};

export const QUOTE_URGENCY = {
  LIVE: 'live',
  QFR: 'qfr',
};

export const MEASUREMENT = {
  WEIGHT1: {
    value: 'LBS',
    label: 'LBS',
  },
  WEIGHT2: {
    value: 'KGS',
    label: 'KGS',
  },
  LENGTH1: {
    value: 'INCHES',
    label: 'IN',
  },
  LENGTH2: {
    value: 'CM',
    label: 'CM',
  },
};

export const KGS = {
  WEIGHT: Math.ceil(LBS.WEIGHT / 2.2046),
  LENGTH: Math.ceil(LBS.LENGTH / 0.3937), // CM
  WIDTH: Math.ceil(LBS.WIDTH / 0.3937), // CM
  HEIGHT: Math.ceil(LBS.HEIGHT / 0.3937), // CM
  ITEM_LENGTH_OVER: Math.ceil(FOOT * 30.48), // CM
  MAX_WEIGHT: Math.ceil(LBS.MAX_WEIGHT / 2.2046),
};

export const STATUS = {
  PENDING: 'Pending',
  OPENED: 'Opened',
  ACTIVE: 'Active',
  TO_BOOK: 'To-Book',
  WON: 'Won',
  LOST: 'Lost',
  EXPIRED: 'Expired',
  QUOTE_REQUEST: 'QuoteRequest',
  BOOKING_REQUEST: 'BookingRequested',
  BOOKED: 'Booked',
  ALL: 'All',
  REQUESTED: 'Requested',
};

export const CURRENCY = {
  USD: 'USD',
  CAD: 'CAD',
};

export const VALIDATION_MESSAGE = {
  INVALID_ADDRESS:
    'City was not detected by Google Maps. Please specify manually or drag the icon on the map',
  INVALID_PICKUP_QUOTE:
    'Pickup is not likely to happen on this date. Would you like to quote for next available business day?',
};

export const PDF_LANGUAGE_OPTIONS = [
  { value: 'English', label: 'English' },
  { value: 'French', label: 'French' },
];

export const PDF_LANGUAGE = {
  ENG: 'English',
  FRE: 'French',
};

export const USER_ROLE = {
  ADMIN: 'ADMIN',
  USER: 'USER',
};

export const PERMISSION = {
  VIEW_SMART_QUOTE: 'view_smart_quote',
  RADAR: 'radar',
};

export const LOAD_INSURANCE_STATUS = {
  APPROVED: 'Approved',
  DECLINED: 'Declined',
  OPEN: 'Open',
};

export const TABLE_IDS = {
  QUOTE_LIST: 'quoteList',
  CUSTOMER_LIST: 'customerList',
  TARGET_LIST: 'targetList',
  CREDIT_DASHBOARD: 'creditDashboard',
  CUSTOMER_DETAILS: 'customerDetail',
  ORDER_LIST: 'orderList',
  RADAR_LIST: 'radarList',
};

export const QUOTE_CLASSIFICATION = {
  LTL: 'ltl',
  FTL: 'ftl',
  VOLUME_LTL: 'volume_ltl',
};

export const MAX_FILE_SIZE = 2 * 1024 * 1024;
export const VIEW_NAME_MAX_LENGTH = 40;
export const MAP_API: string = 'google_map';
// export const TRIMBLE_KEY = 'D2D11E9BF803B7499B3051535FC9AC14';
// export const MAP_API: string = 'trimble_map';
export const TRIMBLE_KEY = '707CC148BE16B64A8102C686C8B8DBF3';

export const TIME_FILTER: { value: string; name: string }[] = [
  {
    value: 'daily',
    name: 'Today',
  },
  {
    value: 'weekly',
    name: 'This Week',
  },
  {
    value: 'monthly',
    name: 'This Month',
  },
  {
    value: 'yearly',
    name: 'This Year',
  },
];
export const RECORDS_PER_PAGE = [
  { label: '25', value: 25 },
  { label: '50', value: 50 },
  { label: '100', value: 100 },
];

export const scriptId = 'google-maps-api';

export const languages = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español (Spanish)' },
  { value: 'fr', label: 'Français (French)' },
  { value: 'de', label: 'Deutsch (German)' },
  { value: 'zh', label: '中文 (Chinese)' },
  { value: 'hi', label: 'हिंदी (Hindi)' },
  { value: 'ar', label: 'العربية (Arabic)' },
];

export const TimeRanges = [
  { label: 'Last 7 days', value: 'last_7_days', key: 'last_7_days' },
  { label: 'Last 30 days', value: 'last_30_days', key: 'last_30_days' },
  { label: 'Last 90 days', value: 'last_90_days', key: 'last_90_days' },
  { label: 'Last Year', value: 'last_year', key: 'last_year' },
  { label: 'Weekly', value: 'weekly', key: 'weekly' },
  { label: 'Monthly', value: 'monthly', key: 'monthly' },
  { label: 'Quarterly', value: 'quarterly', key: 'quarterly' },
  { label: 'Yearly', value: 'yearly', key: 'yearly' },
  { label: 'All Time', value: 'all_time', key: 'all_time' },
  // { label: 'Today', value: 'today', key: 'today' },
  { label: 'Custom', value: 'custom', key: 'custom' },
];

export const currencyList = [
  { label: 'CAD ($)', value: CURRENCY.CAD },
  { label: 'USD ($)', value: CURRENCY.USD },
];

export const RESPONSE = {
  SUCCESS: 'success',
};

export const STATUS_TO_BADGE_TYPE: Record<string, BadgeType> = {
  [STATUS.WON]: 'success',
  [STATUS.ACTIVE]: 'lightblue',
  [STATUS.OPENED]: 'primary',
  [STATUS.EXPIRED]: 'error',
  [STATUS.LOST]: 'error',
  DEFAULT: 'success',
};

export const STATUS_TO_BADGE_LABEL: Record<string, string> = {
  [STATUS.WON]: 'Won',
  [STATUS.EXPIRED]: 'Expired',
  [STATUS.LOST]: 'Lost',
  [STATUS.ACTIVE]: 'Quoted',
  [STATUS.OPENED]: 'Requested',
  [STATUS.REQUESTED]: 'Booked',
};

export const getBadgeTypeByQuoteStatus = (status: string): BadgeType =>
  STATUS_TO_BADGE_TYPE[status] || STATUS_TO_BADGE_TYPE.DEFAULT;

export const getBadgeLabelByQuoteStatus = (status: string): string =>
  STATUS_TO_BADGE_LABEL[status] || status;

export const ORDER_STATUS = {
  NEW: 'new',
  QUOTED: 'quoted',
  EXPIRED: 'expired',
  CANCELLED: 'cancelled',
  BOOKED: 'booked',
  BOOKING_IN_PROGRESS: 'booking_in_progress',
  BOOKING_FAILED: 'booking_failed',
  INVOICE_PAID: 'invoice-paid',
  DELIVERED: 'delivered',
  INVOICE_CREATED: 'invoice-created',
  INVOICE_SENT: 'invoice-sent',
  DISPATCHED: 'dispatched',
  IN_TRANSIT: 'in-transit',
  COMPLETED: 'completed',
  DRAFT: 'draft',
};

export const iconMap: any = {
  'Tailgate Pickup': {
    icon: Truck01,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'Pickup Appointment Required': {
    icon: Calendar,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'Residential Pickup': {
    icon: Home05,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'Trade Show Pickup': {
    icon: Building07,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'Limited Access Pickup': {
    icon: BezierCurve03,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'Threshold Pickup': {
    icon: Building01,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'After Hours / Weekend / Holiday Pickup': {
    icon: CalendarDate,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'Hold For Pickup': {
    icon: ClockFastForward,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },

  'Tailgate Delivery': {
    icon: Truck01,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'Residential Delivery': {
    icon: Home05,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'Trade Show Delivery': {
    icon: Building07,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'Limited Access Delivery': {
    icon: BezierCurve03,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'Delivery Appointment Required': {
    icon: Calendar,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'Threshold Delivery': {
    icon: Building01,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'Handbomb Delivery': {
    icon: ClockFastForward,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },

  'Protect From Freeze': {
    icon: ThermometerWarm,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'In-bond': {
    icon: FileCheck03,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'Dangerous Goods': {
    icon: PackageX,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  Tarps: {
    icon: BezierCurve03,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  Vented: {
    icon: Calendar,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'Tri-axle': {
    icon: Truck02,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  Team: {
    icon: User01,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  Frozen: {
    icon: Snowflake02,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  Expedite: {
    icon: ClockFastForward,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'Load Insurance': {
    icon: File02,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'Flatbed Pickup': {
    icon: Package,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'Flatbed Delivery': {
    icon: Package,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'Lumper Service': {
    icon: Truck01,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'Driver Assist': {
    icon: User03,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'After Hours Delivery': {
    icon: CalendarDate,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
  'Construction Site Delivery': {
    icon: Tool02,
    className: 'w-4 h-4 flex-none text-utilityGray800',
  },
};

export const COMMON_CONSTANTS = {
  DYNAMIC_CREATE_LABEL_TEXT: '{{DYNAMIC_INPUT}}',
};

// Dynamic badge configuration for classification types
export const CLASSIFICATION_BADGE_CONFIG = {
  [QUOTE_CLASSIFICATION.LTL]: {
    type: 'success',
    label: 'QuotingHub.Classification.LTL',
  },
  [QUOTE_CLASSIFICATION.FTL]: {
    type: 'lightblue',
    label: 'QuotingHub.Classification.FTL',
  },
  [QUOTE_CLASSIFICATION.VOLUME_LTL]: {
    type: 'pink',
    label: 'QuotingHub.Classification.Volume_LTL',
  },
} as const;

const ORDER_STATUS_LABELS = {
  [ORDER_STATUS.NEW]: 'New',
  [ORDER_STATUS.QUOTED]: 'Quoted',
  [ORDER_STATUS.EXPIRED]: 'Expired',
  [ORDER_STATUS.CANCELLED]: 'Cancelled',
  [ORDER_STATUS.BOOKED]: 'Booked',
  [ORDER_STATUS.BOOKING_IN_PROGRESS]: 'Booking In Progress',
  [ORDER_STATUS.BOOKING_FAILED]: 'Booking Failed',
  [ORDER_STATUS.INVOICE_PAID]: 'Invoice Paid',
  [ORDER_STATUS.DELIVERED]: 'Delivered',
  [ORDER_STATUS.INVOICE_CREATED]: 'Invoice Created',
  [ORDER_STATUS.INVOICE_SENT]: 'Invoice Sent',
  [ORDER_STATUS.DISPATCHED]: 'Dispatched',
  [ORDER_STATUS.IN_TRANSIT]: 'In Transit',
  [ORDER_STATUS.COMPLETED]: 'Completed',
  [ORDER_STATUS.DRAFT]: 'Drafted',
};

export const getBadgeLabelByOrderStatus = (status: string): string =>
  ORDER_STATUS_LABELS[status] || status;

export const MAX_LENGTH = {
  ALL_NUMBER_INPUT: 12,
  EXTENSION: 6,
  PHONE_NUMBER: 15,
  EAPNBR: 20,
  CONTACT_NAME: 50,
  EMAIL: 100,
  GOODS_CLASS: 1,
  UN_NUMBER: 15,
  AMOUNT: 8,
  TOTAL_RATES: 4,
  CALL_DURATION: 4,
  MAX_MARGIN_PERCENTAGE: 4,
  COMMODITY: 50,
};

export const CANADIAN_AREA_CODES = [
  '204',
  '226',
  '236',
  '249',
  '250',
  '289',
  '306',
  '343',
  '365',
  '403',
  '416',
  '418',
  '431',
  '437',
  '438',
  '450',
  '506',
  '514',
  '519',
  '548',
  '579',
  '581',
  '587',
  '604',
  '613',
  '639',
  '647',
  '672',
  '705',
  '709',
  '742',
  '778',
  '780',
  '782',
  '807',
  '819',
  '825',
  '867',
  '873',
  '902',
  '905',
];

export const currencyOptions = [
  {
    label: 'USD',
    value: 'USD',
  },
  {
    label: 'CAD',
    value: 'CAD',
  },
];
