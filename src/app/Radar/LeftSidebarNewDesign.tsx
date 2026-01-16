import {
  CheckCircle,
  FilterLines,
  SearchLg,
} from '@untitled-ui/icons-react/build/cjs';
import { debounce } from 'lodash';
import moment from 'moment';
import React, {
  memo,
  useCallback,
  // useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import BadgeCmp from 'src/components/BadgeCmp';
import ButtonCmp from 'src/components/ButtonCmp';
import DateRangePicker from 'src/components/DateRangePicker';
import InputText from 'src/components/InputText/InputText';
// import NotFoundUI from 'src/components/NotFoundUI';
import SelectBox from 'src/components/SelectBox/SelectBox';
import SelectWithActionTooltip from 'src/components/SelectWithActionTooltip';
import StatusDotProfileCmp from 'src/components/StatusDotProfileCmp';
import TabButton from 'src/components/TabButton';
import TooltipCmp from 'src/components/TooltipCmp';
import { ORDER_STATUS, TABLE_IDS } from 'src/constants/common';
import { PATH } from 'src/constants/path';
import {
  currentDateToDifference,
  formatLastUpdate,
  getDateRange,
  getDateWithSuffixFormat,
  getFormattedDateWithTime,
  isValidJSON,
  lastLocationUpdateToShowDotColor,
} from 'src/utils/CommonFunctions';

import { filterServiceArr, tabArr, filterStatusArr } from './radar.const';
import LeftSidebarLoading from './skeletons/LeftSidebarLoading';

interface IProps {
  orders?: any;
  setParams?: any;
  isOrdersLoading?: any;
  params?: any;
  tabCount: any;
  sortToMapReload: any;
  setOrders: any;
}

const getDotColor = (value: any) =>
  value?.orderStatus === ORDER_STATUS.BOOKED ||
  value?.orderStatus === ORDER_STATUS.DISPATCHED
    ? 'primary'
    : value?.orderStatus === ORDER_STATUS.DELIVERED
    ? 'green'
    : (lastLocationUpdateToShowDotColor(
        value?.orderLocationUpdate
          ? value?.orderLocationUpdate?.updatedAt
          : value?.createdAt
      ) as 'primary' | 'red' | 'yellow' | 'green');

const getDotLabel = (value: any) => (
  <>
    <span>
      {value?.orderStatus === ORDER_STATUS.BOOKED ||
      value?.orderStatus === ORDER_STATUS.DISPATCHED
        ? 'Picking up on'
        : value?.orderStatus === ORDER_STATUS.DELIVERED
        ? 'Delivered'
        : 'Last Updated:'}
    </span>

    {value?.orderStatus === ORDER_STATUS.BOOKED && (
      <span
        className="ml-1"
        dangerouslySetInnerHTML={{
          __html: value?.firstLegExpectedPickupTime
            ? getDateWithSuffixFormat(
                getFormattedDateWithTime(
                  value?.activeLegShipperAppointmentDatetime
                    ? value.activeLegShipperAppointmentDatetime
                    : value?.firstLegExpectedPickupTime,
                  value?.activeLegShipperAppointmentDatetime
                    ? `MMMM Do [at] hh:mm A`
                    : 'MMMM Do',
                  value?.activeLegShipperAppointmentDatetime ? true : false,
                  true
                )
              )
            : '-',
        }}
      />
    )}
    {value?.orderStatus === ORDER_STATUS.DISPATCHED && (
      <span
        className="ml-1"
        dangerouslySetInnerHTML={{
          __html: value?.activeLegActualPickupTime
            ? getDateWithSuffixFormat(
                getFormattedDateWithTime(
                  value?.activeLegActualPickupTime,
                  `MMMM Do [at] hh:mm A`,
                  true,
                  true
                )
              )
            : '-',
        }}
      />
    )}

    {value?.orderStatus === ORDER_STATUS.IN_TRANSIT && (
      <span
        className="ml-1"
        dangerouslySetInnerHTML={{
          __html: value?.orderLocationUpdate
            ? currentDateToDifference(
                value?.lastLegExpectedEstimatedDeliveryTime,
                'hours',
                false
              ) < 0
              ? formatLastUpdate(value?.orderLocationUpdate?.updatedAt)
              : currentDateToDifference(
                  value?.lastLegExpectedEstimatedDeliveryTime,
                  'hours',
                  false
                ) < 12
              ? getDateWithSuffixFormat(
                  getFormattedDateWithTime(
                    value?.lastLegExpectedEstimatedDeliveryTime,
                    `MMMM Do [at] hh:mm A`,
                    false,
                    true
                  )
                )
              : formatLastUpdate(value?.orderLocationUpdate?.updatedAt)
            : value?.activeLegActualPickupTime
            ? getDateWithSuffixFormat(
                getFormattedDateWithTime(
                  value?.activeLegActualPickupTime,
                  `MMMM Do [at] hh:mm A`,
                  true,
                  true
                )
              )
            : '-',
        }}
      />
    )}
    {value?.orderStatus === ORDER_STATUS.DELIVERED && (
      <span
        className="ml-1"
        dangerouslySetInnerHTML={{
          __html: value?.activeLegActualEstimatedDeliveryTime
            ? getDateWithSuffixFormat(
                getFormattedDateWithTime(
                  value?.activeLegActualEstimatedDeliveryTime,
                  `MMMM Do [at] hh:mm A`,
                  true,
                  true
                )
              )
            : '-',
        }}
      />
    )}
  </>
);

const LeftSidebarNewDesign = ({
  orders,
  setParams,
  isOrdersLoading,
  params,
  tabCount,
  sortToMapReload,
}: IProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const storedParamsString = localStorage.getItem(TABLE_IDS.RADAR_LIST);
  const storedParams = isValidJSON(storedParamsString)
    ? JSON.parse(storedParamsString!)
    : undefined;

  const [activeTab, setActiveTab] = useState(
    storedParams?.filter
      ? storedParams?.filter === 'dispatched' ||
        storedParams?.filter === 'booked' ||
        storedParams?.filter === 'pickup_all_status'
        ? 'pickups'
        : storedParams?.filter
      : 'pickups'
  );
  const [search, setSearch] = useState(() => storedParams?.search ?? '');
  const appearance: any = {};
  // const { appearance, allTimeStartDateActual } = useContext(BasicContext);
  // const userTimezone = appearance?.timezone || 'UTC';

  const [activeFilter, setActiveFilter] = useState(() =>
    storedParams?.activeFilter ? storedParams?.activeFilter : 'daily'
  );
  const [isPrevYearDisable, setIsPrevYearDisable] = useState<any>(false);
  const [startDate, setStartDate] = useState<any>(
    () => storedParams?.startDate ?? ''
  );
  const [endDate, setEndDate] = useState<any>(
    () => storedParams?.endDate ?? ''
  );
  const [selectedTimeRange, setSelectedTimeRange] = useState<string>(() =>
    storedParams?.activeFilter ? storedParams?.activeFilter : 'custom'
  );
  const [allTimeStartDate] = useState<any>(storedParams?.startDate ?? '');

  const [tagListLabelValue] = useState<any[]>([{ label: '', value: '' }]);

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
      sortToMapReload.current = true;
      setSearch(value);
      searchDebounce(value);
    }
  };

  useEffect(() => {
    if (activeFilter !== 'custom') {
      const { start, end } = getDateRange(activeFilter, allTimeStartDate);

      setStartDate(start);
      setEndDate(end);
      setIsPrevYearDisable(false);
    } else {
      if (startDate && endDate) {
        setStartDate(moment(startDate).local().toDate());
        setEndDate(moment(endDate).local().toDate());
        setIsPrevYearDisable(false);
      }
    }

    if (activeFilter === 'daily' || activeFilter === 'custom') {
      setSelectedTimeRange('custom');
    } else {
      setSelectedTimeRange(activeFilter);
    }
    params.activeFilter = activeFilter;
    localStorage.setItem(TABLE_IDS.RADAR_LIST, JSON.stringify(params));
  }, [activeFilter]);

  useEffect(() => {
    if (tabCount) {
      tabArr[0].count = tabCount?.pickupOrderCount;
      tabArr[1].count = tabCount?.inTransitOrderCount;
      tabArr[2].count = tabCount?.deliveredOrderCount;
    }
  }, [tabCount]);

  useEffect(() => {
    if (startDate && endDate) {
      setParams((old: any) => ({
        ...old,
        startDate: `${moment(startDate).local().format('YYYY-MM-DD')}`,
        endDate: `${moment(endDate).local().format('YYYY-MM-DD')}`,
      }));
    }
  }, [startDate, endDate]);

  const getFilterRange = (type?: string) => {
    const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    moment.tz.setDefault(appearance?.timezone ?? browserTimezone);

    var startDT = new Date();
    var endDT = new Date();
    const currentYear = new Date().getFullYear();
    const twoYearsAgo = moment().subtract(1, 'years').startOf('year');

    if (type === 'prev' && !isPrevYearDisable) {
      if (activeFilter === 'yearly') {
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
      } else if (activeFilter === 'weekly') {
        startDT = moment(endDate).subtract(1, 'week').isoWeekday(0).toDate();
        endDT = moment(endDate).subtract(1, 'week').isoWeekday(6).toDate();
        const prevMonth = moment(startDate).subtract(1, 'week');

        if (prevMonth.isSameOrBefore(twoYearsAgo, 'week')) {
          setIsPrevYearDisable(true);
        } else {
          setIsPrevYearDisable(false);
        }
      } else if (activeFilter === 'monthly') {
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
      } else if (activeFilter === 'daily') {
        startDT = moment(startDate).subtract(1, 'days').toDate();
        endDT = moment(endDate).subtract(1, 'days').toDate();
        const prevMonth = moment(startDate).subtract(1, 'day');

        if (prevMonth.isSameOrBefore(twoYearsAgo, 'day')) {
          setIsPrevYearDisable(true);
        } else {
          setIsPrevYearDisable(false);
        }
      } else {
        if (selectedTimeRange === 'quarterly') {
          startDT = moment(
            moment(startDate).subtract(1, 'quarters').startOf('quarter'),
            'YYYY-MM-DD'
          ).toDate();
          endDT = moment(
            moment(startDate).subtract(1, 'quarters').endOf('quarter'),
            'YYYY-MM-DD'
          ).toDate();
          const prevMonth = moment(startDate).subtract(1, 'quarters');

          if (prevMonth.isSameOrBefore(twoYearsAgo, 'quarters')) {
            setIsPrevYearDisable(true);
          } else {
            setIsPrevYearDisable(false);
          }
        } else if (selectedTimeRange === 'last_year') {
          startDT = moment(startDate).subtract(1, 'year').toDate();
          endDT = moment(startDate).subtract(1, 'year').toDate();
        } else {
          const daysDiff = moment(endDate).diff(moment(startDate), 'days') + 1;
          startDT = moment(startDate)
            .clone()
            .subtract(daysDiff, 'days')
            .toDate();
          endDT = moment(endDate).clone().subtract(daysDiff, 'days').toDate();

          const daysDiffN = moment(endDT).diff(moment(startDT), 'days') + 1;
          const prevMonth = moment(startDT).subtract(daysDiffN, 'day');

          if (prevMonth.isSameOrBefore(twoYearsAgo, 'days')) {
            setIsPrevYearDisable(true);
          } else {
            setIsPrevYearDisable(false);
          }
        }
      }
      setStartDate(startDT);
      setEndDate(endDT);
    } else if (type === 'next') {
      setIsPrevYearDisable(false);

      if (activeFilter === 'yearly') {
        startDT = moment(startDate).add(1, 'year').toDate();
        endDT = moment(endDate).add(1, 'year').toDate();
      } else if (activeFilter === 'weekly') {
        startDT = moment(endDate).add(1, 'week').isoWeekday(0).toDate();
        endDT = moment(endDate).add(1, 'week').isoWeekday(6).toDate();
      } else if (activeFilter === 'monthly') {
        startDT = moment(startDate).add(1, 'months').startOf('month').toDate();
        endDT = moment(endDate).add(1, 'months').endOf('month').toDate();
      } else if (activeFilter === 'daily') {
        startDT = moment(startDate).add(1, 'days').toDate();
        endDT = moment(endDate).add(1, 'days').toDate();
      } else {
        if (selectedTimeRange === 'quarterly') {
          startDT = moment(
            moment(startDate).add(1, 'quarters').startOf('quarter'),
            'YYYY-MM-DD'
          ).toDate();
          endDT = moment(
            moment(startDate).add(1, 'quarters').endOf('quarter'),
            'YYYY-MM-DD'
          ).toDate();
        } else if (selectedTimeRange === 'last_year') {
          startDT = moment(startDate).add(1, 'year').toDate();
          endDT = moment(startDate).add(1, 'year').toDate();
        } else {
          const daysDiff = moment(endDate).diff(moment(startDate), 'days') + 1;
          startDT = moment(startDate).clone().add(daysDiff, 'days').toDate();
          endDT = moment(endDate).clone().add(daysDiff, 'days').toDate();
        }
      }
      setStartDate(startDT);
      setEndDate(endDT);
    } else {
      if (!isPrevYearDisable) {
        const { start, end } = getDateRange(appearance, activeFilter);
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

  const handleDatePickerChange = (date: any, timeRange?: string) => {
    sortToMapReload.current = true;
    const [start, end] = date;

    if (timeRange !== 'custom') {
      setActiveFilter(timeRange);
    } else if (
      moment(start).isSame(moment(), 'days') &&
      moment(end).isSame(moment(), 'days')
    ) {
      setActiveFilter('daily');
    } else {
      setActiveFilter('custom');

      const twoYearsAgo = moment().subtract(1, 'years').startOf('year');
      const daysDiff = moment(end).diff(moment(start), 'days') + 1;
      const prevMonth = moment(start).subtract(daysDiff, 'day');

      if (prevMonth.isSameOrBefore(twoYearsAgo, 'days')) {
        setIsPrevYearDisable(true);
      } else {
        setIsPrevYearDisable(false);
      }

      setStartDate(start);
      setEndDate(end);

      if (!end) {
        setEndDate(start);
      }
    }

    if (timeRange) {
      setSelectedTimeRange(timeRange);
    }
  };

  return (
    <>
      <div className="flex gap-x-2.5">
        <InputText
          inputName="searchQuote"
          placeholder={t('Common.Search')}
          className="bg-white focus:bg-white pl-8 pr-7 placeholder:text-gray500 shadow-sm font-normal search-input"
          icon={
            <SearchLg className="absolute top-1/2 -translate-y-1/2 left-2 text-grayText h-4 w-4" />
          }
          value={search}
          inputType="text"
          onChangeFunc={handleFilter}
          parentClassName="flex-1"
          isClearable={true}
        />
      </div>

      <TabButton
        parentClassName="tab-border-bottom-parent w-full"
        activeClassName="tab-border-bottom-active"
        className="tab-border-bottom flex-1"
        tabBadgeClassName="tab-border-bottom-badge"
        tabArray={tabArr}
        handleOnClick={(e: any) => {
          sortToMapReload.current = true;
          setActiveTab(e?.target?.dataset?.value);

          if (e?.target?.dataset?.value != 'pickups') {
            setParams((old: any) => ({
              ...old,
              ...{ filter: e?.target?.dataset?.value },
            }));
          } else {
            setParams((old: any) => ({
              ...old,
              ...{ filter: 'pickup_all_status' },
            }));
          }
        }}
        isActive={activeTab}
      />

      <div className="flex justify-between gap-x-2">
        {activeTab == 'pickups' ? (
          <SelectBox
            parentClassName="flex-1 min-w-max"
            name="status"
            id="status"
            className="form_control"
            size="sm"
            placeholder={t('Common.Filter_by_status')}
            isClearable={false}
            isSearchable={false}
            options={filterStatusArr}
            onChangeFunc={(e: any) => {
              sortToMapReload.current = true;
              setParams((old: any) => ({
                ...old,
                ...{ filter: e?.value },
              }));
            }}
            value={filterStatusArr.find(
              (item: any) => item.value === params.filter
            )}
          />
        ) : (
          ''
        )}
        <SelectBox
          parentClassName="flex-1 min-w-max"
          name="serviceType"
          id="serviceType"
          className="form_control"
          size="sm"
          placeholder={t('Radar.Filter_by_service_type')}
          isClearable={false}
          isSearchable={false}
          options={filterServiceArr}
          onChangeFunc={(e: any) => {
            sortToMapReload.current = true;
            setParams((old: any) => ({
              ...old,
              ...{ filterByServiceType: e?.value },
            }));
          }}
          value={filterServiceArr.find(
            (item: any) => item.value === params.filterByServiceType
          )}
        />

        {params?.filter !== 'in-transit' && (
          <DateRangePicker
            parentClassName="sales-datepicker max-w-[316px]"
            handleDatePickerChange={(dates: any, type?: string) =>
              handleDatePickerChange(dates, type)
            }
            selectedTimeRange={selectedTimeRange}
            startDate={startDate}
            endDate={endDate}
            allTimeStartDate={allTimeStartDate}
            showYearDropdown={false}
            isToday={activeFilter === 'daily'}
            isShowDropDownIcon={false}
            containerClassName="xls:left-0 xls:right-[unset] lg:left-[unset] lg:right-0 left-0"
            isPrevDisabled={isPrevYearDisable}
            onPrevNextClick={(type: string) => getFilterRange(type)}
            arrowLeftClassname={`!w-[18px] !h-[18px]`}
            arrowRightClassname={`!w-[18px] !h-[18px]`}
          />
        )}
        <SelectWithActionTooltip
          actionTooltipSelectWrap="min-w-[170px] max-h-[180px] overflow-y-auto scrollbar-hide"
          selectTooltipPosition="right"
          isOpenChildTopPosOnTopFalse={true}
          label={
            <>
              {params.filterByTag ? (
                <ButtonCmp
                  className={`relative btn-outline-primary lg:!px-[9px] !px-2 !bg-primary50`}
                  icon={<FilterLines className="w-4 h-4" />}
                >
                  <p className="border-[3px] border-white bg-primary500 rounded-full w-3 h-3 absolute -top-1.5 -right-1.5"></p>
                </ButtonCmp>
              ) : (
                <ButtonCmp
                  className={`btn-outline-primary lg:!px-[9px] !px-2`}
                  icon={<FilterLines className="w-4 h-4" />}
                >
                  <></>
                </ButtonCmp>
              )}
            </>
          }
          options={tagListLabelValue}
          selectedOptionValue={params.filterByTag}
          onSelectOption={(optionValue: any) => {
            sortToMapReload.current = true;

            if (params.filterByTag === optionValue) {
              setParams((old: any) => ({
                ...old,
                ...{ filterByTag: '' },
              }));
            } else {
              setParams((old: any) => ({
                ...old,
                ...{ filterByTag: optionValue },
              }));
            }
          }}
        />
      </div>
      <div
        className={`space-y-3.5 flex-1  mb-4 ${
          !isOrdersLoading && !orders?.length
            ? 'flex flex-col'
            : 'overflow-y-auto scrollbar-hide'
        }`}
      >
        {!isOrdersLoading &&
          orders?.length > 0 &&
          orders?.map((value: any, index: any) => (
            <div
              key={index}
              className="rounded-lg border border-utilityGray200 bg-white cursor-pointer shadow-none hover:shadow-lgc overflow-hidden"
              onMouseEnter={() => {
                const markerElement = document.querySelector(
                  `.marker-${value?.orderId}`
                );

                if (markerElement) {
                  markerElement.classList.add('hover-leftSide-to-map-arrow');
                }
              }}
              onMouseLeave={() => {
                document
                  .querySelectorAll('.hover-leftSide-to-map-arrow')
                  .forEach((m) =>
                    m.classList.remove('hover-leftSide-to-map-arrow')
                  );
              }}
            >
              <div
                className="px-3 py-2 space-y-1.5 border-b border-dashed border-utilityGray200"
                onClick={() => {
                  if (value?.orderTableId) {
                    navigate(`${PATH.RADAR}/${value?.orderTableId}`);
                  }
                }}
              >
                <div className="flex items-center flex-wrap gap-x-2.5">
                  <p
                    className="text-primary text-sm font-medium truncate underline cursor-pointer"
                    onClick={(e: any) => {
                      if (value?.orderTableId) {
                        e.stopPropagation();
                        navigate(`${PATH.ORDER_VIEW}/${value?.orderTableId}`);
                      }
                    }}
                  >
                    {value?.orderId ? `#${value?.orderId}` : ''}
                  </p>
                  <div className="flex-1 flex gap-x-2.5 gap-y-1">
                    {value?.orderType && (
                      <BadgeCmp style="modern" type="success">
                        {value?.orderType?.toUpperCase()}
                      </BadgeCmp>
                    )}
                    {value?.orderStatus && (
                      <BadgeCmp style="modern" type="primary">
                        {value?.orderStatus}
                      </BadgeCmp>
                    )}
                  </div>
                  <div className="flex items-center gap-x-3 flex-none">
                    {activeTab === 'pickups' && (
                      <TooltipCmp message="Mark as Picked Up">
                        <ButtonCmp
                          className="btn-link-custom"
                          icon={<CheckCircle className="w-4 h-4" />}
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                        >
                          <></>
                        </ButtonCmp>
                      </TooltipCmp>
                    )}
                  </div>
                </div>
                <StatusDotProfileCmp
                  dotColor={getDotColor(value)}
                  label={getDotLabel(value)}
                />
              </div>
            </div>
          ))}

        {isOrdersLoading && !orders?.length ? <LeftSidebarLoading /> : ''}
      </div>
    </>
  );
};

export default memo(LeftSidebarNewDesign);
