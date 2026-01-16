import {
  FilterLines,
  SearchLg,
  PackageCheck,
} from '@untitled-ui/icons-react/build/cjs';
import { debounce } from 'lodash';
import moment from 'moment';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import ButtonCmp from 'src/components/ButtonCmp';
import CustomPagination from 'src/components/CustomPagination';
import DateRangePicker from 'src/components/DateRangePicker';
import InputText from 'src/components/InputText/InputText';
import NotFoundUI from 'src/components/NotFoundUI';
import PageSectionLayout from 'src/components/PageSectionLayout';
import Header from 'src/components/PageSectionLayout/Header/Header';
import SelectBox from 'src/components/SelectBox/SelectBox';
import TableCmp from 'src/components/TableCmp';
import TableTabButton from 'src/components/TableTabButton';
import { TABLE_IDS } from 'src/constants/common';
import { logError } from 'src/services/LoggingService';
import { orderList } from 'src/services/OrderService';
import {
  createDateWithoutTimezoneConversion,
  getDateRange,
  isValidJSON,
} from 'src/utils/CommonFunctions';

import FilterLayout from './FilterLayout';
import FilterModal from './modals/FilterModal';
import NewOrderRow from './NewOrderRow';
import {
  consigneeFilterOptions,
  END_TO_END_ORDER_HEAD_CELLS,
  INIT_E2E_ORDER_PARAMS,
  INIT_ROSE_ROCKET_ORDER_PARAMS,
  orderStatusOption,
  shipperFilterOptions,
  usersFilterOptions,
} from './order.const';
import NewOrderLoaderRow from './skeletons/NewOrderLoaderRow';

