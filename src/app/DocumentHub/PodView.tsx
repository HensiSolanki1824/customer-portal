import { FilterLines, SearchLg } from '@untitled-ui/icons-react/build/cjs';
import { debounce } from 'lodash';
import moment from 'moment';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ButtonCmp from 'src/components/ButtonCmp';
import CustomPagination from 'src/components/CustomPagination';
import DateRangePicker from 'src/components/DateRangePicker';
import InputText from 'src/components/InputText/InputText';
import NotFoundUI from 'src/components/NotFoundUI';
import SelectBox from 'src/components/SelectBox/SelectBox';
import TableCmp from 'src/components/TableCmp';
import TableTabButton from 'src/components/TableTabButton';
import { createDateWithoutTimezoneConversion } from 'src/utils/CommonFunctions';

import PodLoaderRow from './components/PodLoaderRow';
// import PodRow from './components/PodRow';
import { dummyPodData } from './documentHub.const';
import FilterLayout from './FilterLayout';

const recordsPerPageArray = [
  { label: '10', value: 10 },
  { label: '20', value: 20 },
  { label: '50', value: 50 },
];

interface PodListViewProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  tabsData: any[];
  isTabsLoading: boolean;
}

const PodListView: React.FC<PodListViewProps> = ({
  activeTab,
  setActiveTab,
  tabsData,
  isTabsLoading,
}) => {
  const { t } = useTranslation();

  const initParams = {
    search: '',
    sortType: 'desc',
    sortField: 'createdAt',
    page: 1,
    limit: 10,
    startDate: null,
    endDate: null,
  };

  const [params, setParams] = useState(initParams);
  const [isLoading, setIsLoading] = useState(true);
  const [searchValue, setSearchValue] = useState('');
  const [documentList, setDocumentList] = useState<any>([]);
  const [totals, setTotals] = useState(0);
  const [isFilterView, setIsFilterView] = useState(false);
  const [filterCount, setFilterCount] = useState(0);

  // Date range states
  const [startDate, setStartDate] = useState<any>(null);
  const [endDate, setEndDate] = useState<any>(null);
  const [selectedTimeRange, setSelectedTimeRange] = useState<string>('custom');
  const [isPrevYearDisable, setIsPrevYearDisable] = useState<any>(false);

  const headCells = useMemo(() => {
    const hasData = documentList.length > 0 && !isLoading;

    return [
      {
        id: 'fileName',
        name: t('Common.File_Name'),
        rowClassName: 'w-[240px] min-w-[240px] max-w-[240px]',
        sortable: hasData,
      },
      {
        id: 'orderId',
        name: t('Common.Order_ID'),
        sortable: hasData,
        rowClassName: 'w-[200px] min-w-[200px] max-w-[200px]',
      },
      {
        id: 'dateUploaded',
        name: t('DocumentHub.Last_Updated'),
        sortable: hasData,
        rowClassName: 'w-[200px] min-w-[200px] max-w-[200px]',
      },
      {
        id: 'action',
        sortable: false,
        rowClassName: 'w-[50px] min-w-[50px] max-w-[50px]',
      },
    ];
  }, [t, documentList.length, isLoading]);

  const fetchPodData = async () => {
    setIsLoading(true);
    setDocumentList([]);

    setTimeout(() => {
      setDocumentList(dummyPodData);
      setTotals(dummyPodData.length);
      setIsLoading(false);
    }, 1000);
  };

  useEffect(() => {
    fetchPodData();
  }, []);

  useEffect(() => {
    let count = 0;
    if (params.startDate && params.endDate) count += 1;
    setFilterCount(count);
  }, [params]);

  const searchDebounce = useCallback(
    debounce((debSearch: string) => {
      setParams((old: any) => ({ ...old, search: debSearch, page: 1 }));
    }, 700),
    []
  );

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

    setParams((old: any) => ({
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
      const daysDiff = moment(endDate).diff(moment(startDate), 'days') + 1;
      const nextMonth = moment(endDate).add(1, 'day');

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
      const daysDiff = moment(endDate).diff(moment(startDate), 'days') + 1;
      const prevMonth = moment(startDate).subtract(daysDiff, 'day');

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
    }
  };

  const handleTabClick = (tab: any) => () => {
    if (tab?.value === activeTab) {
      return;
    }
    setActiveTab(tab?.value);
  };

  const handleFilterView = (isShow: boolean) => () => {
    setIsFilterView(isShow);
  };

  return (
    <div className="table-box-wrap w-full flex justify-between flex-col">
      <div
        className={`transition-all duration-300 ${
          isFilterView ? 'h-[90px]' : 'h-[45px]'
        }`}
      >
        {isFilterView ? (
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
                    params?.startDate && params?.endDate ? '' : '!border-dashed'
                  }`}
                  selectedTimeRange={selectedTimeRange}
                  startDate={startDate}
                  endDate={endDate}
                  allTimeStartDate=""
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
                  skeletonCount={2}
                />
              </div>
            </div>
            <ButtonCmp
              className="btn_secondary_black flex-none !px-2 !py-[5px] !gap-1"
              onClick={handleFilterView(true)}
            >
              <SearchLg className="w-4 h-4" />
              <FilterLines className="w-4 h-4" />
              {filterCount > 0 && (
                <span className="ml-1 px-1.5 py-0.5 bg-primary100 text-primary700 text-xs font-semibold rounded">
                  {filterCount}
                </span>
              )}
            </ButtonCmp>
            <InputText
              inputName="searchPod"
              placeholder={t('Common.Search')}
              className="bg-white focus:bg-white pl-8 pr-7 placeholder:text-gray500 shadow-sm font-normal search-input"
              icon={
                <SearchLg className="absolute top-1/2 -translate-y-1/2 left-2 text-grayText h-4 w-4" />
              }
              value={searchValue}
              inputType="text"
              onChangeFunc={handleFilter}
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
                  setParams((old: any) => ({
                    ...old,
                    limit: event.value,
                    page: 1,
                  }));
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

      <div className="flex-1 w-full">
        <div className="overflow-x-auto custom-scrollbar scrollbar-hide">
          <TableCmp
            headCells={headCells}
            params={params}
            setParams={setParams}
            tableDataArr={documentList}
            TableLoaderRowCmp={PodLoaderRow}
            TableRowCmp={PodLoaderRow}
            numberOfSkeletonRows={15}
            tableHeaderClass=""
            isTableDataLoading={isLoading}
            isTableRowClickable={true}
            tableRowHeight="sm"
          />
        </div>
        {!isLoading && !documentList.length && (
          <NotFoundUI
            title={t('DocumentHub.No_Document_Found')}
            desc={t('DocumentHub.No_Document_Desc')}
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
          recordsPerPage={params.limit}
          totalRecords={totals}
          currentPage={params.page}
          handlePagination={(page: number) => {
            setParams((old: any) => ({ ...old, page }));
          }}
        />
      </div>
    </div>
  );
};

export default PodListView;
