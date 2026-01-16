import {
  FilterLines,
  Package,
  PackagePlus,
  Plus,
  SearchLg,
  XClose,
  InfoCircle,
  Trash01,
} from '@untitled-ui/icons-react/build/cjs';
import { debounce, isEqual } from 'lodash';
import moment from 'moment';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import ButtonCmp from 'src/components/ButtonCmp';
import CustomPagination from 'src/components/CustomPagination';
import DateRangePicker from 'src/components/DateRangePicker';
import DeleteModal from 'src/components/DeleteModal';
import InputText from 'src/components/InputText/InputText';
import NotFoundUI from 'src/components/NotFoundUI';
import PageSectionLayout from 'src/components/PageSectionLayout';
import Header from 'src/components/PageSectionLayout/Header/Header';
import SelectBox from 'src/components/SelectBox/SelectBox';
import TableCmp from 'src/components/TableCmp';
import TableTabButton from 'src/components/TableTabButton';
import CreateViewModal from 'src/components/TableTabButton/CreateViewModal';
import { STATUS, TABLE_IDS, QUOTE_CLASSIFICATION } from 'src/constants/common';
import { PATH } from 'src/constants/path';
import { fetchShippers } from 'src/redux/address.slice';
import { fetchAllTeamMemberListOptions } from 'src/redux/basic.slice';
import { setOrderDetailsData } from 'src/redux/orders.slice';
import {
  setAddressDetails,
  setDimensions,
  setIsShowQuoteDetailModal,
  setIsViewQuote,
  setActiveTabQuote,
  setServices,
  isShowQuoteDetailModalData,
} from 'src/redux/Quoting.slice';
import { RootState, store } from 'src/redux/store';
import { listQuote, getQuote } from 'src/services/QuoteService';
import {
  createDateWithoutTimezoneConversion,
  getSelectBoxOptions,
  isValidJSON,
} from 'src/utils/CommonFunctions';
import WalToast from 'src/utils/WalToast';

import QuoteCustomerLoaderRow from './Component/QuoteCustomerLoaderRow';
import QuoteCustomerRow from './Component/QuoteCustomerRow';
import { setCreateQuoteData } from './CreateQuote/CreateQuote.slice';
import FilterLayout from './FilterLayout';
import FilterModal from './Modals/FilterModal';
import QuoteDetailModal from './Modals/QuoteDetailModal';
import SelectBillingAccount from './Modals/SelectBillingAccount';
import SelectDivision from './Modals/SelectDivision';
import { setTeamMemberOptions } from './quotingDashboard.helpers';

const recordsPerPageArray = [
  { label: '25', value: 25 },
  { label: '50', value: 50 },
  { label: '100', value: 100 },
];

const initParams: any = {
  search: '',
  sortType: 'desc',
  sortField: 'createdAt',
  page: 1,
  limit: 50,
  status: STATUS.ALL,
};

const initCounter = {
  All: 0,
  Opened: 0,
  Active: 0,
  Won: 0,
  Lost: 0,
  Expired: 0,
  Archived: 0,
  NoQuote: 0,
};

const initAction = {
  create_view: false,
  delete_view: false,
  rename_view: false,
  duplicate_view: false,
  data: null,
};

const STATUS_OPTION = [
  {
    label: 'All',
    value: STATUS.ALL,
  },
  {
    label: 'Requested',
    value: STATUS.OPENED,
  },
  {
    label: 'Quoted',
    value: STATUS.ACTIVE,
  },
  {
    label: 'Booked',
    value: STATUS.BOOKED,
  },
];

const CLASSIFICATION_OPTIONS = [
  {
    label: 'LTL',
    value: QUOTE_CLASSIFICATION.LTL,
  },
  {
    label: 'FTL',
    value: QUOTE_CLASSIFICATION.FTL,
  },
];

