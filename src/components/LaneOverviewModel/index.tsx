import {
  SwitchVertical01,
  SwitchVertical02,
} from '@untitled-ui/icons-react/build/cjs';
import React, { useEffect, useRef, useState } from 'react';
import MapboxMap from 'src/app/Orders/OrderView/MapBoxMap';
import mapBox from 'src/assets/img/mapBox.png';
import ButtonCmp from 'src/components/ButtonCmp';
import CommonModal from 'src/components/CommonModal';
import StatusDotProfileCmp from 'src/components/StatusDotProfileCmp';
import { listQuote } from 'src/services/QuoteService';

interface LaneOverviewModelProps {
  isOpen: boolean;
  handleClose: () => void;
}

const LaneOverviewModel: React.FC<LaneOverviewModelProps> = ({
  isOpen,
  handleClose,
}) => {
  const markerRef = useRef<mapboxgl.Marker | null>(null);
  const [isSwapped, setIsSwapped] = useState(false);
  const [fromFullAddress, setFromFullAddress] = useState<any>(null);
  const [toFullAddress, setToFullAddress] = useState<any>(null);
  const [startPoint, setStartPoint] = useState<any>(null);
  const [endPoint, setEndPoint] = useState<any>(null);
  const [distance, setDistance] = useState<any>(null);
  const [duration, setDuration] = useState<any>(null);

  const handleSwapLocations = () => {
    setIsSwapped(!isSwapped);
  };

  // Fetch quote list data
  useEffect(() => {
    const fetchQuoteList = async () => {
      if (!isOpen) return;

      try {
        const response = await listQuote({
          page: 1,
          limit: 1,
        });

        if (response?.data && response?.data?.length > 0) {
          const quote = response.data[0];

          // Map quote data to address format
          const shipperAddress = {
            fullAddress: quote?.shipperFullAddress || '',
            address1: quote?.shipperAddress1 || '',
            city: quote?.shipperCity || '',
            state: quote?.shipperState || '',
            country: quote?.shipperCountry || '',
            postal: quote?.shipperPostal || '',
            latitude: quote?.shipperLatitude || '',
            longitude: quote?.shipperLongitude || '',
            stateCode: quote?.shipperStateCode || '',
            countryCode: quote?.shipperCountryCode || '',
            streetNumber: quote?.shipperStreetNumber || null,
            companyName: quote?.shipperCompanyName || null,
          };

          const consigneeAddress = {
            fullAddress: quote?.consigneeFullAddress || '',
            address1: quote?.consigneeAddress1 || '',
            city: quote?.consigneeCity || '',
            state: quote?.consigneeState || '',
            country: quote?.consigneeCountry || '',
            postal: quote?.consigneePostal || '',
            latitude: quote?.consigneeLatitude || '',
            longitude: quote?.consigneeLongitude || '',
            stateCode: quote?.consigneeStateCode || '',
            countryCode: quote?.consigneeCountryCode || '',
            streetNumber: quote?.consigneeStreetNumber || null,
            companyName: quote?.consigneeCompanyName || null,
          };

          if (isSwapped) {
            setFromFullAddress(consigneeAddress);
            setToFullAddress(shipperAddress);
          } else {
            setFromFullAddress(shipperAddress);
            setToFullAddress(consigneeAddress);
          }
        }
      } catch (error) {
        console.error('Error fetching quote list:', error);
      }
    };

    fetchQuoteList();
  }, [isOpen, isSwapped]);

  useEffect(() => {
    if (fromFullAddress?.latitude) {
      setStartPoint({
        lat:
          typeof fromFullAddress?.latitude === 'string'
            ? parseFloat(fromFullAddress?.latitude)
            : fromFullAddress?.latitude,
        lng:
          typeof fromFullAddress?.longitude === 'string'
            ? parseFloat(fromFullAddress?.longitude)
            : fromFullAddress?.longitude,
        name: fromFullAddress?.fullAddress || null,
      });
    } else {
      setStartPoint(null);
      setDistance(null);
      setDuration(null);
    }
  }, [fromFullAddress]);

  useEffect(() => {
    if (toFullAddress?.latitude) {
      setEndPoint({
        lat:
          typeof toFullAddress?.latitude === 'string'
            ? parseFloat(toFullAddress?.latitude)
            : toFullAddress?.latitude,
        lng:
          typeof toFullAddress?.longitude === 'string'
            ? parseFloat(toFullAddress?.longitude)
            : toFullAddress?.longitude,
        name: toFullAddress?.fullAddress || null,
      });
    } else {
      setEndPoint(null);
      setDistance(null);
      setDuration(null);
    }
  }, [toFullAddress]);

  useEffect(() => {
    if (startPoint && endPoint) {
      setDistance(null);
      setDuration(null);
    }
  }, [startPoint?.lat, startPoint?.lng, endPoint?.lat, endPoint?.lng]);

  return (
    <CommonModal
      title="Lane Overview"
      handleClose={handleClose}
      modalFooterClass="!border-0 !bg-transparent"
      modalClassName="flex flex-col p-0"
      size="max-w-4xl"
    >
      <div className="p-5">
        <div className="rounded-xl border border-utilityGray200 bg-white p-4 space-y-4">
          <div className="rounded-lg border border-utilityGray200 bg-gray50 shadow-[inset_0_2px_4px_-2px_rgba(16,24,40,0.06)] p-3">
            <ul className="space-y-0.5">
              <li className="relative flex items-start gap-x-3 overflow-hidden pr-[34px]">
                <div className="after:content-[''] after:h-full after:w-[2px] after:rounded-sm after:top-0 after:absolute flex items-center justify-center after:border-gray400 after:border-dashed after:border-l">
                  <div className="w-[20px] h-[20px] bg-gray50 flex justify-center items-center z-[2]">
                    <StatusDotProfileCmp dotColor="green" />
                  </div>
                </div>

                <div className="flex-1 text-grayLight900 text-xs font-medium overflow-hidden">
                  <div className="text-textSecondary text-sm font-normal truncate cursor-default">
                    {fromFullAddress?.fullAddress}
                  </div>
                </div>
              </li>
              <li className="relative flex items-start gap-x-3 overflow-hidden !-my-[7px]">
                <div className="after:content-[''] after:h-full after:w-[2px] after:rounded-sm after:top-0 after:absolute flex items-center justify-center after:border-gray400 after:border-dashed after:border-l">
                  <div className="w-[20px] h-[20px] flex justify-center items-center"></div>
                </div>

                <div className="flex-1 flex items-center gap-x-4">
                  <p className="flex-1 border-t border-utilityGray200"></p>
                  <ButtonCmp
                    className="btn_secondary_black"
                    size="square-sm"
                    onClick={handleSwapLocations}
                  >
                    {isSwapped ? (
                      <SwitchVertical01 className="w-3.5 h-3.5 text-grayLight900" />
                    ) : (
                      <SwitchVertical02 className="w-3.5 h-3.5 text-grayLight900" />
                    )}
                  </ButtonCmp>
                </div>
              </li>
              <li className="relative flex gap-x-3 overflow-hidden pr-[34px]">
                <div className="after:content-[''] after:h-0 after:w-[2px] after:rounded-sm after:top-0 after:absolute flex items-center justify-center after:bg-successSecondary">
                  {/* <MarkerPin02 className="w-[18px] h-[18px] text-textSecondary" /> */}
                  <div className="w-[20px] h-[20px] bg-gray50 flex justify-center items-center z-[2]">
                    <StatusDotProfileCmp dotColor="primary" />
                  </div>
                </div>

                <div className="flex-1 text-grayLight900 text-xs font-medium overflow-hidden">
                  <div className="text-textSecondary text-sm font-normal truncate cursor-default">
                    {toFullAddress?.fullAddress}
                  </div>
                </div>
              </li>
            </ul>
          </div>

          {/* Map Container */}
          <div className="relative rounded-lg overflow-hidden border border-utilityGray200 w-[822px] h-[500px]">
            <MapboxMap
              startPoint={startPoint}
              endPoint={endPoint}
              height="100%"
              className="map-container"
              markerRef={markerRef}
              isShowRoute={!!(startPoint && endPoint)}
              isZoomable={true}
              isDraggable={true}
              isFullscreen={false}
              defaultZoom={2}
              setDistance={setDistance}
              setDuration={setDuration}
              preventCrossBorder={
                fromFullAddress?.country &&
                toFullAddress?.country &&
                fromFullAddress?.country === toFullAddress?.country
              }
              showMapControls={true}
              startMarkerColor="#17B26A"
              endMarkerColor="#444CE7"
            />
            {distance && duration && (
              <div className="absolute bottom-4 right-4 px-1.5 py-1 bg-white rounded flex items-center gap-1.5 shadow-lg">
                <img src={mapBox} className="w-4 h-4" />
                <p className="text-grayLight900 text-sm font-medium">
                  {distance} miles
                  <span className="text-borderPrimary mx-1">|</span>
                  {duration}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </CommonModal>
  );
};

export default LaneOverviewModel;
