import {
  // Package,
  Truck01,
  // Train,
  Container,
  Signal01,
  ClockFastForward,
  AlarmClockCheck,
} from '@untitled-ui/icons-react/build/cjs';

export const SERVICE_TYPES = [
  { label: 'LTL', value: 'ltl', icon: Container },
  { label: 'FTL', value: 'ftl', icon: Truck01 },
  // { label: 'Intermodal', value: 'intermodal', icon: Train },
  // { label: 'Courier', value: 'courier', icon: Package },
];

export const URGENCY_OPTIONS = [
  { label: 'Live', value: 'live', icon: Signal01 },
  { label: 'QFR', value: 'qfr', icon: ClockFastForward },
];

export const SENSITIVITY_OPTIONS = [
  { label: 'Flexible', value: 'flexible', icon: Container },
  { label: 'Rigid', value: 'rigid', icon: AlarmClockCheck },
];

export const AVAILABILITY_OPTIONS = [
  { label: 'Today or Tomorrow', value: 'today_tomorrow' },
  { label: 'Anytime this week', value: 'this_week' },
  { label: 'Next week', value: 'next_week' },
];

export const FLEXIBLE_OPTIONS = {
  TODAY_OR_TOMORROW: 'today_tomorrow',
  ANYTIME_THIS_WEEK: 'this_week',
  NEXT_WEEK: 'next_week',
};

export const SENSITIVITY = {
  FLEXIBLE: 'flexible',
  RIGID: 'rigid',
};

export const COMMODITIES_LIST = [
  {
    label: 'Advertising Materials/Books/Magazines',
    value: 'advertising-materials-books-magazines',
  },
  {
    label: 'Agricultural Machinery and Implements',
    value: 'agricultural-machinery-implements',
  },
  {
    label: 'Air Conditioning Equipment Parts',
    value: 'air-conditioning-equipment-parts',
  },
  {
    label: 'Alcoholic Beverages/Beer Wine/Spirits',
    value: 'alcoholic-beverages-beer-wine-spirits',
  },
  {
    label: 'Aluminum, Plate, Sheet, Coil and Ingots',
    value: 'aluminum-plate-sheet-coil-ingots',
  },
  { label: 'Apparel, Wearing', value: 'apparel-wearing' },
  {
    label: 'Appliances, Household, Electric',
    value: 'appliances-household-electric',
  },
  { label: 'Asphalt Products', value: 'asphalt-products' },
  { label: 'Auto Parts and Accessories', value: 'auto-parts-accessories' },
  {
    label: 'Bagged Goods, Cement, Fertilizer, etc.',
    value: 'bagged-goods-cement-fertilizer',
  },
  { label: 'Batteries, Dry Cell', value: 'batteries-dry-cell' },
  { label: 'Bolts, Nuts and Screws', value: 'bolts-nuts-screws' },
  { label: 'Cement Bulk or Bags', value: 'cement-bulk-bags' },
  { label: 'Carpet/Floor Coverings', value: 'carpet-floor-coverings' },
  {
    label: 'Chemicals (dry) in cases or bags',
    value: 'chemicals-dry-cases-bags',
  },
  {
    label: 'Chemicals (liquid) in metal cans or drums',
    value: 'chemicals-liquid-metal-cans-drums',
  },
  {
    label: 'Construction Machinery (new)',
    value: 'construction-machinery-new',
  },
  { label: 'Contractors Equipment (new)', value: 'contractors-equipment-new' },
  { label: 'Engines/Motors all types', value: 'engines-motors-all-types' },
  {
    label: 'Food Products (non-perishable)',
    value: 'food-products-non-perishable',
  },
  { label: 'Grain', value: 'grain' },
];
