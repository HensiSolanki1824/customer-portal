import { debounce } from 'lodash';
import moment from 'moment';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { logError } from 'src/services/LoggingService';
import { addRadarTag } from 'src/services/RadarService';
import {
  getDateWithSuffixFormat,
  getEmoji,
  getFormattedDate,
} from 'src/utils/CommonFunctions';

import MapLeftSidebarView from './MapLeftSidebarView';

interface IProps {
  orders?: any;
  setParams?: any;
  isOrdersLoading?: any;
  params?: any;
  sortToMapReload: any;
  setOrders: any;
  mapContainerRef: any;
  tabData: any;
  setTabData: any;
  activeTab: any;
  setActiveTab: any;
  getDotColor: any;
  getDotLabel: any;
}

const MapTableView = ({
  orders,
  setParams,
  isOrdersLoading,
  params,
  sortToMapReload,
  setOrders,
  mapContainerRef,
  tabData,
  activeTab,
  setActiveTab,
  getDotColor,
  getDotLabel,
}: IProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  // Move localStorage read outside of component to prevent hook order changes
  const [search, setSearch] = useState('');
  const userTimezone = 'UTC';

  const [expandedItems, setExpandedItems] = useState<{
    [key: string]: boolean;
  }>({});
  const [isShowSetAppointmentModal, setIsShowSetAppointmentModal] =
    useState(false);
  const [isShowReportInterruptionModal, setIsShowReportInterruptionModal] =
    useState(false);
  const [tagListLabelValue] = useState<any[]>([{ label: '', value: '' }]);
  const [tagList] = useState<any[]>([]);

  const [isMenuClickedKeepsTooltipOpen, setIsMenuClickedKeepsTooltipOpen] =
    useState(false);
  const [currentClickedTagId, setCurrentClickedTagId] = useState<any>(null);
  const [selectedTagIds, setSelectedTagIds] = useState<any[]>([]);

  const abortControllerRef = useRef<AbortController | null>(null);
  const [currentLocation, setCurrentLocation] = useState(null);

  const [activeLeg, setActiveLeg] = useState<any>(null);

  // Initialize search from params prop instead of localStorage directly
  useEffect(() => {
    if (params?.search && params.search !== search) {
      setSearch(params.search);
    }
  }, [params?.search, search]);

  const handleToggleComments = (orderId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedItems((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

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

    if (name === 'searchRadarOrderMapView') {
      sortToMapReload.current = true;
      setSearch(value);
      searchDebounce(value);
    } else if (name === 'searchRadarOrderTableView') {
      sortToMapReload.current = true;
      setSearch(value);
      searchDebounce(value);
    }
  };

  const addTagToRadarOrder = (tagIds: any[], value: any) => {
    setOrders((old: any) => {
      const newOrders = old?.map((order: any) => {
        if (order?.orderTableId === value?.orderTableId) {
          const newRadarTags = tagIds?.map((id) =>
            tagList?.find((tag) => tag?.id === id)
          );

          return { ...order, radarTags: newRadarTags };
        }

        return order;
      });

      return newOrders;
    });

    const payload = {
      masterOrderId: value?.orderTableId,
      legId: value?.activeLegId,
      agentId: null,
      orderMode: value?.orderStatus,
      tagIds: tagIds,
    };

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;
    addRadarTag(payload, signal)
      .then(() => {})
      .catch(async (e: any) => {
        await logError(e, {
          errorMessage: e?.message || 'Error while adding radar tag',
          errorLocation: 'MapTableView: addTagToRadarOrder',
          storeInDatabase: true,
          logToConsole: true,
        });
      })
      .finally(() => {});
  };

  const tooltipMoreTagItem = (radarTags: any, whichIndexToShow: number) => (
    <div className="flex items-center gap-1 flex-1 flex-wrap w-max max-w-[280px] justify-center">
      {radarTags?.slice(whichIndexToShow)?.map((tag: any) => (
        <div
          key={tag?.id}
          className="inline-flex rounded border border-borderPrimary bg-white shadow-xs px-1.5 py-0.5 text-grayLight600 text-xs font-normal"
        >
          <span className="">{getEmoji(tag?.emoji)}</span>
          <span className="ml-1">{tag?.name}</span>
        </div>
      ))}
    </div>
  );

  const handleDateChange = (date: any) => {
    const tempDate = new Date(date?.value);
    const formattedDate = `${tempDate.getFullYear()}-${String(
      tempDate.getMonth() + 1
    ).padStart(2, '0')}-${String(tempDate.getDate()).padStart(2, '0')}`;
    setParams((old: any) => ({
      ...old,
      startDate: formattedDate,
      endDate: formattedDate,
    }));
  };

  const handleClose = () => {
    setActiveLeg(null);
  };

  useEffect(() => {
    if (currentLocation) {
      setOrders((prevOrders: any[]) =>
        prevOrders.map((order: any) => {
          if (order.activeLegId === activeLeg.orderLegId) {
            const updatedOrder = {
              ...order,
              orderLocationUpdate: currentLocation,
            };

            return updatedOrder;
          }

          return order;
        })
      );
      setCurrentLocation(null);
      handleClose();
    }
  }, [currentLocation]);

  const makeCustomTitleDesc = (isParams: any) => {
    let isCustomTitle;
    let isCustomDesc;
    let isCurrentTimeRange = (
      moment(isParams?.startDate).format('DD-MM-YYYY') ===
      moment(isParams?.endDate).format('DD-MM-YYYY')
        ? getDateWithSuffixFormat(
            getFormattedDate(isParams?.startDate, 'MMM Do, YYYY')
          )
        : getDateWithSuffixFormat(
            getFormattedDate(moment().format('YYYY-MM-DD'), 'MMM Do, YYYY')
          )
    )?.trim();

    if (isCurrentTimeRange) {
      if (
        isCurrentTimeRange !== 'Today' &&
        isCurrentTimeRange !== 'Yesterday' &&
        isCurrentTimeRange !== 'Tomorrow'
      ) {
        isCurrentTimeRange = `on ${isCurrentTimeRange}`;
      }
    }

    if (
      isParams?.filter === 'pickup_all_status' ||
      isParams?.filter === 'booked' ||
      isParams?.filter === 'dispatched'
    ) {
      let isStatusWiseTitle =
        isParams?.filter === 'pickup_all_status'
          ? t('Radar.No_Booked_Orders_Scheduled_for_Pickup')
          : isParams?.filter === 'booked'
          ? t('Radar.Bookings')
          : t('Radar.Pick_Up');
      let isStatusWiseDesc =
        isParams?.filter === 'pickup_all_status'
          ? t('Radar.booking_or_pickup')
          : isParams?.filter === 'booked'
          ? t('Radar.booking')
          : t('Radar.pickup');
      isCustomTitle = (
        <span>
          {isParams?.filter === 'pickup_all_status'
            ? ''
            : t('Radar.Nothing_Scheduled_for')}{' '}
          {isStatusWiseTitle}{' '}
          <span
            dangerouslySetInnerHTML={{
              __html: isCurrentTimeRange,
            }}
          />
        </span>
      );
      isCustomDesc = (
        <span>
          {t('Radar.You_re_all_caught_up_Schedule_a_new', {
            isStatusWiseDesc: isStatusWiseDesc,
          })}
        </span>
      );
    } else if (isParams?.filter === 'in-transit') {
      isCustomTitle = <span>{t('Radar.Nothing_Currently_In_Transit')}</span>;
      isCustomDesc = (
        <span>{t('Radar.No_shipments_are_currently_in_In_Transit')}</span>
      );
    } else if (isParams?.filter === 'delivered') {
      isCustomTitle = (
        <span>
          {t('Radar.Nothing_Scheduled_for_Delivery')}{' '}
          <span
            dangerouslySetInnerHTML={{
              __html: isCurrentTimeRange,
            }}
          />
        </span>
      );
      isCustomDesc = (
        <span
          dangerouslySetInnerHTML={{
            __html: t('Radar.There_are_no_deliveries__Please_check_back_later'),
          }}
        />
      );
    }

    if (isParams?.search) {
      isCustomTitle = <span>{t('Common.No_Orders_Found')}</span>;
      isCustomDesc = (
        <span>
          {t('Radar.We_could_not_find_any_match__keywords_or_filters')}
        </span>
      );
    }

    return { title: isCustomTitle, desc: isCustomDesc };
  };

  return (
    <>
      <div className={`w-full h-full flex`}>
        <div
          className={`w-[715px] flex flex-col gap-y-4 [&>div]:pr-7 [&>div]:pl-4 px-px pt-4`}
        >
          <MapLeftSidebarView
            search={search}
            handleFilter={handleFilter}
            sortToMapReload={sortToMapReload}
            setActiveTab={setActiveTab}
            setParams={setParams}
            activeTab={activeTab}
            params={params}
            isOrdersLoading={isOrdersLoading}
            orders={orders}
            handleToggleComments={handleToggleComments}
            expandedItems={expandedItems}
            setCurrentClickedTagId={setCurrentClickedTagId}
            isMenuClickedKeepsTooltipOpen={isMenuClickedKeepsTooltipOpen}
            selectedTagIds={selectedTagIds}
            setSelectedTagIds={setSelectedTagIds}
            addTagToRadarOrder={addTagToRadarOrder}
            tagListLabelValue={tagListLabelValue}
            navigate={navigate}
            userTimezone={userTimezone}
            getDotColor={getDotColor}
            getDotLabel={getDotLabel}
            makeCustomTitleDesc={makeCustomTitleDesc}
            isShowSetAppointmentModal={isShowSetAppointmentModal}
            setIsShowSetAppointmentModal={setIsShowSetAppointmentModal}
            isShowReportInterruptionModal={isShowReportInterruptionModal}
            setIsShowReportInterruptionModal={setIsShowReportInterruptionModal}
            currentClickedTagId={currentClickedTagId}
            setIsMenuClickedKeepsTooltipOpen={setIsMenuClickedKeepsTooltipOpen}
            tooltipMoreTagItem={tooltipMoreTagItem}
            handleDateChange={handleDateChange}
            tabData={tabData}
            setSearch={setSearch}
          />
        </div>
        <div
          className={`h-full flex-1 radar-mapbox relative border-borderPrimary border-l`}
        >
          <div
            id="map"
            ref={mapContainerRef}
            style={{ width: '100%', height: '100%' }}
          ></div>
        </div>
      </div>
    </>
  );
};

export default MapTableView;
