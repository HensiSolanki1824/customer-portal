import { IWidgetData } from '../Modals/quoteDetailModal.interface';

export type IQuoteTab = 'address' | 'dimensions' | 'quote' | 'quote_detail';

export interface InitialState {
  quote: any;
  dimensions: any;
  addressDetails: any;
  loadLinkPosts: any;
  services: any;
  isShowQuoteDetailModal: boolean;
  activeTab: IQuoteTab;
  isViewQuote: boolean;
  activeQuotes: any[];
  commonCarrierRates: any[];
  spotQuoteRates: any[];
  currencyType: string;
  ratesTableCurrency: string;
  loadPostingTableCurrency: string;
  isStatusWonOrLost: boolean;
  isOpenPostToLoadBoard: boolean;
  loadPostingDetail: any;
  isViewLoadPost: boolean;
  customerOverview: ICustomerOverview;
  isRedirectedFromRateGatherAgent: boolean;
  quoteConnectedUsers: { src: string; alt: string }[] | [];
  predictiveIndex: any;
  routeDistance: number;
  isQuoteDetailsUpdated: boolean;
  isShowLinkThreadModal: boolean;
  showTranscriptPanel: boolean;
  selectedLeadData: any;
  commonCarriers: any;
  selectedCommonCarrierData: any;
  isShowCommonCarriersOverviewModal: boolean;
  selectedRateLoadPosting: any | null;
  isLoading: boolean;
  rateData: any[];
  rateCount: number;
  isRatesLoading: boolean;
  isSpotQuoteLoadingWhenEditQuoteDetail: boolean;
  isDimensionAvailableInQuote: boolean;
}

export interface IDatePickupForm {
  pickupDate: any;
}

export interface IDatePickupModel {
  handleClose: () => void;
}

export interface IAction {
  mode: string;
  shipper: boolean;
  consignee: boolean;
  tailgate: boolean;
  unusual: boolean;
  service: boolean;
  delivery: boolean;
  limitedAccess: boolean;
}

export interface ILimitedAccessDeliveryData {
  limitedAccessOther: string;
  selectedLimitedAccessType: string;
}

export interface IQuoteInfo {
  isLoading: boolean;
}

export interface ILoadPostingsTableRow {
  data: any;
  completeLoadPosting: (loadPosting: any) => void;
  repostLoadPosting: (loadPosting: any) => void;
  duplicateLoadPosting: (loadPosting: any) => void;
  deleteLoadPosting: (loadPosting: any) => void;
  isUpdateLoadPost: boolean;
  setIsUpdateLoadPost: (isUpdateLoadPost: boolean) => void;
  setIsShowDeleteConfirmation: (confirmation: boolean) => void;
}

export interface IQuoteInfo {
  isLoading: boolean;
}

export interface ILoadPostingTable {
  quoteDetails: any;
}

export interface ICustomerOverview {
  avgWinLoss: number;
  customerName: string;
  customerStrategy: string | null;
  customerTags: string;
  laneWinLoss: number;
  negotiation: string;
  isStrategyView: boolean;
  customerStatus: string | null;
}

export interface IRatesTable {
  setIsShowAddCarrierRateModal: (value: boolean) => void;
  handleAddRateModal: (data: any, action: 'add' | 'edit') => void;
  setIsRefresh: (value: boolean) => void;
  isRefresh: boolean;
}

export interface ILoadBoardRateRowProps {
  data: any;
  setIsCarrierMappingModalOpen: (value: boolean) => void;
  setShowEditRateModal: (value: boolean) => void;
  handleMoveToActiveQuote: (data: any) => void;
  setModalAction: (value: 'add' | 'edit' | '') => void;
  setShowRatesModal: (value: boolean) => void;
  setShowDeleteConfirmationModal: (value: boolean) => void;
  showTranscriptPanel: boolean;
  setShowTranscriptPanel: (value: boolean) => void;
  handleAddRateModal: (data: any, action: 'add' | 'edit') => void;
}

export type ChatType = 'internal' | 'customer';

export interface IMessages {
  getMessageCount: () => void;
}

export interface IWidgets {
  widgetsData: IWidgetData[] | [];
}

export interface ICommonCarrierRates {
  // setIsShowRequestSpotQuoteModal: (value: boolean) => void;
}
