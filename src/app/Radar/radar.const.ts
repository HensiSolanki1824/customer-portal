export const dateArr = [
  { label: 'Day Before', value: 'day_before' },
  { label: 'Day Off', value: 'day_off' },
];

export const timeArr = [
  { label: '1 Hour Before Appointment', value: '1_hour_before_appointment' },
  { label: '2 Hour Before Appointment', value: '2_hour_before_appointment' },
];

export const followUpArr = [
  { label: 'Every 4 hours', value: '4' },
  { label: 'Every 6 hours', value: '6' },
  { label: 'Every 8 hours', value: '8' },
  { label: 'Every 10 hours', value: '10' },
];

export const filterStatusArr = [
  {
    value: 'pickup_all_status',
    label: 'All Status',
  },
  {
    value: 'booked',
    label: 'Booked',
  },
  {
    value: 'dispatched',
    label: 'Dispatched',
  },
];

export const filterServiceArr = [
  {
    value: 'all_service_type',
    label: 'All Service Types',
  },
  {
    value: 'ftl',
    label: 'FTL',
  },
  {
    value: 'volume_ltl',
    label: 'Volume LTL',
  },
  {
    value: 'ltl',
    label: 'LTL',
  },
];

export const tabArr = [
  {
    value: 'pickups',
    name: 'Pickups',
    count: 0,
  },
  {
    value: 'in-transit',
    name: 'In Transit',
    count: 0,
  },
  {
    value: 'delivered',
    name: 'Deliveries',
    count: 0,
  },
];

export const SortByFilter = [
  { label: 'Last Update Time', value: 'updatedAt' },
  { label: 'Pickup Date', value: 'expectedPickupTime' },
  { label: 'Customer', value: 'customerName' },
  { label: 'Estimated Time', value: 'expectedEstimatedDeliveryTime' },
];

export const clusterColors = {
  veryLow: '#B8BAF0', // Very light purple (2-4 markers)
  low: '#989AE5', // Light purple (5-9 markers)
  medium: '#7A7CE8', // Medium-light purple (10-19 markers)
  mediumHigh: '#5D5FD7', // Medium purple (20-49 markers)
  high: '#4A4DD4', // Dark purple (50-99 markers)
  veryHigh: '#3538CD', // Very dark purple (100+ markers)
};

export const regex = {
  replaceDash: /-/g,
};

export const statusName = {
  pickups: 'pickups',
  inTransit: 'in-transit',
  delivered: 'delivered',
};

export const viewTabArr = [
  {
    value: 'map_view',
    name: 'Map View',
  },
  {
    value: 'table_view',
    name: 'Table View',
  },
];
