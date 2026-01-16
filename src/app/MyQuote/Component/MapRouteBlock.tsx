import { ArrowUpRight } from '@untitled-ui/icons-react/build/cjs';
import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import MapboxMap from 'src/app/Orders/OrderView/MapBoxMap';
import mapBox from 'src/assets/img/mapBox.png';
import ButtonCmp from 'src/components/ButtonCmp';
import LaneOverviewModel from 'src/components/LaneOverviewModel';
import { listQuote } from 'src/services/QuoteService';

const QuoteMapIt = () => {
  const { t } = useTranslation();
  const markerRef = useRef<mapboxgl.Marker | null>(null);
  const [startPoint, setStartPoint] = useState<any>(null);
  const [endPoint, setEndPoint] = useState<any>(null);
  const [distance, setDistance] = useState<any>(null);
  const [duration, setDuration] = useState<any>(null);
  const [isRouteLoading, setIsRouteLoading] = useState<boolean>(false);
  const [isShowLaneOverviewModal, setIsShowLaneOverviewModal] = useState(false);
  const [quoteData, setQuoteData] = useState<any>(null);

  // Fetch quote list data
  useEffect(() => {
    const fetchQuoteList = async () => {
      try {
        const response = await listQuote({
          page: 1,
          limit: 1,
        });

        if (response?.data && response?.data?.length > 0) {
          const quote = response.data[0];
          setQuoteData(quote);

          // Map quote data to coordinates
          const fromLat = quote?.shipperLatitude;
          const fromLng = quote?.shipperLongitude;
          const toLat = quote?.consigneeLatitude;
          const toLng = quote?.consigneeLongitude;

          if (fromLat && fromLng) {
            setStartPoint({
              lat: typeof fromLat === 'string' ? parseFloat(fromLat) : fromLat,
              lng: typeof fromLng === 'string' ? parseFloat(fromLng) : fromLng,
              name: quote?.shipperFullAddress || null,
            });
          } else {
            setStartPoint(null);
            setDistance(null);
            setDuration(null);
          }

          if (toLat && toLng) {
            setEndPoint({
              lat: typeof toLat === 'string' ? parseFloat(toLat) : toLat,
              lng: typeof toLng === 'string' ? parseFloat(toLng) : toLng,
              name: quote?.consigneeFullAddress || null,
            });
          } else {
            setEndPoint(null);
            setDistance(null);
            setDuration(null);
          }
        }
      } catch (error) {
        console.error('Error fetching quote list:', error);
      }
    };

    fetchQuoteList();
  }, []);

  // Reset loading state when points change
  useEffect(() => {
    if (startPoint && endPoint) {
      setDistance(null);
      setDuration(null);
      setIsRouteLoading(true);
    } else {
      setIsRouteLoading(false);
    }
  }, [startPoint, endPoint]);

  return (
    <>
      <div className="border border-utilityGray200 rounded-xl shadow-xs min-h-[298px] overflow-hidden">
        <div className="flex items-center bg-gray25 px-4 py-3 border-b border-utilityGray200">
          <h6 className="text-textSecondary text-sm font-semibold flex-1">
            {t('QuotingHub.PredictivePricing.Map-It')}
          </h6>
          <ButtonCmp
            className="btn-link-outline-primary"
            size="none"
            onClick={() => {
              setIsShowLaneOverviewModal(true);
            }}
            icon={<ArrowUpRight className="w-4 h-4" />}
            iconSide="right"
          >
            {t('QuotingHub.QuotingDashboard.Open_It')}
          </ButtonCmp>
        </div>

        <div className="p-4 bg-white">
          <div className="relative rounded-lg overflow-hidden border border-utilityGray200 w-full h-[220px] ">
            <MapboxMap
              startPoint={startPoint}
              endPoint={endPoint}
              height="100%"
              className="map-container"
              markerRef={markerRef}
              isShowRoute={!!(startPoint && endPoint)}
              isZoomable={false}
              isDraggable={true}
              isFullscreen={false}
              defaultZoom={2}
              setDistance={setDistance}
              setDuration={setDuration}
              setIsRouteLoading={setIsRouteLoading}
              preventCrossBorder={
                quoteData?.shipperCountry &&
                quoteData?.consigneeCountry &&
                quoteData?.shipperCountry === quoteData?.consigneeCountry
              }
              showMapControls={true}
            />
            {((distance && duration) || isRouteLoading) && (
              <div className="absolute bottom-4 right-4 px-1.5 py-1 bg-white rounded flex items-center gap-1.5 shadow-lg">
                <img src={mapBox} className="w-4 h-4" />
                {isRouteLoading ? (
                  <div className="flex items-center gap-1">
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-primary"></div>
                    <p className="text-grayLight900 text-[10px] leading-[14px] font-medium">
                      {t('Orders.Calculating_route')}
                    </p>
                  </div>
                ) : (
                  <>
                    <p className="text-grayLight900 text-xs font-medium">
                      {distance} {t('Orders.miles')}
                    </p>
                    <p className="text-utilityGray200">|</p>
                    <p className="text-grayLight900 text-xs font-medium">
                      {duration}
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {isShowLaneOverviewModal && (
        <LaneOverviewModel
          isOpen={isShowLaneOverviewModal}
          handleClose={() => setIsShowLaneOverviewModal(false)}
        />
      )}
    </>
  );
};

export default QuoteMapIt;
