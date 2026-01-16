import {
  Package,
  Truck01,
  Train,
  Signal01,
  ClockFastForward,
  Container,
  AlarmClockCheck,
  CheckCircle,
} from '@untitled-ui/icons-react/build/cjs';

export const serviceTypes = [
  { label: 'LTL', value: 'ltl', icon: Container },
  { label: 'FTL', value: 'ftl', icon: Truck01 },
  { label: 'Intermodal', value: 'intermodal', icon: Train },
  { label: 'Courier', value: 'courier', icon: Package },
];
export const urgencyOptions = [
  { label: 'Live', value: 'live', icon: Signal01 },
  { label: 'QFR', value: 'qfr', icon: ClockFastForward },
];
export const pickupRigidityOptions = [
  { label: 'Flexible', value: 'flexible', icon: Container },
  { label: 'Rigid', value: 'must-pickup', icon: AlarmClockCheck },
  { label: 'Ready Now', value: 'ready-now', icon: CheckCircle },
];
export const deliveryConstraintOptions = [
  { label: 'Flexible', value: 'flexible', icon: Container },
  { label: 'Rigid', value: 'must-deliver', icon: AlarmClockCheck },
];

export const pickupDateOptions = {
  flexible: [
    { label: 'Today or Tomorrow', value: 'today-tomorrow' },
    { label: 'Anytime this week', value: 'this-week' },
    { label: 'Next week', value: 'next-week' },
  ],
  mustPickup: [
    { label: 'Today', value: 'today' },
    { label: 'Tomorrow', value: 'tomorrow' },
  ],
};

export const inbondTypeList = [
  {
    name: '(IT) Immediate Transportation Bond',
    value: 'immediate-exportation',
  },
  {
    name: '(T&E) Transportation & Export Bond',
    value: 'transportation-and-exportation',
  },
];

export const inbondContactMethodList = [
  { name: 'Email', value: 'email-address' },
  { name: 'Phone', value: 'phone-number' },
  { name: 'Fax Number', value: 'fax-number' },
];

export const dangerTypeList = [
  { name: 'Limited Quantity', value: 'limited-quantity' },
  { name: '500 kg Exemption', value: 'exemption-500-kg' },
  { name: 'Fully Regulated', value: 'fully-regulated' },
];

export const packagingGroupOptions = [
  { label: 'PG I', value: 'PGI' },
  { label: 'PG II', value: 'PGII' },
  { label: 'PG III', value: 'PGIII' },
];

export const commoditiesList = [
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

export const requiredFields = [
  'handlingUnit',
  'handlingUnitNo',
  'weight',
  'itemLength',
  'width',
  'height',
  'freightClass',
  'commodityId',
  'sub',
];
