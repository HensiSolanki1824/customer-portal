export {};
declare global {
  interface Window {
    google: any;
    TrimbleMaps: any;
    initMap: () => void;
    confetti: (option: any) => void;
    FULL_NAME: string;
    WEB_URL: string;
    API_URL: string;
    SERVER_URL: string;
    MODE: string;
    GOOGLE_API_KEY: string;
    REGION_CODE: string;
    TIMEZONE: string;
    ROSE_ROCKET_QUOTE_URL: string;
    ARCBEST_QUOTE_URL: string;
    ARCBEST_BOL_URL: string;
    POLARIS_QUOTE_URL: string;
    POLARIS_BOL_URL: string;
    DAY_ROSS_QUOTE_URL: string;
    DAY_ROSS_BOL_URL: string;
    FREIGHTCOM_QUOTE_URL: string;
    FREIGHTCOM_BOL_URL: string;
    MARITIME_ONTARIO_QUOTE_URL: string;
    MARITIME_ONTARIO_BOL_URL: string;
    CSA_QUOTE_URL: string;
    CSA_BOL_URL: string;
    PREFIX?: string;
    API_BASIC_TOKEN?: string;
    MAPBOX_ACCESSTOKEN?: string;
    ColorThief: any;
    WEB_APP_URL: any;
    GOOGLE_SIGNIN_CLIENT_ID: any;
    WAL_API_URL: any;
    // Socket.io related
    io: any;
  }

  interface Params {
    search?: string;
    sortType?: string;
    sortField?: string;
    page: number | 1;
    segment?: string;
    limit: number | 10;
    role?: string;
    status?: string;
    team?: string;
    member?: string;
    isRatesOnly?: boolean;
    filter?: {
      classification?: string;
    };
  }
}
