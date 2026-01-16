import { ArrowRight } from '@untitled-ui/icons-react/build/cjs';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import moment from 'moment';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import BadgeCmp from 'src/components/BadgeCmp';
import PageSectionLayout from 'src/components/PageSectionLayout';
import Header from 'src/components/PageSectionLayout/Header/Header';
import StatusDotProfileCmp from 'src/components/StatusDotProfileCmp';
import { TABLE_IDS } from 'src/constants/common';
import { PATH } from 'src/constants/path';
import { URLs } from 'src/constants/url';
import { logError } from 'src/services/LoggingService';
import { getRadarOrderList } from 'src/services/RadarService';
import {
  formatAddress,
  convertUtcToUserTimezone,
  getShortName,
  isValidJSON,
  lastLocationUpdateToShowDotColor,
  getDateWithSuffixFormat,
} from 'src/utils/CommonFunctions';

import Globe01 from '../../assets/img/icons/filled-icons/globe-01.svg';

import MapTableView from './MapTableView';
import { clusterColors, regex, statusName, tabArr } from './radar.const';
import { checkLocationUpdate } from './radar.helpers';

const Radar = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const userTimezone = 'UTC';
  const storedParamsString = localStorage.getItem(TABLE_IDS.RADAR_LIST);
  const storedParams = isValidJSON(storedParamsString)
    ? JSON.parse(storedParamsString!)
    : undefined;
  const initParams = {
    search: '',
    startDate: moment().tz(userTimezone).format('YYYY-MM-DD'),
    endDate: moment().tz(userTimezone).format('YYYY-MM-DD'),
    sortField: 'createdAt',
    filter: 'pickup_all_status',
    sortType: 'desc',
    filterByServiceType: 'all_service_type',
    filterByTag: '',
    page: 1,
    limit: 25,
    mapOrTableView: 'map_view',
  };
  mapboxgl.accessToken = window?.MAPBOX_ACCESSTOKEN!;
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const sortToMapReload = useRef<boolean>(true);
  const activePopupsRef = useRef<Set<mapboxgl.Popup>>(new Set());
  const [orders, setOrders] = useState([]);
  const [isOrdersLoading, setIsOrdersLoading] = useState(true);
  const [params, setParams] = useState(
    storedParams && Object.keys(storedParams).length > 0
      ? {
          ...initParams,
          ...storedParams,
          startDate:
            (!storedParams?.startDate && !storedParams?.endDate) ||
            storedParams?.startDate !== storedParams?.endDate
              ? moment().tz(userTimezone).format('YYYY-MM-DD')
              : storedParams?.startDate,
          endDate:
            (!storedParams?.startDate && !storedParams?.endDate) ||
            storedParams?.startDate !== storedParams?.endDate
              ? moment().tz(userTimezone).format('YYYY-MM-DD')
              : storedParams?.endDate,
        }
      : initParams
  );
  const [tabData, setTabData] = useState<any>(tabArr);
  const [orderMarkersPin, SetOrderMarkersPin] = useState<any>([]);
  const abortControllerRef = useRef<AbortController | null>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState(
    storedParams?.filter
      ? storedParams?.filter === 'dispatched' ||
        storedParams?.filter === 'booked' ||
        storedParams?.filter === 'pickup_all_status'
        ? statusName.pickups
        : storedParams?.filter
      : statusName.pickups
  );

  const checkDateFormat = (date: string) => {
    // Convert the input date to user timezone for comparison
    const dateInUserTz = moment.utc(date).tz(userTimezone);

    // Create comparison dates in user timezone
    const todayInUserTz = moment().tz(userTimezone).startOf('day');
    const yesterdayInUserTz = moment()
      .tz(userTimezone)
      .subtract(1, 'days')
      .startOf('day');
    const tomorrowInUserTz = moment()
      .tz(userTimezone)
      .add(1, 'days')
      .startOf('day');
    const startOfWeekInUserTz = moment().tz(userTimezone).startOf('week');
    const endOfWeekInUserTz = moment().tz(userTimezone).endOf('week');

    if (dateInUserTz.isSame(todayInUserTz, 'day')) {
      return t('Common.Today');
    } else if (dateInUserTz.isSame(yesterdayInUserTz, 'day')) {
      return t('Common.Yesterday');
    } else if (dateInUserTz.isSame(tomorrowInUserTz, 'day')) {
      return t('Common.Tomorrow');
    } else if (
      dateInUserTz.isBetween(startOfWeekInUserTz, endOfWeekInUserTz, null, '[]')
    ) {
      return `${convertUtcToUserTimezone(date, 'dddd', true, userTimezone)}`;
    } else {
      return `${getDateWithSuffixFormat(
        `${convertUtcToUserTimezone(date, 'MMMM Do', true, userTimezone)}`
      )}`;
    }
  };

  const getToFormatWiseDateTime = (isDateObj: any) => {
    if (!isDateObj) {
      return '-';
    }
    let isDateTime = '-';

    if (
      isDateObj?.isActiveTab === statusName.pickups ||
      isDateObj?.isActiveTab === statusName.delivered
    ) {
      if (
        isDateObj?.hasWindow &&
        isDateObj?.startDateTime &&
        isDateObj?.endDateTime
      ) {
        isDateTime = `${checkDateFormat(
          isDateObj?.startDateTime
        )} between ${convertUtcToUserTimezone(
          isDateObj?.startDateTime,
          'h:mmA',
          true,
          userTimezone
        )} and ${convertUtcToUserTimezone(
          isDateObj?.endDateTime,
          'h:mmA',
          true,
          userTimezone
        )}`;
      } else if (isDateObj?.startDateTime) {
        isDateTime = `${checkDateFormat(
          isDateObj?.startDateTime
        )} at ${convertUtcToUserTimezone(
          isDateObj?.startDateTime,
          'h:mmA',
          true,
          userTimezone
        )}`;
      }
    }

    return isDateTime;
  };

  const getDotColor = (value: any) =>
    activeTab === statusName.pickups
      ? 'primary'
      : activeTab === statusName.delivered
      ? 'green'
      : (lastLocationUpdateToShowDotColor(
          value?.orderLocationUpdate?.createdAt
            ? value?.orderLocationUpdate?.createdAt
            : value?.activeLegActualPickupTime
        ) as 'primary' | 'red' | 'yellow' | 'green');

  const getDotLabel = (value: any, isShowPrefix: boolean = true) => {
    let isPickupDateObj = null;
    let isLastLocationUpdateDateObj = null;
    let isDeliveryDateObj = null;

    if (activeTab === statusName.pickups) {
      if (value?.activeLegCarrierPickupAppointmentStartDatetime) {
        isPickupDateObj = {
          startDateTime:
            value?.activeLegCarrierPickupAppointmentStartDatetime ?? null,
          endDateTime:
            value?.activeLegCarrierPickupAppointmentEndDateTime ?? null,
          hasWindow: value?.activeLegCarrierPickupAppointmentHasWindow,
          isActiveTab: activeTab,
        };
      } else if (value?.activeLegShipperAppointmentStartDateTime) {
        isPickupDateObj = {
          startDateTime:
            value?.activeLegShipperAppointmentStartDateTime ?? null,
          endDateTime: value?.activeLegShipperAppointmentEndDateTime ?? null,
          hasWindow: value?.activeLegShipperAppointmentHasWindow,
          isActiveTab: activeTab,
        };
      } else if (value?.activeLegShipperExpectedPickupDate) {
        isPickupDateObj = {
          startDateTime: value?.activeLegShipperExpectedPickupDate ?? null,
          isActiveTab: activeTab,
        };
      } else {
        isPickupDateObj = null;
      }
    } else if (activeTab === statusName.delivered) {
      if (value?.activeLegCarrierDeliveryAppointmentStartDateTime) {
        isDeliveryDateObj = {
          startDateTime:
            value?.activeLegCarrierDeliveryAppointmentStartDateTime ?? null,
          endDateTime:
            value?.activeLegCarrierDeliveryAppointmentEndDateTime ?? null,
          hasWindow: value?.activeLegCarrierDeliveryAppointmentHasWindow,
          isActiveTab: activeTab,
        };
      } else if (value?.activeLegDeliveryAppointmentStartDateTime) {
        isDeliveryDateObj = {
          startDateTime:
            value?.activeLegDeliveryAppointmentStartDateTime ?? null,
          endDateTime: value?.activeLegDeliveryAppointmentEndDateTime ?? null,
          hasWindow: value?.activeLegDeliveryAppointmentHasWindow,
          isActiveTab: activeTab,
        };
      } else if (value?.activeLegExpectedEstimatedDeliveryTime) {
        isDeliveryDateObj = {
          startDateTime: value?.activeLegExpectedEstimatedDeliveryTime ?? null,
          isActiveTab: activeTab,
        };
      } else {
        isDeliveryDateObj = null;
      }
    } else if (activeTab === statusName.inTransit) {
      if (value?.orderLocationUpdate?.createdAt) {
        isLastLocationUpdateDateObj = {
          startDateTime: value?.orderLocationUpdate?.createdAt,
        };
      } else if (value?.activeLegActualPickupTime) {
        isLastLocationUpdateDateObj = {
          startDateTime: value?.activeLegActualPickupTime,
        };
      } else {
        isLastLocationUpdateDateObj = null;
      }
    }

    return (
      <>
        {isShowPrefix && (
          <span>
            {activeTab === statusName.pickups
              ? t('MyOrders.Picking_Up')
              : activeTab === statusName.delivered
              ? t('Radar.Estimated_delivery')
              : t('Radar.Last_location_update')}
          </span>
        )}

        {(activeTab === statusName.pickups ||
          activeTab === statusName.delivered) && (
          <span
            className="ml-1"
            dangerouslySetInnerHTML={{
              __html: getToFormatWiseDateTime(
                activeTab === statusName.pickups
                  ? isPickupDateObj
                  : isDeliveryDateObj
              ),
            }}
          />
        )}
        {activeTab === statusName.inTransit && (
          <span
            className="ml-1"
            dangerouslySetInnerHTML={{
              __html: checkLocationUpdate(
                isLastLocationUpdateDateObj?.startDateTime,
                userTimezone
              ),
            }}
          />
        )}
      </>
    );
  };

  const locationPopUp = (orderObjItems: any, isHovered: boolean = false) => {
    const popupContainer = document.createElement('div');

    // Create the ReactPopupContent component
    const ReactPopupContent = () => {
      if (isHovered) {
        return (
          <div
            className="rounded-lg border border-gray800 bg-primarySolid p-3 cursor-pointer"
            onClick={() => {
              if (orderObjItems?.orderTableId) {
                navigate(`${PATH.RADAR}/${orderObjItems?.orderTableId}`);
              }
            }}
          >
            <div className="flex gap-x-1.5 items-center">
              {orderObjItems?.activeLegCarrierImage ? (
                <img
                  src={
                    orderObjItems?.activeLegCarrierImageUrl +
                    orderObjItems?.activeLegCarrierImage
                  }
                  alt={orderObjItems?.activeLegCarrierName}
                  className="table-profile-icn-circle-xl rounded-md w-7 h-7"
                />
              ) : orderObjItems?.activeLegCarrierName ? (
                <div className="table-profile-wrap notification-mark-wrap">
                  <div className="table-profile-customer-circle-xl rounded-md">
                    {getShortName(orderObjItems?.activeLegCarrierName)}
                  </div>
                </div>
              ) : (
                <div className="table-profile-empty-circle-xl rounded-md w-7 h-7">
                  &nbsp;
                </div>
              )}
              <div>
                <p className="text-white800 font-medium text-xs truncate">
                  {orderObjItems?.activeLegCarrierName ??
                    t('Common.Unassigned')}
                </p>
                <p
                  className="text-white800 font-normal text-xs truncate cursor-pointer"
                  onClick={(e: any) => {
                    if (orderObjItems?.orderTableId) {
                      e.stopPropagation();
                      navigate(
                        `${PATH.ORDER_VIEW}/${orderObjItems?.orderTableId}`
                      );
                    }
                  }}
                >
                  {orderObjItems?.orderId ? `#${orderObjItems?.orderId}` : ''}
                </p>
              </div>
            </div>

            <div className="flex gap-x-2.5 gap-y-1 flex-wrap mt-2">
              {orderObjItems?.orderType && (
                <BadgeCmp
                  style="modern"
                  type="success"
                  badgeTextColor="!text-utilityGray600"
                  mainClassName="!border-utilityBlack900"
                >
                  {orderObjItems?.orderType?.toUpperCase()}
                </BadgeCmp>
              )}
              {orderObjItems?.orderStatus && (
                <BadgeCmp
                  style="modern"
                  type="primary"
                  badgeTextColor="!text-utilityGray600"
                  mainClassName="!border-utilityBlack900"
                >
                  {orderObjItems?.orderStatus?.replace(regex.replaceDash, ' ')}
                </BadgeCmp>
              )}
            </div>

            <StatusDotProfileCmp
              parentClassName="mt-2"
              statusLabelClassName="!text-white"
              dotColor={getDotColor(orderObjItems)}
              label={getDotLabel(orderObjItems)}
              darkTheme={true}
            />

            <ul className="mt-3 p-2.5 gap-x-2 rounded-lg bg-white bg-opacity-10 flex items-center">
              <li key="0" className="max-w-[90px]">
                <div className="text-xs text-white800 font-medium truncate">
                  {orderObjItems?.shipperCity && orderObjItems?.shipperPostal
                    ? formatAddress(
                        `${orderObjItems?.shipperCity}, ${orderObjItems?.shipperPostal}`
                      )
                    : ''}
                </div>
              </li>
              <li>
                <ArrowRight className="w-[14px] h-[14px] text-gray400" />
              </li>
              <li key="1" className="max-w-[90px]">
                <div className="text-xs text-white800 font-medium truncate">
                  {orderObjItems?.consigneeCity &&
                  orderObjItems?.consigneePostal
                    ? formatAddress(
                        `${orderObjItems?.consigneeCity}, ${orderObjItems?.consigneePostal}`
                      )
                    : ''}
                </div>
              </li>
            </ul>
          </div>
        );
      } else {
        return (
          <div className="relative mapbox-tooltip-dark">
            {orderObjItems?.orderId ? `#${orderObjItems?.orderId}` : ''}
          </div>
        );
      }
    };

    // Create a root for the React component and render it
    const root = createRoot(popupContainer);
    root.render(<ReactPopupContent />);

    return popupContainer;
  };

  // Function to clean up all active popups
  const cleanupAllPopups = () => {
    activePopupsRef.current.forEach((popup) => {
      try {
        popup.remove();
      } catch (error) {
        console.log('🚀 ~ cleanupAllPopups ~ error:', error);
      }
    });
    activePopupsRef.current.clear();
  };

  // Create custom marker element
  const createCustomMarker = useCallback(
    (orderData: any, coordinates?: [number, number], rotation: number = 0) => {
      // Create parent container
      const parentDiv = document.createElement('div');
      parentDiv.className = 'parent-marker';
      parentDiv.id = orderData.orderTableId || '';

      // Create marker element
      const el = document.createElement('div');
      el.className = 'marker';
      el.id = orderData.orderTableId || '';

      // Create customer image container with status-based styling
      const customerImageDiv = document.createElement('div');
      customerImageDiv.className = `parcel-arrow hover-parcel-arrow marker-${
        orderData.orderId || ''
      }`;
      customerImageDiv.id = orderData.orderId;

      console.log(
        `createCustomMarker: Applying rotation ${rotation}° to marker for order ${orderData.orderId}`
      );

      customerImageDiv.innerHTML = `
        <div class="w-[12px] -mt-0.5">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="25" viewBox="0 0 24 25" fill="none" class="w-full" style="transform: rotate(${rotation}deg); transform-origin: center;">
            <path d="M12.6657 2.67916C12.2439 2.4686 11.7476 2.4686 11.3258 2.67916C10.9525 2.86552 10.7595 3.19367 10.6676 3.36083C10.5675 3.543 10.4649 3.77692 10.362 4.01162L3.05073 20.6813C2.93566 20.9436 2.82421 21.1976 2.7529 21.4084C2.69129 21.5905 2.56638 21.9837 2.70011 22.4066C2.84758 22.873 3.21319 23.2382 3.67975 23.3851C4.10282 23.5184 4.49584 23.393 4.67791 23.3312C4.88863 23.2596 5.14253 23.1478 5.4047 23.0324L11.9957 20.1324L18.5868 23.0325C18.8489 23.1478 19.1028 23.2596 19.3135 23.3312C19.4956 23.393 19.8886 23.5184 20.3117 23.3851C20.7783 23.2382 21.1439 22.873 21.2913 22.4066C21.4251 21.9837 21.3002 21.5905 21.2385 21.4084C21.1672 21.1976 21.0558 20.9436 20.9407 20.6813L13.6295 4.01167C13.5266 3.77695 13.424 3.54301 13.3238 3.36083C13.2319 3.19367 13.039 2.86552 12.6657 2.67916Z" fill="white"/>
          </svg>
        </div>`;

      // Create tooltip label for order ID
      const tooltipLabel = document.createElement('div');
      tooltipLabel.className = 'order-tooltip';
      tooltipLabel.style.cssText = `
        position: absolute;
        top: -30px;
        left: 50%;
        transform: translateX(-50%);
        background-color: rgba(0, 0, 0, 0.8);
        padding: 4px 8px;
        font-weight: 500;
        white-space: nowrap;
        z-index: 10;
        pointer-events: none;
        border-radius: 6px;
        background-color: #0c111d;
        padding: 4px 8px;
        color: #fff;
        font-size: 14px;
        font-family: 'Inter', sans-serif;
      `;

      tooltipLabel.textContent = orderData.orderId
        ? `#${orderData.orderId}`
        : '';

      parentDiv.appendChild(customerImageDiv);
      parentDiv.appendChild(tooltipLabel);

      // Store coordinates on the element for popup use
      (parentDiv as any)._coordinates = coordinates;

      // Add hover effect
      parentDiv.addEventListener('mouseenter', (e) => {
        e.stopPropagation();

        // Clean up any existing popups first
        cleanupAllPopups();

        // Create and show popup
        const popupContent = locationPopUp(orderData, true);
        const markerCoords = (parentDiv as any)._coordinates;

        if (markerCoords) {
          const popup = new mapboxgl.Popup({
            offset: 15,
            closeButton: false,
            closeOnClick: false,
            maxWidth: '320px',
          })
            .setLngLat(markerCoords)
            .setDOMContent(popupContent)
            .addTo(mapRef.current!);

          // Store popup reference to remove on mouse leave
          (parentDiv as any)._popup = popup;

          // Add to active popups tracking
          activePopupsRef.current.add(popup);
        }
      });

      parentDiv.addEventListener('mouseleave', (e) => {
        e.stopPropagation();

        // Remove popup
        const popup = (parentDiv as any)._popup;

        if (popup) {
          popup.remove();
          activePopupsRef.current.delete(popup);
          (parentDiv as any)._popup = null;
        }
      });

      return parentDiv;
    },
    [navigate, cleanupAllPopups]
  );

  const initializeMap = useCallback(() => {
    if (mapContainerRef.current && !mapRef.current) {
      mapRef.current = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: 'mapbox://styles/mapbox/light-v11',
        center: [-93.7, 50],
        zoom: 3,
        pitch: 0,
        bearing: 0,
        boxZoom: true,
        antialias: true,
        projection: 'mercator',
        dragRotate: false,
      });

      if (mapRef.current) {
        mapRef.current.resize();
      }

      mapRef.current.addControl(new mapboxgl.NavigationControl());

      // Add popup cleanup event listeners for map interactions
      mapRef.current.on('movestart', cleanupAllPopups);
      mapRef.current.on('zoomstart', cleanupAllPopups);
      mapRef.current.on('dragstart', cleanupAllPopups);
      mapRef.current.on('rotatestart', cleanupAllPopups);

      // Initialize clustering layers after map loads
      mapRef.current.on('load', () => {
        // Add empty GeoJSON source for clustering
        mapRef.current!.addSource('orders', {
          type: 'geojson',
          generateId: true,
          data: {
            type: 'FeatureCollection',
            features: [],
          },
          cluster: true,
          clusterMaxZoom: 14,
          clusterRadius: 50,
        });

        // Set map as loaded after source is added
        setIsMapLoaded(true);

        // Add cluster circles layer (only for clusters with count > 1)
        mapRef.current!.addLayer({
          id: 'clusters',
          type: 'circle',
          source: 'orders',
          filter: [
            'all',
            ['has', 'point_count'],
            ['>', ['get', 'point_count'], 1],
          ],
          paint: {
            'circle-color': [
              'step',
              ['get', 'point_count'],
              clusterColors.veryLow,
              5,
              clusterColors.low,
              10,
              clusterColors.medium,
              20,
              clusterColors.mediumHigh,
              50,
              clusterColors.high,
              100,
              clusterColors.veryHigh,
            ],
            'circle-radius': [
              'step',
              ['get', 'point_count'],
              18,
              5,
              22,
              10,
              26,
              20,
              30,
              50,
              35,
              100,
              42,
            ],
            'circle-stroke-width': 2,
            'circle-stroke-color': '#fff',
          },
        });

        mapRef.current!.addLayer({
          id: 'cluster-count',
          type: 'symbol',
          source: 'orders',
          filter: [
            'all',
            ['has', 'point_count'],
            ['>', ['get', 'point_count'], 1],
          ],
          layout: {
            'text-field': ['get', 'point_count_abbreviated'],
            'text-font': ['DIN Offc Pro Medium', 'Arial Unicode MS Bold'],
            'text-size': 12,
          },
          paint: {
            'text-color': '#ffffff',
          },
        });

        mapRef.current!.on('click', 'clusters', (e) => {
          const features = mapRef.current!.queryRenderedFeatures(e.point, {
            layers: ['clusters'],
          });
          const clusterId = features[0].properties!.cluster_id;
          const clusterCoordinates = (features[0].geometry as any).coordinates;

          if (mapRef.current!.isMoving()) {
            mapRef.current!.stop();
          }

          const pointCount = features[0].properties!.point_count;

          const currentCenter = mapRef.current!.getCenter();
          const clusterLngLat = {
            lng: clusterCoordinates[0],
            lat: clusterCoordinates[1],
          };
          const needsRecentering =
            Math.abs(currentCenter.lng - clusterLngLat.lng) > 0.1 ||
            Math.abs(currentCenter.lat - clusterLngLat.lat) > 0.1;

          (
            mapRef.current!.getSource('orders') as mapboxgl.GeoJSONSource
          ).getClusterExpansionZoom(clusterId, (err, zoom) => {
            if (err || zoom == null || typeof zoom !== 'number') {
              const currentZoom = mapRef.current!.getZoom();
              const fallbackZoom = Math.min(currentZoom + 3, 16);

              if (needsRecentering) {
                mapRef
                  .current!.easeTo({
                    center: clusterCoordinates,
                    duration: 800,
                    essential: true,
                    easing: (ta) =>
                      ta < 0.5 ? 2 * ta * ta : -1 + (4 - 2 * ta) * ta,
                  })
                  .once('moveend', () => {
                    // After recentering, zoom in
                    mapRef.current!.easeTo({
                      zoom: fallbackZoom,
                      duration: 1000,
                      essential: true,
                      easing: (ta) =>
                        ta < 0.5
                          ? 4 * ta * ta * ta
                          : 1 - Math.pow(-2 * ta + 2, 3) / 2,
                    });
                  });
              } else {
                // Single animation if already centered
                mapRef.current!.easeTo({
                  center: clusterCoordinates,
                  zoom: fallbackZoom,
                  duration: 1500,
                  essential: true,
                  easing: (ta) =>
                    ta < 0.5
                      ? 4 * ta * ta * ta
                      : 1 - Math.pow(-2 * ta + 2, 3) / 2,
                });
              }

              return;
            }

            const currentZoom = mapRef.current!.getZoom();

            let targetZoom: any;

            if (pointCount <= 3) {
              targetZoom = Math.max(zoom, Math.min(currentZoom + 4, 16));
            } else {
              targetZoom = Math.min(zoom, 14);
            }

            const zoomDifference = Math.abs(targetZoom - currentZoom);

            // Calculate duration based on zoom difference for smoother animation
            let zoomDuration = 1200; // Base duration

            if (zoomDifference > 5) {
              zoomDuration = 2000; // Longer for big jumps
            } else if (zoomDifference > 8) {
              zoomDuration = 2800; // Even longer for extreme jumps
            } else if (zoomDifference > 10) {
              zoomDuration = 3200; // Very long for massive jumps
            }

            if (needsRecentering) {
              // First recenter, then zoom - two-step animation for better UX
              mapRef
                .current!.easeTo({
                  center: clusterCoordinates,
                  duration: 800,
                  essential: true,
                  easing: (ta) =>
                    ta < 0.5 ? 2 * ta * ta : -1 + (4 - 2 * ta) * ta, // Smooth quad easing
                })
                .once('moveend', () => {
                  // After recentering, zoom in
                  mapRef.current!.easeTo({
                    zoom: targetZoom,
                    duration: Math.min(zoomDuration, 2000), // Cap duration for second animation
                    essential: true,
                    easing: (ta) =>
                      ta < 0.5
                        ? 4 * ta * ta * ta
                        : 1 - Math.pow(-2 * ta + 2, 3) / 2,
                  });
                });
            } else {
              // Single animation if already centered
              mapRef.current!.easeTo({
                center: clusterCoordinates,
                zoom: targetZoom,
                duration: zoomDuration,
                essential: true,
                easing: (ta) =>
                  ta < 0.5
                    ? 4 * ta * ta * ta
                    : 1 - Math.pow(-2 * ta + 2, 3) / 2,
              });
            }
          });
        });

        // Add hover effects for clusters
        mapRef.current!.on('mouseenter', 'clusters', () => {
          mapRef.current!.getCanvas().style.cursor = 'pointer';
        });

        mapRef.current!.on('mouseleave', 'clusters', () => {
          mapRef.current!.getCanvas().style.cursor = '';
        });

        // Initialize marker management for single points and clusters with count 1
        let markers: { [key: string]: mapboxgl.Marker } = {};
        let markersOnScreen: { [key: string]: mapboxgl.Marker } = {};

        const clearAllMarkers = () => {
          for (const id in markers) {
            markers[id].remove();
          }

          for (const id in markersOnScreen) {
            markersOnScreen[id].remove();
          }
          markers = {};
          markersOnScreen = {};
        };

        (mapRef.current as any)._clearAllMarkers = clearAllMarkers;

        const updateMarkers = () => {
          const newMarkers: { [key: string]: mapboxgl.Marker } = {};
          const features = mapRef.current!.querySourceFeatures('orders');

          // For every feature on screen, create an HTML marker if needed
          for (const feature of features) {
            const coords = (feature.geometry as any).coordinates as [
              number,
              number
            ];
            const props = feature.properties!;

            // Handle single unclustered points
            if (!props.cluster) {
              const id = `unclustered-${feature.id}`;
              let marker = markers[id];

              if (!marker) {
                const orderData = JSON.parse(props.orderData);
                const rotation = props.rotation || 0;
                console.log(
                  `Creating unclustered marker for order ${orderData.orderId}: rotation ${rotation}°`
                );
                const el = createCustomMarker(orderData, coords, rotation);
                marker = markers[id] = new mapboxgl.Marker({
                  element: el,
                }).setLngLat(coords);

                // Add click handler
                el.addEventListener('click', () => {
                  if (orderData.orderTableId) {
                    navigate(`${PATH.RADAR}/${orderData.orderTableId}`);
                  }
                });
              }

              newMarkers[id] = marker;
              if (!markersOnScreen[id]) marker.addTo(mapRef.current!);
            }
            // Handle clusters with count = 1
            else if (props.cluster && props.point_count === 1) {
              const id = `cluster-${props.cluster_id}`;
              const existingMarker = markers[id];

              if (!existingMarker) {
                // Store the necessary data to avoid closure issues
                const clusterInfo = {
                  clusterId: props.cluster_id,
                  coordinates: coords,
                  markerId: id,
                };

                // Capture current markers reference for safe async callback
                const currentMarkers = markers;

                // Get the single point data from the cluster
                (
                  mapRef.current!.getSource('orders') as mapboxgl.GeoJSONSource
                ).getClusterLeaves(
                  clusterInfo.clusterId,
                  1,
                  0,
                  (err, leaves) => {
                    if (err || !leaves || leaves.length === 0) return;

                    const orderData = JSON.parse(
                      leaves[0].properties!.orderData
                    );
                    const rotation = leaves[0].properties!.rotation || 0;
                    console.log(
                      `Creating cluster marker for order ${orderData.orderId}: rotation ${rotation}°`
                    );
                    const el = createCustomMarker(
                      orderData,
                      clusterInfo.coordinates,
                      rotation
                    );
                    const newMarker = new mapboxgl.Marker({
                      element: el,
                    }).setLngLat(clusterInfo.coordinates);

                    // Add click handler
                    el.addEventListener('click', () => {
                      if (orderData.orderTableId) {
                        navigate(`${PATH.RADAR}/${orderData.orderTableId}`);
                      }
                    });

                    currentMarkers[clusterInfo.markerId] = newMarker;
                    // Add marker immediately since this is async
                    newMarker.addTo(mapRef.current!);
                  }
                );
              } else {
                newMarkers[id] = existingMarker;
                if (!markersOnScreen[id]) existingMarker.addTo(mapRef.current!);
              }
            }
          }

          // Remove markers that are no longer visible
          for (const id in markersOnScreen) {
            if (!newMarkers[id]) {
              markersOnScreen[id].remove();
            }
          }
          markersOnScreen = newMarkers;
        };

        // Update markers on every frame
        mapRef.current!.on('render', () => {
          if (!mapRef.current!.isSourceLoaded('orders')) return;
          updateMarkers();
        });
      });
    }

    return () => {
      // Clean up any active popups before removing the map
      cleanupAllPopups();

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      setIsMapLoaded(false);
    };
  }, [navigate, createCustomMarker]);

  const geocodeAddress = async (
    address: string
  ): Promise<[number, number, string]> => {
    const query = await fetch(
      `${URLs.MAP_BOX_API}/geocoding/v5/mapbox.places/${encodeURIComponent(
        address
      )}.json?access_token=${mapboxgl.accessToken}`
    );
    const json = await query.json();

    if (!json.features || json.features.length === 0) {
      throw new Error(`Unable to geocode address: ${address}`);
    }

    const coordinates = json.features[0].center as [number, number];
    const placeId = json.features[0].id as string;

    return [coordinates[0], coordinates[1], placeId];
  };

  const removeAllMarkersFromDOM = () => {
    const markerElements = document.querySelectorAll('.mapboxgl-marker');
    markerElements.forEach((marker) => marker?.remove());
    const popUpElements = document.querySelectorAll('.mapboxgl-popup');
    popUpElements.forEach((popUp) => popUp?.remove());
  };

  const removeAllMarkers = () => {
    if (sortToMapReload.current) {
      if (mapRef.current?.getLayer('route-line')) {
        mapRef.current?.removeLayer('route-line');
      }

      if (mapRef.current?.getSource('route')) {
        mapRef.current?.removeSource('route');
      }

      // Clear all clustering markers using the global clear function
      if (mapRef.current && (mapRef.current as any)._clearAllMarkers) {
        (mapRef.current as any)._clearAllMarkers();
      }

      // Clear the GeoJSON source for clustering
      if (mapRef.current?.getSource('orders')) {
        (mapRef.current.getSource('orders') as mapboxgl.GeoJSONSource).setData({
          type: 'FeatureCollection',
          features: [],
        });
      }

      // Clean up any legacy markers
      for (let i = 0; i < orderMarkersPin.length; i++) {
        const marker = orderMarkersPin[i];
        marker?.remove();
      }
      removeAllMarkersFromDOM();
      SetOrderMarkersPin([]);
    }
  };

  // Calculate bearing angle between two coordinates
  const calculateBearing = (
    startLng: number,
    startLat: number,
    endLng: number,
    endLat: number
  ): number => {
    const dLng = ((endLng - startLng) * Math.PI) / 180;
    const startLatRad = (startLat * Math.PI) / 180;
    const endLatRad = (endLat * Math.PI) / 180;

    const y = Math.sin(dLng) * Math.cos(endLatRad);
    const x =
      Math.cos(startLatRad) * Math.sin(endLatRad) -
      Math.sin(startLatRad) * Math.cos(endLatRad) * Math.cos(dLng);

    const bearing = Math.atan2(y, x);
    const degrees = (bearing * 180) / Math.PI; // Convert to degrees

    // Check if coordinates are too similar (same location)
    const lngDiff = Math.abs(endLng - startLng);
    const latDiff = Math.abs(endLat - startLat);

    if (lngDiff < 0.001 && latDiff < 0.001) {
      return 0;
    }

    return degrees;
  };

  const setOrderMarker = async () => {
    // Ensure map is loaded and source exists before proceeding
    if (
      !sortToMapReload.current ||
      !isMapLoaded ||
      !mapRef.current?.getSource('orders')
    ) {
      return;
    }

    removeAllMarkers();

    const features: any[] = [];

    for (let i = 0; i < orders.length; i++) {
      const orderObj: any = orders[i];

      try {
        const shipperCoords = await geocodeAddress(orderObj.shipperFullAddress);

        if (!shipperCoords || shipperCoords.length < 2) {
          console.warn(`Could not find shipper coordinates for address`);
          continue;
        }

        let markerRotation = 0; // Default rotation (pointing up)

        // Calculate direction if consignee address exists
        if (orderObj.consigneeFullAddress) {
          try {
            const consigneeCoords = await geocodeAddress(
              orderObj.consigneeFullAddress
            );

            if (consigneeCoords && consigneeCoords.length >= 2) {
              // Calculate bearing from shipper to consignee
              markerRotation = calculateBearing(
                shipperCoords[0], // shipper lng
                shipperCoords[1], // shipper lat
                consigneeCoords[0], // consignee lng
                consigneeCoords[1] // consignee lat
              );

              // Debug log to verify rotation calculation
              console.log(
                `Order ${orderObj.orderId}: Rotation ${markerRotation.toFixed(
                  1
                )}°`,
                {
                  shipper: [shipperCoords[0], shipperCoords[1]],
                  consignee: [consigneeCoords[0], consigneeCoords[1]],
                  rotation: markerRotation,
                }
              );
            }
          } catch (consigneeError) {
            console.warn(
              `Could not geocode consignee address for order ${orderObj.orderId}`
            );
            // Keep default rotation if consignee geocoding fails
          }
        } else {
          console.log(
            `Order ${orderObj.orderId}: No consignee address, using default rotation (0°)`
          );
        }

        // Create GeoJSON feature for this order
        const feature = {
          type: 'Feature',
          geometry: {
            type: 'Point',
            coordinates: [shipperCoords[0], shipperCoords[1]],
          },
          properties: {
            orderTableId: orderObj.orderTableId,
            orderId: orderObj.orderId,
            status: activeTab,
            rotation: markerRotation,
            orderData: JSON.stringify(orderObj),
          },
        };

        features.push(feature);
      } catch (error: any) {
        logError(error, {
          errorMessage: error?.message || 'Error while geocoding address',
          errorLocation: 'Radar: setOrderMarker',
          storeInDatabase: true,
          logToConsole: true,
        });
      }
    }

    // Update the GeoJSON source with new features
    if (mapRef.current?.getSource('orders')) {
      (mapRef.current.getSource('orders') as mapboxgl.GeoJSONSource).setData({
        type: 'FeatureCollection',
        features: features,
      });
    }

    // Only set center and zoom if no orders or this is the initial load
    if (orders?.length === 0) {
      mapRef?.current?.setCenter([-93.7, 50]);
      mapRef?.current?.setZoom(3);
    }

    // Keep the orderMarkersPin for backward compatibility
    SetOrderMarkersPin([]);
  };

  useEffect(() => {
    setOrderMarker();
  }, [orders, isMapLoaded]);

  useEffect(() => {
    if (orders?.length > 0) {
      mapRef?.current?.setCenter([-93.7, 50]);
      mapRef?.current?.setZoom(3);
    }

    if (orders?.length === 0) {
      mapRef?.current?.setCenter([-93.7, 50]);
      mapRef?.current?.setZoom(3);
    }
  }, []);

  const getOrderList = () => {
    setIsOrdersLoading(true);
    setOrders([]);
    localStorage.setItem(TABLE_IDS.RADAR_LIST, JSON.stringify(params));
    removeAllMarkers();

    // Cancel the previous request if it exists
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create a new abort controller for the current request
    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;
    let isTempParams;

    if (params?.filter === 'in-transit') {
      isTempParams = {
        search: params?.search,
        startDate: params?.startDate,
        endDate: params?.endDate,
        sortField: params?.sortField,
        filter: params?.filter,
        sortType: params?.sortType,
        isAllTime: true,
        filterByServiceType: params?.filterByServiceType,
        filterByTag: params?.filterByTag,
      };
    } else {
      isTempParams = {
        search: params?.search,
        startDate: params?.startDate,
        endDate: params?.endDate,
        sortField: params?.sortField,
        filter: params?.filter,
        sortType: params?.sortType,
        filterByServiceType: params?.filterByServiceType,
        filterByTag: params?.filterByTag,
      };
    }

    getRadarOrderList({ ...isTempParams }, signal)
      .then((response: any) => {
        setOrders(response.data);
        const countData = {
          pickups: response?.count?.pickupOrderCount || 0,
          'in-transit': response?.count?.inTransitOrderCount || 0,
          delivered: response?.count?.deliveredOrderCount || 0,
        };

        setTabData((prevTabArr: any) =>
          prevTabArr.map(
            (tab: {
              value: 'pickups' | 'in-transit' | 'delivered';
              [key: string]: any;
            }) => ({
              ...tab,
              count: countData[tab.value] || 0,
            })
          )
        );
        setIsOrdersLoading(false);
      })
      .catch(async (e: any) => {
        await logError(e, {
          errorMessage: e?.message || 'Error while getting radar order list',
          errorLocation: 'Radar: getOrderList',
          storeInDatabase: true,
          logToConsole: true,
        });

        if (e.code === 'ERR_CANCELED') {
          return;
        }

        setIsOrdersLoading(false);
      })
      .finally(() => {});
  };

  useEffect(() => {
    getOrderList();

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [
    params?.activeFilter,
    params?.search,
    params?.startDate,
    params?.endDate,
    params?.sortField,
    params?.sortType,
    params?.filterByServiceType,
    params?.filterByTag,
    params?.filter,
  ]);

  useEffect(() => {
    initializeMap();
  }, []);

  useEffect(() => {
    const intervalId = setInterval(() => {
      if (mapRef.current && mapContainerRef.current) {
        mapRef.current?.resize();
      }
    }, 50);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <PageSectionLayout
      header={
        <Header
          title={
            <div className="flex items-center gap-x-2.5">
              {t('Radar.Radar')}
            </div>
          }
          Icon={() => <img src={Globe01} alt="radar" className="w-4 h-4" />}
          isShowNotificationBox
        />
      }
      contentClassName={`flex-1 overflow-auto !pt-0 !pb-0 !pl-0`}
    >
      <MapTableView
        orders={orders}
        isOrdersLoading={isOrdersLoading}
        setParams={setParams}
        params={params}
        sortToMapReload={sortToMapReload}
        setOrders={setOrders}
        mapContainerRef={mapContainerRef}
        tabData={tabData}
        setTabData={setTabData}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        getDotColor={getDotColor}
        getDotLabel={getDotLabel}
      />
    </PageSectionLayout>
  );
};
export default Radar;