const MyQuote = () => {
  const { t } = useTranslation();
  const { isTeamLoading, allTeamListOptions, allTeamMemberListOptions } =
    useSelector((state: any) => state.basic);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const uiState = useSelector((state: any) => state.MobileView);
  const { shippers: existingShippers, consignees: existingConsignees } =
    useSelector((state: any) => state.addresses);
  const editQuoteAbortControllerRef = useRef<AbortController | null>(null);

  const [counter] = useState(initCounter);
  const [tabsData, setTabsData] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<string | number>('All');
  const [isTabsLoading, setIsTabsLoading] = useState(false);
  const [viewNames, setViewNames] = useState<string[]>([]);
  const [isShowAction, setIsShowAction] = useState(false);
  const [action, setAction] = useState<any>(initAction);
  const [isError, setIsError] = useState(false);
  const [isFilterView, setIsFilterView] = useState<any>({
    isShow: false,
    data: null,
  });

  const [selectedTimeRange, setSelectedTimeRange] = useState<string>('custom');
  const [isPrevYearDisable, setIsPrevYearDisable] = useState<any>(false);
  const [startDate, setStartDate] = useState<any>(null);
  const [endDate, setEndDate] = useState<any>(null);
  const [allTimeStartDate] = useState<any>('');
  const [isShowSelectDivisionModal, setIsShowSelectDivisionModal] =
    useState(false);
  const [isShowSelectBillingAccountModal, setIsShowSelectBillingAccountModal] =
    useState(false);

  const statuses = useMemo(
    () => [
      {
        id: 3,
        value: 'Active',
        name: t('Common.Quoted'),
        counter: counter.Active,
      },
      {
        id: 4,
        value: 'Won',
        name: t('Common.Won'),
        counter: counter.Won,
      },
      {
        id: 5,
        value: 'Lost',
        name: 'Lost',
        counter: counter.Lost,
      },
      {
        id: 6,
        value: 'Expired',
        name: t('Common.Expired'),
        counter: counter.Expired,
      },
      {
        id: 7,
        value: 'Archived',
        name: t('Common.Archived'),
        counter: counter.Archived,
      },
    ],
    [counter]
  );
  const statusArr = getSelectBoxOptions(statuses, 'value', 'name');

  const [params, setParams] = useState(() => {
    const storedParams = localStorage.getItem(TABLE_IDS.CREDIT_DASHBOARD);

    if (storedParams && isValidJSON(storedParams)) {
      const parsedParams = JSON.parse(storedParams);

      // Migrate old filter structure to direct fields
      if (parsedParams.filter) {
        const migratedParams = {
          ...parsedParams,
          status:
            parsedParams.filter.status ||
            parsedParams.status ||
            initParams.status,
          classification:
            parsedParams.filter.classification ||
            parsedParams.classification ||
            null,
        };
        delete migratedParams.filter;

        return migratedParams;
      }

      return parsedParams;
    }

    return initParams;
  });
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [quoteList, setQuoteList] = useState<any>([]);
  const [totals, setTotals] = useState(0);
  const [filterCount, setFilterCount] = useState<number>(0);
  const [searchApplied, setSearchApplied] = useState(false);
  const [showLoader, setShowLoader] = useState(false);
  const [selectedEditQuoteId, setSelectedEditQuoteId] = useState(null);
  const isShowQuoteDetailModal = useSelector(isShowQuoteDetailModalData);
  const [isDisplayFilterModal, setIsDisplayFilterModal] = useState(false);
  const [teamMemberListOptions, setTeamMemberListOptions] = useState<any[]>([]);
  const [selectedUserOption, setSelectedUserOption] = useState<any>(null);
  const currentUser = useSelector((state: RootState) => state.auth.currentUser);

  const isParamsChanged = (filterViewData: any, currentParams: any) => {
    if (!filterViewData?.appliedFilters) return false;

    const hasChanges =
      filterViewData.appliedFilters.search !== currentParams.search ||
      filterViewData.appliedFilters.status !== currentParams.status ||
      filterViewData.appliedFilters.classification !==
        currentParams.classification ||
      filterViewData.appliedSorting?.sortType !== currentParams.sortType ||
      filterViewData.appliedSorting?.sortField !== currentParams.sortField;

    return hasChanges;
  };

  const isSaveEnable = useMemo(() => {
    const isParamsChangedValue = isParamsChanged(isFilterView?.data, params);

    return isParamsChangedValue;
  }, [
    params?.status,
    params?.classification,
    params?.search,
    params?.sortType,
    params?.sortField,
    isFilterView?.data,
  ]);

  // Initialize default tabs
  useEffect(() => {
    if (tabsData.length === 0) {
      setIsTabsLoading(true);
      const defaultTabs = [
        {
          value: 'All',
          name: 'All',
          count: 0,
        },
        {
          value: STATUS.OPENED,
          name: 'Requested',
          count: 0,
        },
        {
          value: STATUS.ACTIVE,
          name: t('Common.Quoted'),
          count: 0,
        },
        {
          value: STATUS.BOOKED,
          name: t('Common.Booked'),
          count: 0,
        },
      ];

      setTabsData(defaultTabs);
      setViewNames([]);
      setIsTabsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isTeamLoading) {
      setTeamMemberListOptions(
        setTeamMemberOptions(
          params?.team,
          params?.member,
          allTeamMemberListOptions
        )
      );
    }
  }, [isTeamLoading]);

  useEffect(() => {
    if (params?.team === 'all') {
      if (allTeamMemberListOptions && allTeamMemberListOptions.length > 0) {
        setTeamMemberListOptions(
          setTeamMemberOptions(
            params?.team,
            params?.member,
            allTeamMemberListOptions
          )
        );
      }
    } else if (params?.team) {
      const teamMembers = allTeamListOptions?.find(
        (tm: any) => tm.id === params?.team
      )?.members;

      if (teamMembers && teamMembers.length > 0) {
        setTeamMemberListOptions(
          setTeamMemberOptions(params?.team, params?.member, teamMembers)
        );
      }
    }
  }, [params?.team, allTeamMemberListOptions, allTeamListOptions]);

  useEffect(() => {
    if (!params?.team && params?.member === 'all') {
      setTeamMemberListOptions(
        setTeamMemberOptions(
          params?.team,
          params?.member,
          allTeamMemberListOptions
        )
      );
    }

    if (params?.member && params?.member !== 'all') {
      const selectedMember = teamMemberListOptions.filter(
        (user: any) => params?.member === user.value
      );

      setSelectedUserOption(selectedMember);
    } else {
      setSelectedUserOption(null);
    }
  }, [params?.member, teamMemberListOptions]);

  const handleDatePickerChange = (date: any, type: any) => {
    const [start, end] = date;
    setSelectedTimeRange(type);

    const twoYearsAgo = moment().subtract(1, 'years').startOf('year');
    const daysDiff = moment(end).diff(moment(start), 'days') + 1;
    const prevMonth = moment(start).subtract(daysDiff, 'day');

    if (prevMonth.isSameOrBefore(twoYearsAgo, 'days')) {
      setIsPrevYearDisable(true);
    } else {
      setIsPrevYearDisable(false);
    }

    const finalStartDate = start ?? null;
    const finalEndDate = end ? end ?? null : start ?? null;

    setStartDate(finalStartDate);
    setEndDate(finalEndDate);

    // Update params with startDate and endDate for API payload in YYYY-MM-DD format
    setParams((old: any) => ({
      ...old,
      page: 1,
      startDate: finalStartDate
        ? moment(finalStartDate).format('YYYY-MM-DD')
        : null,
      endDate: finalEndDate ? moment(finalEndDate).format('YYYY-MM-DD') : null,
    }));
  };

  const getFilterRange = (type?: string) => {
    var startDT = new Date();
    var endDT = new Date();
    const currentYear = new Date().getFullYear();
    const twoYearsAgo = moment().subtract(1, 'years').startOf('year');

    if (type === 'prev' && !isPrevYearDisable) {
      if (selectedTimeRange === 'yearly') {
        startDT = moment(startDate).subtract(1, 'year').toDate();
        endDT = moment(endDate).subtract(1, 'year').toDate();
        const prevMonth = moment(moment(startDate, 'YYYY'))
          .subtract(1, 'year')
          .format('YYYY');

        if (currentYear - parseInt(prevMonth) >= 1) {
          setIsPrevYearDisable(true);
        } else {
          setIsPrevYearDisable(false);
        }
      } else if (selectedTimeRange === 'weekly') {
        startDT = moment(endDate).subtract(1, 'week').isoWeekday(0).toDate();
        endDT = moment(endDate).subtract(1, 'week').isoWeekday(6).toDate();
        const prevMonth = moment(startDate).subtract(1, 'week');

        if (prevMonth.isSameOrBefore(twoYearsAgo, 'week')) {
          setIsPrevYearDisable(true);
        } else {
          setIsPrevYearDisable(false);
        }
      } else if (selectedTimeRange === 'monthly') {
        startDT = moment(startDate)
          .subtract(1, 'months')
          .startOf('month')
          .toDate();
        endDT = moment(startDate).subtract(1, 'months').endOf('month').toDate();
        const prevMonth = moment(startDate).subtract(1, 'months');

        if (prevMonth.isSameOrBefore(twoYearsAgo, 'month')) {
          setIsPrevYearDisable(true);
        } else {
          setIsPrevYearDisable(false);
        }
      } else if (selectedTimeRange === 'daily') {
        startDT = moment(startDate).subtract(1, 'days').toDate();
        endDT = moment(endDate).subtract(1, 'days').toDate();
        const prevMonth = moment(startDate).subtract(1, 'day');

        if (prevMonth.isSameOrBefore(twoYearsAgo, 'day')) {
          setIsPrevYearDisable(true);
        } else {
          setIsPrevYearDisable(false);
        }
      }
      setStartDate(startDT);
      setEndDate(endDT);
      // Update params with new date range for API payload in YYYY-MM-DD format
      setParams((old: any) => ({
        ...old,
        page: 1,
        startDate: moment(startDT).format('YYYY-MM-DD'),
        endDate: moment(endDT).format('YYYY-MM-DD'),
      }));
    } else if (type === 'next') {
      if (selectedTimeRange === 'yearly') {
        startDT = moment(startDate).add(1, 'year').toDate();
        endDT = moment(endDate).add(1, 'year').toDate();
      } else if (selectedTimeRange === 'weekly') {
        startDT = moment(startDate).add(1, 'week').isoWeekday(0).toDate();
        endDT = moment(startDate).add(1, 'week').isoWeekday(6).toDate();
      } else if (selectedTimeRange === 'monthly') {
        startDT = moment(startDate).add(1, 'months').startOf('month').toDate();
        endDT = moment(startDate).add(1, 'months').endOf('month').toDate();
      } else if (selectedTimeRange === 'daily') {
        startDT = moment(startDate).add(1, 'days').toDate();
        endDT = moment(endDate).add(1, 'days').toDate();
      }
      setStartDate(startDT);
      setEndDate(endDT);
      // Update params with new date range for API payload in YYYY-MM-DD format
      setParams((old: any) => ({
        ...old,
        page: 1,
        startDate: moment(startDT).format('YYYY-MM-DD'),
        endDate: moment(endDT).format('YYYY-MM-DD'),
      }));
    }
  };

  const headCellsQuoted = useMemo(() => {
    const hasData = quoteList.length > 0 && !isLoading;

    return [
      {
        id: 'code',
        name: t('Common.User'),
        sortable: hasData,
        visible: true,
        rowClassName: '!pl-[32px] min-w-[11rem] w-[11rem] max-w-[11rem]',
      },
      {
        id: 'status',
        name: t('Common.Status'),
        sortable: hasData,
        visible: true,
        rowClassName: 'min-w-[135px] max-w-[135px] w-[135px]',
      },
      {
        id: 'classification',
        name: t('Common.Type'),
        sortable: hasData,
        visible: true,
        rowClassName: 'min-w-[125px] max-w-[125px] w-[125px]',
      },
      {
        id: 'shipperFullAddress',
        name: `${t('Common.From')}`,
        sortable: hasData,
        visible: true,
        rowClassName:
          'xxl:max-w-44 xxl:w-44 xxl:min-w-44 w-40 max-w-40 min-w-40',
      },
      {
        id: 'consigneeFullAddress',
        name: `${t('Common.To')}`,
        sortable: hasData,
        visible: true,
        rowClassName:
          'xxl:max-w-44 xxl:w-44 xxl:min-w-44 w-40 max-w-40 min-w-40',
      },
      {
        id: 'createdAt',
        name: t('Common.Creation_Date'),
        sortable: hasData,
        visible: true,
        rowClassName: 'min-w-44 w-44 max-w-44',
      },
      {
        id: 'pickupDate',
        name: t('Common.Pickup_Date'),
        sortable: hasData,
        visible: true,
        rowClassName: 'min-w-[160px] w-[160px] max-w-[160px]',
      },
      {
        id: 'totalUnits',
        name: t('Common.Load_Details'),
        sortable: hasData,
        visible: true,
        rowClassName: 'min-w-[145px] w-[145px] max-w-[145px]',
      },
      {
        id: 'totalWeight',
        name: t('Common.Total_Weight'),
        sortable: hasData,
        visible: true,
        rowClassName: 'min-w-[135px] w-[135px] max-w-[135px]',
      },
      {
        id: 'action',
        // visible: hasRoleV2('admin') ? true : false,
        rowClassName: 'w-[65px] max-w-[65px] min-w-[65px]',
      },
    ];
  }, [quoteList.length, isLoading]);

  const fetchCustomerOnboardingData = async () => {
    setIsLoading(true);
    setQuoteList([]);

    try {
      const customerOnboardingResponse = (await listQuote(params)) as any;

      if (customerOnboardingResponse?.data) {
        setQuoteList(
          customerOnboardingResponse?.data?.map((item: any) => ({
            ...item,
            fullName: `${item?.userData?.firstName}  ${item?.userData?.lastName}`,
          }))
        );
      }

      setTotals(customerOnboardingResponse?.pagination?.totalRecords);

      setIsLoading(false);
    } catch (e: any) {
      if (e.code === 'ERR_CANCELED') {
        return;
      }
      setIsLoading(false);
    }
  };

  useEffect(() => {
    dispatch(fetchAllTeamMemberListOptions() as any);
  }, []);

  // Reset modal state when component mounts and unmounts to prevent conflicts with other routes
  useEffect(() => {
    dispatch(setIsShowQuoteDetailModal(false));

    return () => {
      dispatch(setIsShowQuoteDetailModal(false));
    };
  }, [dispatch]);

  useEffect(() => {
    fetchCustomerOnboardingData();
  }, [params]);

  useEffect(() => {
    let fCount = 0;
    if (params?.startDate && params?.endDate) fCount += 1;
    if (params.member !== 'all' && params.member) fCount += 1;
    if (params.classification && params.classification !== 'all') fCount += 1;

    if (params.classification && params.classification !== 'all')
      if (uiState.isMobile || uiState.currentBreakpoint === 'SM') {
        if (params.status != 'All') fCount += 1;
      }

    setFilterCount(fCount);
  }, [params]);

  useEffect(() => {
    const defaultParams = {
      search: '',
      sortType: 'desc',
      sortField: 'createdAt',
      page: 1,
      limit: 50,
      startDate: null,
      endDate: null,
      status: 'All',
    };

    if (!isEqual(defaultParams, params)) {
      setSearchApplied(true);
    } else {
      setSearchApplied(false);
    }
  }, [params]);

  const searchDebounce = useCallback(
    debounce(
      (debSearch: string) =>
        setParams((old: any) => ({ ...old, ...{ search: debSearch } })),
      700
    ),
    []
  );

  const handleFilter = (event: any) => {
    const { name, value } = event.target;

    if (name === 'searchQuote') {
      setSearch(value);
      searchDebounce(value);
    }
  };

  const onClearFilter = () => {
    if (uiState.isMobile || uiState.currentBreakpoint === 'SM') {
      setParams(initParams);
    } else {
      setParams((old: any) => ({
        ...old,
        page: 1,
        startDate: null,
        endDate: null,
        team: 'all',
        member: 'all',
        classification: null,
      }));
    }

    setFilterCount(0);
  };

  const onNewQuote = () => {
    if (currentUser?.divisions?.length > 1) {
      setIsShowSelectDivisionModal(true);

      return;
    }

    // If only one division, set it and check billing accounts
    const singleDivision = currentUser?.divisions?.[0];
    dispatch(
      setCreateQuoteData({
        data: { divisionId: singleDivision?.id },
      })
    );

    // Check billing accounts for the single division
    const billingAccounts = singleDivision?.customerBillingAccount || [];

    if (billingAccounts.length > 1) {
      setIsShowSelectBillingAccountModal(true);
    } else if (billingAccounts.length === 1) {
      dispatch(
        setCreateQuoteData({
          data: { customerBillingAccountId: billingAccounts[0]?.id },
        })
      );
      navigate(PATH.CREATE_QUOTE);
    } else {
      navigate(PATH.CREATE_QUOTE);
    }
  };

  const handleCloseSelectDivisionModal = () => {
    setIsShowSelectDivisionModal(false);
  };

  const handleDivisionSelected = (selectedDivisionId: number) => {
    const selectedDivision = currentUser?.divisions?.find(
      (div: any) => div.id === selectedDivisionId
    );

    if (!selectedDivision) {
      navigate(PATH.CREATE_QUOTE);

      return;
    }

    const billingAccounts = selectedDivision?.customerBillingAccount || [];

    if (billingAccounts.length > 1) {
      setIsShowSelectBillingAccountModal(true);
    } else if (billingAccounts.length === 1) {
      dispatch(
        setCreateQuoteData({
          data: { customerBillingAccountId: billingAccounts[0]?.id },
        })
      );
      navigate(PATH.CREATE_QUOTE);
    } else {
      navigate(PATH.CREATE_QUOTE);
    }
  };

  const handleCloseSelectBillingAccountModal = () => {
    setIsShowSelectBillingAccountModal(false);
  };

  const handlePagination = (page: number) => {
    setParams({ ...params, page });
  };

  const editQuote = async (quote: any) => {
    try {
      setShowLoader(true);
      editQuoteAbortControllerRef.current?.abort();
      editQuoteAbortControllerRef.current = new AbortController();

      setSelectedEditQuoteId(quote.id);

      if (quote && quote?.id) {
        try {
          let shippersData: any[] = [];
          let consigneesData: any[] = [];

          if (existingShippers && existingShippers.length > 0) {
            // Use existing Redux data
            shippersData = existingShippers;
            consigneesData = existingConsignees || [];
          } else {
            // Use Redux thunk to fetch - this sets loading state and prevents race conditions
            // The thunk will update Redux state, which useAddressDetails hook will use
            await dispatch(fetchShippers() as any);

            // Get updated data from Redux state after fetch completes
            const state = store.getState();
            shippersData = state.addresses?.shippers || [];
            consigneesData = state.addresses?.consignees || [];
          }

          // Set orderDetailsData with shippers and consignees for AddressTab
          dispatch(
            setOrderDetailsData({
              shippers: shippersData,
              consignees: consigneesData,
              shipperOptions: shippersData.map((s: any) => ({
                value: s.id,
                label: s.companyName,
              })),
              consigneeOptions: consigneesData.map((c: any) => ({
                value: c.id,
                label: c.companyName,
              })),
            })
          );
        } catch (shipperError) {
          console.log('Error fetching shippers:', shipperError);
          // Continue even if shipper fetch fails
        }

        // Fetch full quote details including dimensions and services
        const response = await getQuote(quote.id);

        if (response?.data && response?.status) {
          const { dimensions, selectedServices, ...rest } = response?.data ?? {
            dimensions: [],
            selectedServices: [],
          };

          // Set Redux state for QuoteDetailModal
          dispatch(setAddressDetails({ ...rest }));
          dispatch(setDimensions(dimensions || []));
          dispatch(setServices(selectedServices || []));
          dispatch(setIsViewQuote(false));
          dispatch(setActiveTabQuote('address'));
          dispatch(setIsShowQuoteDetailModal(true));
        } else {
          // Fallback to list data if getQuote fails
          const { dimensions, selectedServices, ...rest } = quote;

          // Set Redux state for QuoteDetailModal
          dispatch(setAddressDetails({ ...rest }));
          dispatch(setDimensions(dimensions || []));
          dispatch(setServices(selectedServices || []));
          dispatch(setIsViewQuote(false));
          dispatch(setActiveTabQuote('address'));
          dispatch(setIsShowQuoteDetailModal(true));
        }
      }
      setShowLoader(false);
    } catch (error: any) {
      console.log('🚀 ~ editQuote ~ error:', error);

      if (error.code !== 'ERR_CANCELED') {
        WalToast.error(
          error?.response?.data?.message ?? 'Something went wrong'
        );
      }
      setShowLoader(false);
    }
  };

  const onRowClick = (quote: any) => () => {
    navigate(`${PATH.MY_QUOTE}/${quote?.id}`, {
      state: {
        sourcePage: 'QuotingDashboard',
        ...quote,
      },
    });
  };

  const handleAction =
    (key: string, data: any = null) =>
    () => {
      setAction((old: any) => ({ ...old, [key]: true, data }));
    };

  const handleClose = useCallback(() => {
    setAction(initAction);
    setIsError(false);
  }, []);

  const handleOutSideClick = () => {
    setIsShowAction(false);
  };

  const handleTabClick = (tab: any) => () => {
    if (tab?.value === activeTab) {
      if (tab?.isIconShow) {
        setIsShowAction((old: any) => !old);
      }

      return;
    } else {
      setIsShowAction(false);

      if (tab?.appliedSorting) {
        setSearch(tab?.appliedFilters?.search || '');
        const updatedParams = {
          ...params,
          page: 1,
          search: tab?.appliedFilters?.search,
          sortType: tab?.appliedSorting?.sortType,
          sortField: tab?.appliedSorting?.sortField,
          status: tab?.appliedFilters?.status,
          classification: tab?.appliedFilters?.classification,
        };
        setParams(updatedParams);
      } else {
        setSearch('');
        const updatedParams = {
          ...initParams,
          status: tab.value,
        };
        setParams(updatedParams);
      }
      setActiveTab(tab?.value);
    }
  };

  const VIEW_ACTIONS = useMemo(
    () => [
      {
        icon: InfoCircle,
        label: 'Rename View',
        onClick: () => {
          const currentTabData = tabsData?.find(
            (item) => item.value === activeTab
          );
          handleAction('rename_view', {
            rename: true,
            id: activeTab,
            tabName: currentTabData?.name,
          })();
        },
      },
      {
        icon: Trash01,
        label: 'Delete View',
        onClick: () => {
          const currentTabData = tabsData?.find(
            (item) => item.value === activeTab
          );
          handleAction('delete_view', {
            view_name: currentTabData?.name || '',
          })();
        },
      },
    ],
    [activeTab, tabsData, handleAction]
  );

  const MODEL_TEXT = useMemo(() => {
    let title = 'Create New View';
    let primaryBtnText = t('Common.Save');

    if (action.rename_view) {
      title = 'Rename View';
    } else if (action.duplicate_view) {
      title = 'Duplicate View';
    } else {
      title = 'Create New View';
      primaryBtnText = 'Create View';
    }

    return { primaryBtnText, title };
  }, [action, t]);

  const handleSave = (data: any) => {
    // For now, just close the modal
    // In production, you would save to backend
    console.log('Save view:', data);
    handleClose();
  };

  const handleFilterView = (isShow: boolean) => () => {
    const currentTabData = tabsData?.find((item) => item.value === activeTab);

    if (isShow) {
      const addParamsValue = {
        appliedFilters: {
          status: params?.status,
          classification: params?.classification,
          search: params?.search,
        },
        appliedSorting: {
          sortType: params?.sortType,
          sortField: params?.sortField,
        },
      };
      const tabData = currentTabData?.isIconShow
        ? currentTabData
        : { ...currentTabData, ...addParamsValue };
      setIsFilterView({ isShow, data: tabData });
    } else {
      setIsFilterView({ isShow: false, data: null });
      setIsShowAction(false);

      if (isSaveEnable && currentTabData?.appliedFilters) {
        if (currentTabData?.isIconShow) {
          setSearch(currentTabData?.appliedFilters?.search || '');

          setParams((old: any) => ({
            ...old,
            search: currentTabData?.appliedFilters?.search,
            sortType: currentTabData?.appliedSorting?.sortType,
            sortField: currentTabData?.appliedSorting?.sortField,
            status: currentTabData?.appliedFilters?.status,
            classification: currentTabData?.appliedFilters?.classification,
          }));
        } else {
          setSearch('');

          setParams({
            ...initParams,
            status: currentTabData?.value,
          });
        }
      }
    }
  };

  const handleViewSave = () => {
    if (isFilterView.data?.isIconShow) {
      const payload = {
        id: isFilterView?.data?.id,
        name: isFilterView?.data?.name || '',
        appliedFilters: {
          search: params?.search || '',
          status: params?.status || 'All',
          classification: params?.classification || null,
        },
        appliedSorting: {
          sortType: params?.sortType || 'desc',
          sortField: params?.sortField || 'createdAt',
        },
      };
      console.log('Update view:', payload);
      // In production, call API to update view
      setIsFilterView({ isShow: false, data: null });
    } else {
      handleAction('create_view')();
    }
  };

  const handleStatusClassification = (field: string) => (event: any) => {
    setParams((old: any) => ({
      ...old,
      page: 1,
      [field]: event?.value ?? (field === 'status' ? 'All' : null),
    }));
  };

  const handleDeleteModal = useCallback(
    (status: boolean) => () => {
      if (status) {
        // Delete the view
        const newTabs = tabsData.filter((tab: any) => tab.value !== activeTab);
        setTabsData(newTabs);
        setViewNames((prev: any) =>
          prev.filter(
            (name: any) =>
              name !==
              tabsData?.find((tab: any) => tab.value === activeTab)?.name
          )
        );
        setActiveTab('All');
        setParams({
          ...initParams,
          status: 'All',
        });
        handleClose();
      } else {
        handleClose();
      }
    },
    [activeTab, tabsData]
  );

  return (
    <>
      <PageSectionLayout
        header={
          <Header
            title={t('QuotingHub.My_Quotes')}
            Icon={PackagePlus}
            mainContainerClassName="flex-nowrap !flex-row"
            leftClassName="!w-auto"
            rightClassName="!w-auto"
            isShowNotificationBox
            rightSideContent={
              <>
                <ButtonCmp
                  type="button"
                  className="btn-outline-primary"
                  onClick={onNewQuote}
                >
                  <div className="flex items-center gap-2">
                    <Plus className="text-primary w-4 h-4" />
                    {t('QuotingHub.Add_New_Quote')}
                  </div>
                </ButtonCmp>
              </>
            }
          />
        }
      >
        <div className="table-box-wrap w-full flex justify-between flex-col">
          <div
            className={`transition-all duration-300  ${
              isFilterView.isShow ? 'h-[90px]' : 'h-[45px]'
            }`}
          >
            {isFilterView.isShow ? (
              <FilterLayout
                onSave={handleViewSave}
                isSaveBtn={false}
                onCancel={handleFilterView(false)}
                search={search}
                handleSearchChange={handleFilter}
                isSaveEnable={isSaveEnable}
                isLoading={false}
              >
                <>
                  <SelectBox
                    parentClassName={`filter-view-selectbox filter-view-selectbox-custom ${
                      params?.status !== 'All'
                        ? 'filter-selectbox-with-value'
                        : 'filter-selectbox-with-no-value'
                    }`}
                    SelectDropdownWrapClass="filter-select-dropdown-md"
                    name="status"
                    required
                    className={`form_control`}
                    options={STATUS_OPTION}
                    placeholder={t('Common.Status')}
                    isClearable={true}
                    value={
                      params.status
                        ? STATUS_OPTION?.filter(
                            (val: any) => params.status === val?.value
                          )
                        : 'All'
                    }
                    onChangeFunc={handleStatusClassification('status')}
                  />

                  <SelectBox
                    parentClassName={`filter-view-selectbox filter-view-selectbox-custom ${
                      params?.classification
                        ? 'filter-selectbox-with-value'
                        : 'filter-selectbox-with-no-value'
                    }`}
                    name="classification"
                    className={`form_control`}
                    options={CLASSIFICATION_OPTIONS}
                    placeholder={t('Common.Type')}
                    isClearable={true}
                    value={
                      params.classification
                        ? CLASSIFICATION_OPTIONS?.filter(
                            (val: any) => params.classification === val?.value
                          )
                        : 'All'
                    }
                    onChangeFunc={handleStatusClassification('classification')}
                  />
                  <SelectBox
                    parentClassName={`filter-view-selectbox filter-view-selectbox-custom ${
                      params?.member && params?.member !== 'all'
                        ? 'filter-selectbox-with-value'
                        : 'filter-selectbox-with-no-value'
                    }`}
                    name="userListGroup"
                    required
                    className={`form_control`}
                    labelClassName="form_label mb-1.5 block"
                    SelectDropdownWrapClass="filter-select-dropdown-md"
                    options={teamMemberListOptions}
                    placeholder={t('Common.User')}
                    isClearable={true}
                    isSearchable={true}
                    value={selectedUserOption}
                    noOptionMessage={t(
                      'QuotingHub.QuotingAnalytics.No_Users_Found'
                    )}
                    onChangeFunc={(event: any) => {
                      // setUserSelected(event?.value ?? 'all');
                      setParams((old: any) => ({
                        ...old,
                        page: 1,
                        member: event?.value ?? 'all',
                      }));
                    }}
                  />
                  <div className="w-fit">
                    <DateRangePicker
                      minDate={moment()
                        .subtract(1, 'years')
                        .startOf('year')
                        .toDate()}
                      maxDate={createDateWithoutTimezoneConversion(moment())}
                      handleDatePickerChange={(dates: any, type?: string) =>
                        handleDatePickerChange(dates, type)
                      }
                      dateRangeWrapClass={`bg-white !rounded-md !h-[28px] ${
                        params?.startDate && params?.endDate
                          ? ''
                          : '!border-dashed'
                      }`}
                      selectedTimeRange={selectedTimeRange}
                      startDate={startDate}
                      endDate={endDate}
                      allTimeStartDate={allTimeStartDate}
                      showYearDropdown={false}
                      isShowDropDownIcon={false}
                      isPrevDisabled={isPrevYearDisable}
                      onPrevNextClick={(type: string) => getFilterRange(type)}
                      isClearable={true}
                      containerClassName="xls:left-0 xls:right-[unset] lg:left-[unset] lg:right-0 left-0"
                      parentClassName=""
                      textWrapClass="!justify-start flex-row-reverse !gap-x-1.5"
                      calendarClass="!mr-0"
                      placeholder={'Date'}
                      placeholderClassname="!font-semibold !text-textSecondary "
                    />
                  </div>
                </>
              </FilterLayout>
            ) : (
              <div className="table-bottom-header table-header-filter-space !gap-x-2 items-center !border-b border-utilityGray200 !flex-nowrap">
                <div className="table-header-bottom-left flex flex-1 scrollbar-hide">
                  <div className="flex items-center gap-x-1">
                    <TableTabButton
                      tabArray={tabsData}
                      tabParentClassName="whitespace-nowrap scrollbar-hide"
                      isActive={activeTab}
                      isTabDataInClick={true}
                      isShowAction={isShowAction}
                      viewActions={VIEW_ACTIONS}
                      tabTextClass="!max-w-[104px] truncate"
                      handleOnClick={handleTabClick}
                      handleOutSideClick={handleOutSideClick}
                      isSkeletonLoading={isTabsLoading}
                      skeletonCount={3}
                    />
                  </div>
                </div>
                <ButtonCmp
                  className="btn_secondary_black flex-none !px-2 !py-[5px] !gap-1"
                  onClick={handleFilterView(true)}
                >
                  <SearchLg className="w-4 h-4" />
                  <FilterLines className="w-4 h-4" />
                </ButtonCmp>
                <InputText
                  inputName="searchQuote"
                  placeholder={t('Common.Search')}
                  className="bg-white focus:bg-white pl-8 pr-7 placeholder:text-gray500 shadow-sm font-normal search-input "
                  icon={
                    <SearchLg className="absolute top-1/2 -translate-y-1/2 left-2 text-grayText h-4 w-4" />
                  }
                  value={search}
                  inputType="text"
                  onChangeFunc={handleFilter}
                  parentClassName="table-searchInput max-mdm:flex-1 max-smd:flex-[0_0_100%] hidden flex-none"
                  isClearable={true}
                />
                <ButtonCmp
                  type="submit"
                  className={`btn_secondary_black table-filter-btn hidden ${
                    filterCount > 0
                      ? 'border-borderSecondary hover:border-borderSecondary'
                      : ''
                  }`}
                  onClick={(e: any) => {
                    if (
                      e?.target?.id !== 'closeBtn' &&
                      e?.target?.parentElement?.id !== 'closeBtn'
                    )
                      setIsDisplayFilterModal(true);
                  }}
                  icon={<FilterLines className=" w-4 h-4 " />}
                >
                  Filters
                  {filterCount > 0 ? (
                    <>
                      <p className="filter-btn-selected">{filterCount}</p>
                      <XClose
                        className="w-4 h-4 text-primary700"
                        id="closeBtn"
                        onClick={(e: any) => {
                          e.preventDefault();
                          onClearFilter();
                        }}
                      />
                    </>
                  ) : (
                    ''
                  )}
                </ButtonCmp>
                <div className="table-recordsPerPage flex-none">
                  <SelectBox
                    name="recordsPerPageGroup"
                    id="recordsPerPageGroup"
                    className="form_control shadow"
                    size="sm"
                    options={recordsPerPageArray}
                    onChangeFunc={(event: any) => {
                      setParams((old: any) => {
                        if (old.limit === event.value) {
                          return old;
                        }

                        return {
                          ...old,
                          limit: event.value,
                          page: 1,
                        };
                      });
                    }}
                    isSearchable={false}
                    value={recordsPerPageArray.find(
                      (val: any) => val.value === params.limit
                    )}
                  />
                </div>
              </div>
            )}
          </div>

          <div data-test-id="userTest" className="flex-1 w-full">
            <div className="overflow-x-auto custom-scrollbar scrollbar-hide">
              {/* FOR HELP FLOW ADD "notification-row" CLASS IN TR - CHECK TABLECMP - SHOW WHEN HELP REQUEST RECIEVED OR RESOLVED */}
              <TableCmp
                headCells={headCellsQuoted}
                tableDataArr={quoteList}
                TableLoaderRowCmp={QuoteCustomerLoaderRow}
                TableRowCmp={QuoteCustomerRow}
                tableRowCmpProps={{
                  onRowClick: onRowClick,
                  showLoader,
                  editQuote,
                  selectedEditQuoteId,
                }}
                params={params}
                setParams={setParams}
                tableRowHeight="sm"
                isTableDataLoading={isLoading}
                numberOfSkeletonRows={20}
                isTableRowClickable={true}
              />
            </div>
            {!isLoading &&
              params?.status === 'Archived' &&
              quoteList.length <= 0 &&
              search && (
                <NotFoundUI
                  handleActionType={onNewQuote}
                  title={t('QuotingHub.No_Archived_Quotes_found')}
                  desc={t('QuotingHub.No_Archived_Quotes_found_desc')}
                  containerClassName="min-h-[calc(100%_-_172.5px)] !h-auto"
                  testId="wal-QuotingDashboard-dataNotFoundText"
                  iconClassName="!hidden"
                  iconSecondaryClassName="!flex"
                  iconSecondary={<SearchLg className="w-5 h-5 text-primary" />}
                />
              )}
            {!isLoading && params?.status === 'Archived' && !search && (
              <NotFoundUI
                handleActionType={onNewQuote}
                title={t('QuotingHub.Search_Archived_Quotes')}
                desc={t('QuotingHub.Search_Archived_Quotes_desc')}
                containerClassName="min-h-[calc(100%_-_172.5px)] !h-auto"
                testId="wal-QuotingDashboard-dataNotFoundText"
                iconClassName="!hidden"
                iconSecondaryClassName="!flex"
                iconSecondary={<SearchLg className="w-5 h-5 text-primary" />}
              />
            )}
            {quoteList.length <= 0 &&
              !isLoading &&
              params?.status !== 'Archived' && (
                <NotFoundUI
                  handleActionType={onNewQuote}
                  buttonText={
                    searchApplied ? '' : t('QuotingHub.Add_New_Quote')
                  }
                  title={
                    searchApplied
                      ? t('QuotingHub.No_Quotes_Found')
                      : t('QuotingHub.No_Quotes_Added')
                  }
                  desc={
                    searchApplied
                      ? t('QuotingHub.No_Quotes_Found_desc')
                      : t('QuotingHub.No_Quotes_Added_desc')
                  }
                  containerClassName="min-h-[calc(100%_-_172.5px)] !h-auto"
                  testId="wal-QuotingDashboard-dataNotFoundText"
                  iconClassName="!hidden"
                  iconSecondaryClassName="!flex"
                  contentClassName="before:!bg-none"
                  iconSecondary={
                    searchApplied ? (
                      <SearchLg className="w-5 h-5 text-primary" />
                    ) : (
                      <Package className="w-5 h-5 text-primary" />
                    )
                  }
                />
              )}
          </div>

          <div className="w-full bg-white rounded-b-xl">
            <CustomPagination
              recordsPerPage={params.limit}
              totalRecords={totals}
              currentPage={params.page}
              handlePagination={handlePagination}
            />
          </div>
        </div>
      </PageSectionLayout>

      {isShowQuoteDetailModal && (
        <QuoteDetailModal
          handleUpdate={() => {
            // Refresh the quote list after update
            fetchCustomerOnboardingData();
          }}
        />
      )}

      {isDisplayFilterModal && (
        <FilterModal
          handleClose={() => setIsDisplayFilterModal(false)}
          params={params}
          setFilterCount={setFilterCount}
          setParams={setParams}
          statusArr={statusArr}
        />
      )}

      {(action.create_view || action.rename_view || action.duplicate_view) && (
        <CreateViewModal
          title={MODEL_TEXT.title}
          primaryBtnText={MODEL_TEXT.primaryBtnText}
          handleClose={handleClose}
          handleSave={handleSave}
          isLoading={false}
          viewNames={viewNames}
          modalData={action?.data}
          isError={isError}
          setIsError={setIsError}
        />
      )}

      {action.delete_view && (
        <DeleteModal
          moduleTitle="Delete View"
          moduleDeleteModalContent={`Are you sure you want to delete the view "${action?.data?.view_name}"? This action cannot be undone.`}
          handleClose={handleDeleteModal}
          dangerBtnText={t('Common.Delete')}
          isDeleteLoading={false}
        />
      )}

      {isShowSelectDivisionModal && (
        <SelectDivision
          handleClose={handleCloseSelectDivisionModal}
          onDivisionSelected={handleDivisionSelected}
        />
      )}

      {isShowSelectBillingAccountModal && (
        <SelectBillingAccount
          handleClose={handleCloseSelectBillingAccountModal}
        />
      )}
    </>
  );
};

export default MyQuote;
