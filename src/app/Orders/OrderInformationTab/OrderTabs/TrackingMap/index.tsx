import { Copy05 } from '@untitled-ui/icons-react/build/cjs';
import mapboxgl from 'mapbox-gl';
import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ButtonCmp from 'src/components/ButtonCmp';
import CommonModal from 'src/components/CommonModal';
import StatusDotProfileCmp from 'src/components/StatusDotProfileCmp';
import { formatLastUpdate } from 'src/utils/CommonFunctions';
import 'mapbox-gl/dist/mapbox-gl.css';

interface TrackingMapProps {
  order: any;
  currentLegData?: any;
  isLoading?: boolean;
}

const TrackingMap: React.FC<TrackingMapProps> = ({
  order,
  isLoading = false,
}) => {
  const { t } = useTranslation();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const [currentLocationMarker, setCurrentLocationMarker] =
    useState<mapboxgl.Marker | null>(null);
  const [pickupMarker, setPickupMarker] = useState<mapboxgl.Marker | null>(
    null
  );
  const [deliveryMarker, setDeliveryMarker] = useState<mapboxgl.Marker | null>(
    null
  );
  const [mapLoaded, setMapLoaded] = useState(false);
  const [showLocationHistoryModal, setShowLocationHistoryModal] =
    useState(false);

  // Initialize Mapbox access token
  mapboxgl.accessToken = window?.MAPBOX_ACCESSTOKEN!;

  const createCustomMarkerElement = (
    color: string,
    isCurrentLocation = false
  ) => {
    const element = document.createElement('div');

    if (isCurrentLocation) {
      // Custom truck marker for current location
      element.innerHTML = `
        <div class="relative">
          <div class="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center shadow-lg">
            <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z"/>
              <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707L16 7.586A1 1 0 0015.414 7H14z"/>
            </svg>
          </div>
          <div class="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-white px-2 py-1 rounded shadow-md text-xs whitespace-nowrap">
            Current Location
          </div>
        </div>
      `;
    } else {
      // Custom SVG marker for pickup/delivery locations
      const uniqueId = Math.random().toString(36).substr(2, 9);
      element.innerHTML = `
        <svg width="32" height="37" viewBox="0 0 32 37" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g filter="url(#filter0_dddd_${uniqueId})">
            <path d="M13.6409 7.66499C18.967 6.20395 24.4691 9.33718 25.9301 14.6633C27.3912 19.9893 24.2579 25.4914 18.9319 26.9525C13.6058 28.4135 8.10372 25.2803 6.64267 19.9542C5.18162 14.6281 8.31485 9.12604 13.6409 7.66499Z" fill="${
              color === 'green'
                ? '#6172F3'
                : color === 'red'
                ? '#6172F3'
                : '#6172F3'
            }"/>
            <path d="M24.9658 14.9278C26.2807 19.7213 23.4608 24.6731 18.6673 25.9881C13.8738 27.303 8.92199 24.4831 7.60705 19.6896C6.2921 14.8962 9.11201 9.94431 13.9055 8.62937C18.699 7.31442 23.6508 10.1343 24.9658 14.9278Z" stroke="white" stroke-width="2"/>
          </g>
          <defs>
            <filter id="filter0_dddd_${uniqueId}" x="-1.36007" y="-2.12333" width="35.2929" height="40.6496" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
              <feFlood flood-opacity="0" result="BackgroundImageFix"/>
              <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
              <feOffset dy="-3.57143"/>
              <feGaussianBlur stdDeviation="1.78571"/>
              <feComposite in2="hardAlpha" operator="out"/>
              <feColorMatrix type="matrix" values="0 0 0 0 0.0627451 0 0 0 0 0.0941176 0 0 0 0 0.156863 0 0 0 0.06 0"/>
              <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_${uniqueId}"/>
              <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
              <feMorphology radius="1.78571" operator="erode" in="SourceAlpha" result="effect2_dropShadow_${uniqueId}"/>
              <feOffset dy="3.57143"/>
              <feGaussianBlur stdDeviation="3.57143"/>
              <feComposite in2="hardAlpha" operator="out"/>
              <feColorMatrix type="matrix" values="0 0 0 0 0.0627451 0 0 0 0 0.0941176 0 0 0 0 0.156863 0 0 0 0.1 0"/>
              <feBlend mode="normal" in2="effect1_dropShadow_${uniqueId}" result="effect2_dropShadow_${uniqueId}"/>
              <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
              <feOffset dy="3.57143"/>
              <feGaussianBlur stdDeviation="1.78571"/>
              <feComposite in2="hardAlpha" operator="out"/>
              <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.1 0"/>
              <feBlend mode="normal" in2="effect2_dropShadow_${uniqueId}" result="effect3_dropShadow_${uniqueId}"/>
              <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
              <feOffset dy="3.57143"/>
              <feGaussianBlur stdDeviation="1.78571"/>
              <feComposite in2="hardAlpha" operator="out"/>
              <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.1 0"/>
              <feBlend mode="normal" in2="effect3_dropShadow_${uniqueId}" result="effect4_dropShadow_${uniqueId}"/>
              <feBlend mode="normal" in="SourceGraphic" in2="effect4_dropShadow_${uniqueId}" result="shape"/>
            </filter>
          </defs>
        </svg>
      `;
    }

    element.style.cursor = 'pointer';

    return element;
  };

  const initializeMap = () => {
    console.log('initializeMap called:', {
      containerReady: !!mapContainerRef.current,
      mapExists: !!mapRef.current,
      mapLoaded,
    });

    if (mapRef.current) {
      console.log('Map already exists, skipping initialization');

      return;
    }

    if (!mapContainerRef.current) {
      console.log('Map container not ready');

      return;
    }

    if (!mapboxgl.accessToken || !window?.MAPBOX_ACCESSTOKEN) {
      console.error('Mapbox access token not available');

      return;
    }

    console.log('Initializing map...');

    try {
      mapRef.current = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: 'mapbox://styles/mapbox/light-v11',
        center: [-106.346771, 56.130366], // Default center (North America)
        zoom: 4,
        minZoom: 1,
        pitch: 0,
        bearing: 0,
        pitchWithRotate: false,
        dragRotate: false,
        touchZoomRotate: false,
        boxZoom: true,
        antialias: true,
        projection: 'mercator',
        attributionControl: false,
      });

      console.log('Map instance created');

      mapRef.current.addControl(new mapboxgl.NavigationControl(), 'top-right');
      mapRef.current.addControl(new mapboxgl.FullscreenControl(), 'top-right');

      // Wait for map to load before processing markers
      mapRef.current.on('load', () => {
        console.log('Map loaded successfully');
        setMapLoaded(true);
      });

      mapRef.current.on('error', (e) => {
        console.error('Map error:', e);
        setMapLoaded(false);
      });

      mapRef.current.on('style.load', () => {
        console.log('Map style loaded');
        setMapLoaded(true);
      });
    } catch (error) {
      console.error('Error initializing map:', error);
      setMapLoaded(false);
    }
  };

  const addMarkersAndRoute = async () => {
    if (!mapRef.current || !mapLoaded || !order) {
      console.log('Prerequisites not met:', {
        mapReady: !!mapRef.current,
        mapLoaded,
        hasOrder: !!order,
      });

      return;
    }

    console.log('Adding markers and route for order:', order?.orderId);

    // Clear existing markers
    if (currentLocationMarker) {
      currentLocationMarker.remove();
      setCurrentLocationMarker(null);
    }

    if (pickupMarker) {
      pickupMarker.remove();
      setPickupMarker(null);
    }

    if (deliveryMarker) {
      deliveryMarker.remove();
      setDeliveryMarker(null);
    }

    const coordinates: [number, number][] = [];

    // Add pickup location
    if (order?.shipperAddress?.longitude && order?.shipperAddress?.latitude) {
      const pickupCoords: [number, number] = [
        parseFloat(order.shipperAddress.longitude),
        parseFloat(order.shipperAddress.latitude),
      ];
      console.log('Adding pickup marker at:', pickupCoords);
      coordinates.push(pickupCoords);

      try {
        const pickupElement = createCustomMarkerElement('green');
        const pickup = new mapboxgl.Marker({ element: pickupElement })
          .setLngLat(pickupCoords)
          .setPopup(
            new mapboxgl.Popup().setHTML(`
            <div class="p-2">
              <h4 class="font-semibold text-sm text-green-600">📍 Pickup Location</h4>
              <p class="text-xs text-gray-600">${order.shipperAddress.city}, ${order.shipperAddress.stateCode}</p>
              <p class="text-xs text-gray-500 mt-1">${order.shipperAddress.fullAddress}</p>
            </div>
          `)
          )
          .addTo(mapRef.current);
        setPickupMarker(pickup);
      } catch (error) {
        console.error('Error adding pickup marker:', error);
      }
    } else {
      console.log('No pickup coordinates found:', {
        longitude: order?.shipperAddress?.longitude,
        latitude: order?.shipperAddress?.latitude,
      });
    }

    // Add current location if available
    if (order?.currentLocation?.longitude && order?.currentLocation?.latitude) {
      const currentCoords: [number, number] = [
        parseFloat(order.currentLocation.longitude),
        parseFloat(order.currentLocation.latitude),
      ];
      coordinates.push(currentCoords);

      // Create custom truck marker for current location
      const truckElement = createCustomMarkerElement('blue', true);
      const current = new mapboxgl.Marker({ element: truckElement })
        .setLngLat(currentCoords)
        .addTo(mapRef.current);
      setCurrentLocationMarker(current);
    }

    // Add delivery location
    if (
      order?.consigneeAddress?.longitude &&
      order?.consigneeAddress?.latitude
    ) {
      const deliveryCoords: [number, number] = [
        parseFloat(order.consigneeAddress.longitude),
        parseFloat(order.consigneeAddress.latitude),
      ];
      coordinates.push(deliveryCoords);

      try {
        const deliveryElement = createCustomMarkerElement('red');
        const delivery = new mapboxgl.Marker({ element: deliveryElement })
          .setLngLat(deliveryCoords)
          .setPopup(
            new mapboxgl.Popup().setHTML(`
            <div class="p-2">
              <h4 class="font-semibold text-sm text-red-600">🏁 Delivery Location</h4>
              <p class="text-xs text-gray-600">${order.consigneeAddress.city}, ${order.consigneeAddress.stateCode}</p>
              <p class="text-xs text-gray-500 mt-1">${order.consigneeAddress.fullAddress}</p>
            </div>
          `)
          )
          .addTo(mapRef.current);
        setDeliveryMarker(delivery);
      } catch (error) {
        console.error('Error adding delivery marker:', error);
      }
    } else {
      console.log('No delivery coordinates found:', {
        longitude: order?.consigneeAddress?.longitude,
        latitude: order?.consigneeAddress?.latitude,
      });
    }

    // Draw route if we have pickup and delivery coordinates
    if (coordinates.length >= 2) {
      const routeUrl = `https://api.mapbox.com/directions/v5/mapbox/driving/${
        coordinates[0][0]
      },${coordinates[0][1]};${coordinates[coordinates.length - 1][0]},${
        coordinates[coordinates.length - 1][1]
      }?geometries=geojson&access_token=${mapboxgl.accessToken}`;

      try {
        const response = await fetch(routeUrl);
        const data = await response.json();

        if (data.routes && data.routes[0]) {
          const route = data.routes[0].geometry;

          // Add route layer
          if (mapRef.current.getLayer('route')) {
            mapRef.current.removeLayer('route');
          }

          if (mapRef.current.getSource('route')) {
            mapRef.current.removeSource('route');
          }

          mapRef.current.addSource('route', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: route,
            },
          });

          mapRef.current.addLayer({
            id: 'route',
            type: 'line',
            source: 'route',
            layout: {
              'line-join': 'round',
              'line-cap': 'round',
            },
            paint: {
              'line-color': '#3B82F6',
              'line-width': 4,
            },
          });

          // Fit map to show all coordinates
          const bounds = new mapboxgl.LngLatBounds();
          coordinates.forEach((coord) => bounds.extend(coord));

          if (mapRef.current) {
            mapRef.current.fitBounds(bounds, { padding: 50 });
          }
        }
      } catch (error) {
        console.error('Error fetching route:', error);

        // Even if route fails, fit bounds to show markers
        if (coordinates.length > 0 && mapRef.current) {
          const bounds = new mapboxgl.LngLatBounds();
          coordinates.forEach((coord) => bounds.extend(coord));
          mapRef.current.fitBounds(bounds, { padding: 100 });
        }
      }
    } else if (coordinates.length === 1 && mapRef.current) {
      // If only one coordinate, center on it
      mapRef.current.setCenter(coordinates[0]);
      mapRef.current.setZoom(10);
    }
  };

  // Initialize map once
  useEffect(() => {
    // Multiple attempts to initialize map
    let attemptCount = 0;
    const maxAttempts = 5;

    const attemptInitialization = () => {
      attemptCount++;

      if (mapContainerRef.current && !mapRef.current) {
        initializeMap();
      } else if (attemptCount < maxAttempts) {
        setTimeout(attemptInitialization, 200);
      } else {
        console.error(
          'Failed to initialize map after',
          maxAttempts,
          'attempts'
        );
      }
    };

    // Start first attempt after short delay to ensure DOM is ready
    const initialTimer = setTimeout(attemptInitialization, 100);

    return () => {
      clearTimeout(initialTimer);

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        setMapLoaded(false);
      }
    };
  }, []);

  // Add markers when both map is loaded and order data is available
  useEffect(() => {
    if (mapRef.current && mapLoaded && order && !isLoading) {
      const timer = setTimeout(() => {
        addMarkersAndRoute();
      }, 100); // Short delay to ensure everything is ready

      return () => clearTimeout(timer);
    } else {
      console.log('Conditions not met:', {
        mapExists: !!mapRef.current,
        mapLoaded,
        hasOrder: !!order,
        isNotLoading: !isLoading,
      });
    }
  }, [mapLoaded, order, isLoading]);

  const handleViewLocationHistory = () => {
    setShowLocationHistoryModal(true);
  };

  // Static tracking updates data
  const trackingUpdates = [
    {
      id: 1,
      location: 'Bowden',
      address: '53751 Blick Spring, Worcester, Nova Scotia T0T 5O5, Canada',
      timestamp: 'Nov 4th, 10:30 AM',
    },
    {
      id: 2,
      location: 'Calgary',
      address:
        '4990 Lockman Mill, Jeffersonville, Newfoundland and Labrador P6O 8I6, Canada',
      timestamp: 'Nov 4th, 10:30 AM',
    },
    {
      id: 3,
      location: 'Toronto',
      address: "827 Kemmer Keys, O'Konbury, Quebec L1W 6A4, Canada",
      timestamp: 'Nov 4th, 7:00 AM',
    },
    {
      id: 4,
      location: 'Whitehorse',
      address: "856 Kemmer Keys, O'Konbury, Quebec L1W 6A4, Canada",
      timestamp: 'Nov 4th, 3:00 AM',
    },
  ];

  if (isLoading) {
    return (
      <div className="h-96 bg-gray-50 rounded-lg animate-pulse flex items-center justify-center">
        <div className="text-gray-500">Loading tracking information...</div>
      </div>
    );
  }

  if (!window?.MAPBOX_ACCESSTOKEN) {
    return (
      <div className="h-96 bg-gray-50 rounded-lg flex items-center justify-center border border-red-200">
        <div className="text-center">
          <div className="text-red-600 font-medium">
            Map Configuration Error
          </div>
          <div className="text-red-500 text-sm">
            Mapbox access token not found
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="!p-0 rounded-lg border border-utilityGray200 overflow-hidden bg-white">
      {order?.currentLocation && (
        <div className="bg-white px-3 py-2.5 border-b border-utilityGray200">
          <h3 className="text-grayLight900 text-sm font-medium">
            {order.currentLocation.address ||
              order.currentLocation.city ||
              'Current Location'}
          </h3>
          {order.currentLocation.updatedAt && (
            <StatusDotProfileCmp
              dotColor="green"
              label={`${t('Orders.Last_update')}:{' '}
               ${formatLastUpdate(order.currentLocation.updatedAt)}`}
            />
          )}
        </div>
      )}

      {/* Map Container */}
      <div className="relative">
        {!mapLoaded && (
          <div className="absolute inset-0 bg-gray-100 flex items-center justify-center z-10">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
              <div className="text-gray-600 text-sm">Loading map...</div>
            </div>
          </div>
        )}
        <div
          ref={mapContainerRef}
          className="w-full h-96 overflow-hidden"
          style={{ minHeight: '400px' }}
        />

        {/* Order Details Overlay */}
        <div className="absolute top-3 left-3 flex gap-x-3">
          <div className="bg-white px-3 py-2.5 rounded-md shadow-sm border border-borderPrimary space-y-0.5 min-w-[150px]">
            <h6 className="text-[12px] leading-[18px] text-gray500 font-medium flex items-center">
              <span className="h-1.5 w-1.5 bg-successSecondary rounded-full block me-1.5"></span>{' '}
              <span className="text-gray500 text-[12px] leading-[18px] font-medium">
                Last update 18 min ago
              </span>
            </h6>
            <p className="text-grayLight900 text-sm font-medium flex gap-x-2 items-center">
              8001 S Orange Blossom Trl, Orlando, USA
              <Copy05 className="w-4 h-4 text-primary cursor-pointer" />
            </p>
          </div>

          <div className="bg-white px-3 py-2.5 rounded-md shadow-sm border border-borderPrimary space-y-0.5 min-w-[150px]">
            <h6 className="text-xs leading-[1.5] text-gray500 font-medium">
              Total Distance
            </h6>
            <p className="text-grayLight900 text-sm font-medium flex gap-x-2 items-center">
              1000 miles
            </p>
          </div>
        </div>
        <div className="absolute bottom-3 right-3">
          <ButtonCmp
            className="btn-outline-primary"
            onClick={handleViewLocationHistory}
            type="button"
          >
            {t('Orders.View_Location_History')}
          </ButtonCmp>
        </div>
      </div>

      {/* Location History Modal */}
      {showLocationHistoryModal && (
        <CommonModal
          title="Tracking Updates"
          handleClose={() => setShowLocationHistoryModal(false)}
          size="max-w-[600px]"
        >
          <div className="p-5">
            <div className="relative">
              {/* Vertical line connecting all items */}
              <div className="absolute left-[4px] top-[12px] bottom-[12px] w-[1.5px] bg-[#4CA30D]"></div>

              {/* Timeline items */}
              <div className="space-y-4">
                {trackingUpdates.map((update) => (
                  <div key={update.id} className="relative flex gap-x-3">
                    {/* Green dot */}
                    <div className="relative z-10 flex-shrink-0 pt-2">
                      <div className="w-[10px] h-[10px] bg-green700 rounded-full"></div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 border border-utilityGray200 rounded-lg p-2">
                      <div className="flex justify-between items-start mb-2">
                        <h6 className="text-grayLight900 text-sm font-medium">
                          {update.location}
                        </h6>
                        <span className="text-gray500 text-[11px] font-normal leading-[18px] whitespace-nowrap ml-2">
                          {update.timestamp}
                        </span>
                      </div>
                      <p className="text-grayLight900 text-[12px] font-normal leading-[18px]">
                        {update.address}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CommonModal>
      )}
    </div>
  );
};

export default TrackingMap;
