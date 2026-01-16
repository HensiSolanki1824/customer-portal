import React from 'react';
import { useTranslation } from 'react-i18next';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import BadgeCmp from 'src/components/BadgeCmp';
import TruncateTextCmp from 'src/components/TruncateText';

import icon from '../../../assets/img/fedex.png';
import icon1 from '../../../assets/img/kindersloy.png';
import icon2 from '../../../assets/img/polaris.png';
import icon3 from '../../../assets/img/tst-cf.png';
import icon4 from '../../../assets/img/xpo.png';

// Define the data structure for shipment items
interface ShipmentItem {
  id: string;
  shipmentNumber: string;
  carrierIcon: string;
  serviceType: string;
  status: string;
  pickupTime: string;
  pickupAddress: string;
  deliveryTime?: string;
  deliveryAddress?: string;
}

// Separate component for each slider item to properly handle refs
const SliderItem: React.FC<{ item: ShipmentItem }> = ({ item }) => {
  const { t } = useTranslation();
  // Create a new ref for each instance
  const addressRef = React.useRef<HTMLParagraphElement>(null);

  // Function to get badge type based on status
  const getStatusBadgeType = (status: string) => {
    switch (status.toLowerCase()) {
      case 'on time':
      case 'on schedule':
        return 'success';
      case 'running late':
      case 'delayed':
        return 'warning';
      case 'cancelled':
        return 'error';
      default:
        return 'info';
    }
  };

  return (
    <div className="px-2 py-5">
      <div className="rounded-xl border border-utilityGray200 overflow-hidden bg-white hover:shadow-lgc">
        <div className="bg-gray50 px-3 py-6 space-y-1 text-center">
          <div className="table-profile-wrap flex items-center justify-center">
            <img
              src={item.carrierIcon}
              alt="carrier icon"
              className="table-profile-icn-circle-xl w-14 h-14"
            />
            {/* BELOW CODE WILL BE USED WHEN NO IMAGE FOUND */}
            {/* <div className="table-profile-customer-circle-xl w-14 h-14">WA</div> */}
          </div>
          <h6 className="text-grayLight900 text-sm font-medium">
            {t('Dashboard.UpcomingPickupDelivery.Shipment_Number', {
              number: item.shipmentNumber,
            })}
          </h6>
        </div>
        <div className="p-3 space-y-3">
          <div className="flex gap-x-1">
            <BadgeCmp style="modern" type="success">
              {item.serviceType}
            </BadgeCmp>
            <BadgeCmp style="modern" type={getStatusBadgeType(item.status)}>
              {item.status}
            </BadgeCmp>
          </div>
          <div className="space-y-2">
            <div className="space-y-0.5">
              <h6 className="text-gray500 text-xs font-normal">
                {t('Dashboard.UpcomingPickupDelivery.Pickup_Appointment')}
              </h6>
              <p className="text-grayLight900 text-xs font-medium">
                {item.pickupTime}
              </p>
            </div>
            <div className="space-y-0.5">
              <h6 className="text-gray500 text-xs font-normal">
                {t('Dashboard.UpcomingPickupDelivery.Pickup_Address')}
              </h6>
              <TruncateTextCmp
                message={item.pickupAddress}
                refName={addressRef}
                tooltipType="action"
              >
                <p
                  className="text-grayLight900 text-xs font-medium truncate"
                  ref={addressRef}
                >
                  {item.pickupAddress}
                </p>
              </TruncateTextCmp>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface SlickSliderProps {
  itemCount?: number;
}

export default function SlickSlider({ itemCount = 10 }: SlickSliderProps) {
  // Function to generate random shipment data
  const generateShipmentData = (count: number): ShipmentItem[] => {
    const serviceTypes = ['LTL', 'FTL', 'Express', 'Intermodal', 'Air Freight'];
    const statuses = [
      'On Time',
      'On Schedule',
      'Running Late',
      'Delayed',
      'In Transit',
    ];
    const cities = [
      'Montréal, QC H3B 4G5, Canada',
      'Toronto, ON M5V 3A8, Canada',
      'Vancouver, BC V6C 1G8, Canada',
      'Calgary, AB T2P 1J9, Canada',
      'Edmonton, AB T5J 0R2, Canada',
      'Ottawa, ON K1P 1J1, Canada',
      'Winnipeg, MB R3C 0P8, Canada',
      'Quebec City, QC G1R 4P3, Canada',
      'Halifax, NS B3J 1S9, Canada',
      'Victoria, BC V8W 1P6, Canada',
    ];
    const times = [
      'Today, at 9:00 AM',
      'Today, at 2:00 PM',
      'Tomorrow, at 8:00 AM',
      'Today, at 11:00 AM',
      'Tomorrow, at 10:00 AM',
      'Today, at 3:00 PM',
      'Tomorrow, at 7:00 AM',
      'Today, at 1:00 PM',
      'Tomorrow, at 9:00 AM',
      'Today, at 4:00 PM',
    ];

    const icons = [icon, icon1, icon2, icon3, icon4];

    return Array.from({ length: count }, (_, index) => ({
      id: String(index + 1),
      shipmentNumber: `#WAL-DMIF-${String(index + 1).padStart(3, '0')}`,
      carrierIcon: icons[Math.floor(Math.random() * icons.length)],
      serviceType:
        serviceTypes[Math.floor(Math.random() * serviceTypes.length)],
      status: statuses[Math.floor(Math.random() * statuses.length)],
      pickupTime: times[Math.floor(Math.random() * times.length)],
      pickupAddress: cities[Math.floor(Math.random() * cities.length)],
    }));
  };

  // Create dynamic data array with specified number of items
  const shipmentData: ShipmentItem[] = generateShipmentData(itemCount);

  const settings = {
    arrows: true,
    infinite: false,
    speed: 500,
    slidesToShow: 5.5,
    slidesToScroll: 3,
  };

  return (
    <Slider className="custom-slick-slider-wrapper" {...settings}>
      {shipmentData.map((item) => (
        <SliderItem key={item.id} item={item} />
      ))}
    </Slider>
  );
}
