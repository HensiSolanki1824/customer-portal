import mapboxgl from 'mapbox-gl';
import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { URLs } from 'src/constants/url';
import 'mapbox-gl/dist/mapbox-gl.css';

interface MapBoxProps {
  address: any;
  id: string;
  onReverseAddressFunc?: any;
  draggable?: boolean;
  height?: number;
  className?: string;
  isDefaultSatelliteView?: boolean;
  isOpenFromQuoting?: boolean;
}

const initialMapAddressVal = {
  fullAddress: '',
  address1: '',
  city: '',
  state: '',
  country: '',
  postal: '',
  latitude: '',
  longitude: '',
  stateCode: '',
  countryCode: '',
  streetNumber: '',
};

const MapBox: React.FC<MapBoxProps> = ({
  address,
  id,
  className,
  onReverseAddressFunc,
  draggable = true,
  height = 220,
}) => {
  const { t } = useTranslation();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);

  // Initialize Mapbox access token
  mapboxgl.accessToken = window?.MAPBOX_ACCESSTOKEN!;

  const reverseGeocode = async (lng: number, lat: number) => {
    try {
      const response = await fetch(
        `${URLs.MAP_BOX_GEOCODING_API}/${lng},${lat}.json?access_token=${mapboxgl.accessToken}`
      );
      const data = await response.json();

      if (data.features && data.features.length > 0) {
        const feature = data.features[0];
        const addressComponents = feature.context || [];

        let city = '';
        let state = '';
        let country = '';
        let postal = '';
        let stateCode = '';
        let countryCode = '';
        let streetNumber = '';
        let address1 = '';

        // Parse address components
        addressComponents.forEach((component: any) => {
          if (component.id.includes('place')) {
            city = component.text;
          } else if (component.id.includes('region')) {
            state = component.text;
            stateCode =
              component.short_code?.replace('us-', '') || component.text;
          } else if (component.id.includes('country')) {
            country = component.text;
            countryCode = component.short_code || '';
          } else if (component.id.includes('postcode')) {
            postal = component.text;
          }
        });

        // Extract address from place_name
        const placeName = feature.place_name;
        const addressParts = placeName.split(',');
        address1 = addressParts[0] || '';

        // Extract street number if present
        const addressMatch = address1.match(/^(\d+)\s+(.+)/);

        if (addressMatch) {
          streetNumber = addressMatch[1];
          address1 = addressMatch[2];
        }

        const addressObj = {
          fullAddress: placeName,
          address1: address1.trim(),
          city: city,
          state: state,
          country: country,
          postal: postal,
          latitude: lat,
          longitude: lng,
          stateCode: stateCode.toUpperCase(),
          countryCode: countryCode.toUpperCase(),
          streetNumber: streetNumber,
        };

        if (onReverseAddressFunc) {
          onReverseAddressFunc(addressObj);
        }
      } else {
        if (onReverseAddressFunc) {
          onReverseAddressFunc(initialMapAddressVal);
        }
      }
    } catch (error) {
      console.error(t('Common.Error_Reverse_Geocoding' as any), error);

      if (onReverseAddressFunc) {
        onReverseAddressFunc(initialMapAddressVal);
      }
    }
  };

  const initializeMap = () => {
    if (mapContainerRef.current && !mapRef.current) {
      const latitude = parseFloat(address?.latitude);
      const longitude = parseFloat(address?.longitude);

      const validCoordinates = !isNaN(latitude) && !isNaN(longitude);

      mapRef.current = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: 'mapbox://styles/mapbox/light-v11',
        center: validCoordinates
          ? [longitude, latitude]
          : [-106.346771, 56.130366],
        zoom: validCoordinates ? 15 : 3,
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

      mapRef.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

      // Add marker
      if (validCoordinates) {
        markerRef.current = new mapboxgl.Marker({
          draggable: draggable,
          color: 'red',
        })
          .setLngLat([longitude, latitude])
          .addTo(mapRef.current);

        // Add drag event listener
        if (draggable && markerRef.current) {
          markerRef.current.on('dragend', () => {
            const lngLat = markerRef.current!.getLngLat();
            reverseGeocode(lngLat.lng, lngLat.lat);
          });
        }
      }
    }
  };

  const updateMarkerPosition = () => {
    if (mapRef.current) {
      const latitude = parseFloat(address?.latitude);
      const longitude = parseFloat(address?.longitude);

      if (!isNaN(latitude) && !isNaN(longitude)) {
        const newLngLat: [number, number] = [longitude, latitude];

        if (!markerRef.current) {
          markerRef.current = new mapboxgl.Marker({
            draggable: draggable,
            color: 'red',
          })
            .setLngLat(newLngLat)
            .addTo(mapRef.current);

          if (draggable && markerRef.current) {
            markerRef.current.on('dragend', () => {
              const lngLat = markerRef.current!.getLngLat();
              reverseGeocode(lngLat.lng, lngLat.lat);
            });
          }
        } else {
          markerRef.current.setLngLat(newLngLat);
        }

        mapRef.current.setCenter(newLngLat);
        mapRef.current.setZoom(15);
      } else if (markerRef.current) {
        // Invalid coordinates - remove marker and reset to default view
        markerRef.current.remove();
        markerRef.current = null;
        mapRef.current.setCenter([-106.346771, 56.130366]);
        mapRef.current.setZoom(3);
      }
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      initializeMap();
    }, 500);

    return () => {
      clearTimeout(timer);

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      updateMarkerPosition();
    }, 500);

    return () => clearTimeout(timer);
  }, [address]);

  return (
    <div
      className={className}
      id={id}
      ref={mapContainerRef}
      style={{ width: '100%', height: `${height}px` }}
    />
  );
};

export default MapBox;