// eslint-disable-next-line max-lines-per-function
const Orders = () => {
  const navigate = useNavigate();

  const { t } = useTranslation();

  const { appearance, allTimeStartDateActual } = useSelector(
    (state: any) => state.basic
  );

  const [isOrdersListLoading, setIsOrdersListLoading] = useState<boolean>(true);

  const [orders, setOrders] = useState<any[]>([]);
  const [tabsData, setTabsData] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [isTabsLoading, setIsTabsLoading] = useState(false);
  const [isFilterView, setIsFilterView] = useState<any>({
    isShow: false,
    data: null,
  });

  // Date range states
  const [startDate, setStartDate] = useState<any>(null);
  const [endDate, setEndDate] = useState<any>(null);
  const [selectedTimeRange, setSelectedTimeRange] = useState<string>('custom');
  const [isPrevYearDisable, setIsPrevYearDisable] = useState<any>(false);
  const [allTimeStartDate, setAllTimeStartDate] = useState<any>('');

  // Initialize params with stored values using same pattern as timeFilter
  const [params, setParams] = useState(() => {
    const storedParams = sessionStorage.getItem(TABLE_IDS.ORDER_LIST);

    if (storedParams && isValidJSON(storedParams)) {
      const parsedParams = JSON.parse(storedParams);

      return {
        ...INIT_ROSE_ROCKET_ORDER_PARAMS,
        ...parsedParams.roseRocketParams,
      };
    }

    return INIT_ROSE_ROCKET_ORDER_PARAMS;
  });

  const [paramsForE2EOrder, setParamsForE2EOrder] = useState(() => {
    const storedParams = sessionStorage.getItem(TABLE_IDS.ORDER_LIST);

    if (storedParams && isValidJSON(storedParams)) {
      const parsedParams = JSON.parse(storedParams);

      // Initialize date states if dates exist in stored params
      if (parsedParams.e2eParams?.startDate) {
        setStartDate(moment(parsedParams.e2eParams.startDate).toDate());
      }

      if (parsedParams.e2eParams?.endDate) {
        setEndDate(moment(parsedParams.e2eParams.endDate).toDate());
      }

      return { ...INIT_E2E_ORDER_PARAMS, ...parsedParams.e2eParams };
    }

    return INIT_E2E_ORDER_PARAMS;
  });

  const [searchValue, setSearchValue] = useState(() => {
    const storedParams = sessionStorage.getItem(TABLE_IDS.ORDER_LIST);

    if (storedParams && isValidJSON(storedParams)) {
      const parsedParams = JSON.parse(storedParams);

      return parsedParams.searchValue || '';
    }

    return '';
  });

  const [isDisplayFilterModal, setIsDisplayFilterModal] = useState(false);
  const [filterCount, setFilterCount] = useState<number>(() => {
    const storedParams = sessionStorage.getItem(TABLE_IDS.ORDER_LIST);

    if (storedParams && isValidJSON(storedParams)) {
      const parsedParams = JSON.parse(storedParams);

      return parsedParams.filterCount || 0;
    }

    return 0;
  });

  const abortControllerRef = useRef<AbortController | null>(null);

  // Initialize allTimeStartDate
  useEffect(() => {
    const startOfLastYear = moment().subtract(1, 'years').startOf('year');
    const providedDate = moment(allTimeStartDateActual);

    if (providedDate.isBefore(startOfLastYear)) {
      setAllTimeStartDate(startOfLastYear.format('YYYY-MM-DD'));
    } else {
      setAllTimeStartDate(allTimeStartDateActual);
    }
  }, [allTimeStartDateActual]);

  // Initialize default tabs
  useEffect(() => {
    if (tabsData.length === 0) {
      setIsTabsLoading(true);
      const defaultTabs = [
        {
          value: 'all',
          name: 'All',
          count: 0,
        },
      ];

      setTabsData(defaultTabs);
      setIsTabsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (sessionStorage.getItem(TABLE_IDS.ORDER_LIST)) {
      return () => {
        // sessionStorage.removeItem(TABLE_IDS.ORDER_LIST); // Persist order list settings
      };
    }
  }, []);

  const searchDebounce = useCallback(
    debounce((search: string) => {
      setParamsForE2EOrder((old: any) => ({
        ...old,
        ...{ search, page: 1 },
      }));
    }, 700),
    []
  );

  const cancelApiCall = () => {
    abortControllerRef.current?.abort();
  };

  useEffect(() => {
    cancelApiCall();

    const orderListApiController = new AbortController();

    abortControllerRef.current = orderListApiController;

    orderList(paramsForE2EOrder, abortControllerRef.current.signal)
      .then((response: any) => {
        setOrders(response?.data);
        setIsOrdersListLoading(false);
      })
      .catch((error: any) => {
        // Ignore cancellation errors
        if (error?.name !== 'CanceledError' && error?.code !== 'ERR_CANCELED') {
          logError(error, {
            errorMessage: error?.message || 'Error fetching order list',
            errorLocation: 'Orders: orderList API',
            storeInDatabase: true,
            logToConsole: true,
          });
        }
      });

    return () => {
      orderListApiController.abort();
    };
  }, [paramsForE2EOrder, params]);

  const handleTabClick = (tab: any) => () => {
    if (tab?.value === activeTab) {
      return;
    }

    setActiveTab(tab?.value);
    setParamsForE2EOrder((old: any) => ({
      ...old,
      statusFilter: tab?.value === 'all' ? 'all' : tab?.value,
      page: 1,
    }));
  };

  const handleFilterView = (isShow: boolean) => () => {
    setIsFilterView({ isShow, data: null });
  };

  const handleFilter = (event: any) => {
    const { value } = event.target;
    setSearchValue(value);
    searchDebounce(value);
  };

  const handleDatePickerChange = (dates: any, type?: string) => {
    const [start, end] = dates;

    setStartDate(start);
    setEndDate(end);
    setSelectedTimeRange(type ?? 'custom');

    let startDT = start
      ? type === 'custom'
        ? moment(start).local().format('YYYY-MM-DD')
        : moment.utc(start).local().format('YYYY-MM-DD')
      : null;
    let endDT = end
      ? type === 'custom'
        ? moment(end).local().format('YYYY-MM-DD')
        : moment.utc(end).local().format('YYYY-MM-DD')
      : null;

    setParamsForE2EOrder((old: any) => ({
      ...old,
      startDate: startDT,
      endDate: endDT,
      page: 1,
    }));
  };

  const getFilterRange = (type?: string) => {
    const twoYearsAgo = moment().subtract(2, 'years').startOf('day');
    let startDT: any;
    let endDT: any;

    if (type === 'next') {
      const { start, end } = getDateRange(appearance, selectedTimeRange);
      const daysDiff = moment(end).diff(moment(start), 'days') + 1;
      const nextMonth = moment(end).add(1, 'day');

      startDT = nextMonth.toDate();
      endDT = moment(nextMonth)
        .add(daysDiff - 1, 'day')
        .toDate();

      if (moment(endDT).isAfter(moment(), 'day')) {
        endDT = moment().toDate();
      }

      setStartDate(startDT);
      setEndDate(endDT);
    } else if (type === 'prev') {
      const { start, end } = getDateRange(appearance, selectedTimeRange);
      const daysDiff = moment(end).diff(moment(start), 'days') + 1;
      const prevMonth = moment(start).subtract(daysDiff, 'day');

      if (prevMonth?.isSameOrBefore(twoYearsAgo, 'day')) {
        setIsPrevYearDisable(true);
      } else {
        setIsPrevYearDisable(false);
      }
      startDT = prevMonth.toDate();
      endDT = moment(prevMonth)
        .add(daysDiff - 1, 'day')
        .toDate();
      setStartDate(startDT);
      setEndDate(endDT);
    } else {
      if (!isPrevYearDisable) {
        const { start, end } = getDateRange(appearance, selectedTimeRange);
        const daysDiff = moment(end).diff(moment(start), 'days') + 1;
        const prevMonth = moment(start).subtract(daysDiff, 'day');

        if (prevMonth?.isSameOrBefore(twoYearsAgo, 'day')) {
          setIsPrevYearDisable(true);
        } else {
          setIsPrevYearDisable(false);
        }
        startDT = start ?? new Date();
        endDT = end ?? new Date();
        setStartDate(startDT);
        setEndDate(endDT);
      }
    }
  };

  const recordsPerPageArray = useMemo(
    () => [
      { label: '25', value: 25 },
      { label: '50', value: 50 },
      { label: '100', value: 100 },
    ],
    []
  );

  useEffect(() => {
    const storedStateString = sessionStorage.getItem(TABLE_IDS.ORDER_LIST);
    let currentState = {};

    if (storedStateString && isValidJSON(storedStateString)) {
      try {
        currentState = JSON.parse(storedStateString);
      } catch (error: any) {
        logError(error, {
          errorMessage: error?.message || 'Error while parsing stored state',
          errorLocation: 'Orders: useEffect',
          storeInDatabase: true,
          logToConsole: true,
        });

        currentState = {};
      }
    }

    const newState = {
      ...currentState,
      roseRocketParams: params,
      e2eParams: paramsForE2EOrder,
      filterCount: filterCount,
      searchValue: searchValue,
    };

    sessionStorage.setItem(TABLE_IDS.ORDER_LIST, JSON.stringify(newState));
  }, [params, paramsForE2EOrder, filterCount, searchValue]);

  useEffect(() => {
    let count = 0;

    const currentParams = paramsForE2EOrder;

    if (currentParams.startDate && currentParams.endDate) count += 1;
    if (currentParams.member !== 'all') count += 1;
    if (currentParams.team !== 'all') count += 1;
    if (currentParams.customer !== 'all') count += 1;
    if (currentParams.shipper !== 'all') count += 1;
    if (currentParams.consignee !== 'all') count += 1;

    setFilterCount(count);
  }, [params, paramsForE2EOrder]);

  return (
    <>
      <PageSectionLayout
        header={
          <Header
            title={t('Common.orders')}
            Icon={PackageCheck}
            rightClassName="sms:!flex-row !flex-col"
            isShowNotificationBox
          />
        }
      >
        <div className="table-box-wrap w-full flex justify-between flex-col">
          <div
            className={`transition-all duration-300 ${
              isFilterView.isShow ? 'h-[90px]' : 'h-[45px]'
            }`}
          >
            {isFilterView.isShow ? (
              <FilterLayout
                onSave={() => {}}
                isSaveBtn={false}
                onCancel={handleFilterView(false)}
                search={searchValue}
                handleSearchChange={handleFilter}
                isSaveEnable={false}
                isLoading={false}
              >
                <>
                  <SelectBox
                    parentClassName={`filter-view-selectbox filter-view-selectbox-custom ${
                      paramsForE2EOrder.statusFilter !== 'all'
                        ? 'filter-selectbox-with-value'
                        : 'filter-selectbox-with-no-value'
                    }`}
                    SelectDropdownWrapClass="filter-select-dropdown-md"
                    name="status"
                    className="form_control"
                    options={orderStatusOption}
                    placeholder="Status"
                    isClearable={true}
                    value={
                      paramsForE2EOrder.statusFilter &&
                      paramsForE2EOrder.statusFilter !== 'all'
                        ? orderStatusOption.filter(
                            (val: any) =>
                              paramsForE2EOrder.statusFilter === val?.value
                          )
                        : null
                    }
                    onChangeFunc={(event: any) => {
                      setParamsForE2EOrder((old: any) => ({
                        ...old,
                        statusFilter: event?.value ?? 'all',
                        page: 1,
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
                        paramsForE2EOrder?.startDate &&
                        paramsForE2EOrder?.endDate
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
                      placeholder="Date"
                      placeholderClassname="!font-semibold !text-textSecondary"
                    />
                  </div>

                  <SelectBox
                    parentClassName={`filter-view-selectbox filter-view-selectbox-custom ${
                      paramsForE2EOrder.member !== 'all'
                        ? 'filter-selectbox-with-value'
                        : 'filter-selectbox-with-no-value'
                    }`}
                    SelectDropdownWrapClass="filter-select-dropdown-md"
                    name="users"
                    className="form_control"
                    options={usersFilterOptions}
                    placeholder="Users"
                    isClearable={true}
                    value={
                      paramsForE2EOrder.member &&
                      paramsForE2EOrder.member !== 'all'
                        ? usersFilterOptions.filter(
                            (val: any) =>
                              paramsForE2EOrder.member === val?.value
                          )
                        : null
                    }
                    onChangeFunc={(event: any) => {
                      setParamsForE2EOrder((old: any) => ({
                        ...old,
                        member: event?.value ?? 'all',
                        page: 1,
                      }));
                    }}
                  />

                  <SelectBox
                    parentClassName={`filter-view-selectbox filter-view-selectbox-custom ${
                      paramsForE2EOrder.shipper !== 'all'
                        ? 'filter-selectbox-with-value'
                        : 'filter-selectbox-with-no-value'
                    }`}
                    SelectDropdownWrapClass="filter-select-dropdown-md"
                    name="shipper"
                    className="form_control"
                    options={shipperFilterOptions}
                    placeholder="Shippers"
                    isClearable={true}
                    value={
                      paramsForE2EOrder.shipper &&
                      paramsForE2EOrder.shipper !== 'all'
                        ? shipperFilterOptions.filter(
                            (val: any) =>
                              paramsForE2EOrder.shipper === val?.value
                          )
                        : null
                    }
                    onChangeFunc={(event: any) => {
                      setParamsForE2EOrder((old: any) => ({
                        ...old,
                        shipper: event?.value ?? 'all',
                        page: 1,
                      }));
                    }}
                  />

                  <SelectBox
                    parentClassName={`filter-view-selectbox filter-view-selectbox-custom ${
                      paramsForE2EOrder.consignee !== 'all'
                        ? 'filter-selectbox-with-value'
                        : 'filter-selectbox-with-no-value'
                    }`}
                    SelectDropdownWrapClass="filter-select-dropdown-md"
                    name="consignee"
                    className="form_control"
                    options={consigneeFilterOptions}
                    placeholder="Consignees"
                    isClearable={true}
                    value={
                      paramsForE2EOrder.consignee &&
                      paramsForE2EOrder.consignee !== 'all'
                        ? consigneeFilterOptions.filter(
                            (val: any) =>
                              paramsForE2EOrder.consignee === val?.value
                          )
                        : null
                    }
                    onChangeFunc={(event: any) => {
                      setParamsForE2EOrder((old: any) => ({
                        ...old,
                        consignee: event?.value ?? 'all',
                        page: 1,
                      }));
                    }}
                  />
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
                      isShowAction={false}
                      tabTextClass="!max-w-[104px] truncate"
                      handleOnClick={handleTabClick}
                      handleOutSideClick={() => {}}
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
                  inputName="searchOrder"
                  placeholder={t('Common.Search')}
                  className="bg-white focus:bg-white pl-8 pr-7 placeholder:text-gray500 shadow-sm font-normal search-input"
                  icon={
                    <SearchLg className="absolute top-1/2 -translate-y-1/2 left-2 text-grayText h-4 w-4" />
                  }
                  value={searchValue}
                  inputType="text"
                  onChangeFunc={(e) => {
                    setSearchValue(e.target.value);
                    searchDebounce(e.target.value);
                  }}
                  parentClassName="table-searchInput max-mdm:flex-1 max-smd:flex-[0_0_100%] hidden flex-none"
                  isClearable={true}
                />
                <div className="table-recordsPerPage flex-none">
                  <SelectBox
                    name="recordsPerPageGroup"
                    id="recordsPerPageGroup"
                    className="form_control shadow"
                    size="sm"
                    options={recordsPerPageArray}
                    onChangeFunc={(event: any) => {
                      setParamsForE2EOrder((old: any) => ({
                        ...old,
                        limit: event.value,
                        page: 1,
                      }));
                    }}
                    isSearchable={false}
                    value={recordsPerPageArray.find(
                      (val: any) => val.value === paramsForE2EOrder.limit
                    )}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex-1 w-full">
            <div className="overflow-x-auto custom-scrollbar scrollbar-hide">
              <TableCmp
                headCells={END_TO_END_ORDER_HEAD_CELLS}
                params={paramsForE2EOrder}
                setParams={setParamsForE2EOrder}
                tableDataArr={orders}
                TableLoaderRowCmp={NewOrderLoaderRow}
                TableRowCmp={NewOrderRow}
                isTableDataLoading={isOrdersListLoading}
                tableRowCmpProps={{
                  navigate,
                }}
                tableRowHeight="sm"
                numberOfSkeletonRows={20}
                isTableRowClickable={true}
              />
            </div>
            {!orders.length && !isOrdersListLoading && (
              <NotFoundUI
                title={t('Common.No_Orders_Found')}
                desc={t('Orders.There_are_no_data_for_orders')}
                containerClassName="min-h-[calc(100%_-_172.5px)] !h-auto"
                iconClassName="!hidden"
                iconSecondaryClassName="!flex"
                isEmptyBackground={true}
                iconSecondary={<SearchLg className="w-5 h-5 text-primary" />}
              />
            )}
          </div>

          <div className="w-full bg-white rounded-b-xl">
            <CustomPagination
              recordsPerPage={paramsForE2EOrder.limit}
              totalRecords={0}
              currentPage={paramsForE2EOrder.page}
              handlePagination={(page: number) => {
                setParamsForE2EOrder((old: any) => ({ ...old, page }));
              }}
            />
          </div>
        </div>

        {isDisplayFilterModal && (
          <FilterModal
            handleClose={() => setIsDisplayFilterModal(false)}
            params={params}
            setFilterCount={setFilterCount}
            rates={[]}
            setParams={setParams}
            userList={[]}
          />
        )}
      </PageSectionLayout>
    </>
  );
};
export default Orders;
