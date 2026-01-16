import React, { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import TabButton from 'src/components/TabButton';

import { ORDER_DETAILS_TABS } from '../order.const';

import AddressDetailsTab from './OrderTabs/AddressDetailsTab';
import DocumentDetailsTab from './OrderTabs/DocumentDetailsTab';
import LatestUpdatesTab from './OrderTabs/LatestUpdatesTab';
import OrderDetailsTab from './OrderTabs/OrderDetailsTab';
import TrackingMap from './OrderTabs/TrackingMap';

interface IProps {
  isMasterOrder: boolean;
  isOrderHasLeg: boolean;
  isLoading: boolean;
  orderLegs: any[];
  order: any;
  currentLegData?: any;
  setIsMasterOrder: (isMasterOrder: boolean) => void;
  setActiveLeg: (activeLeg: string) => void;
  setCurrentLegData: (currentLegData: any) => void;
  setSalesPrice: (salesPrice: number) => void;
  setCarrierPrice: (carrierPrice: number) => void;
  tabValues: any;
  activeLeg: string;
}

const OrderInformationTab = ({
  isMasterOrder,
  isOrderHasLeg,
  isLoading,
  orderLegs,
  order,
  currentLegData,
}: IProps) => {
  const [activeOrderDetailTab, setActiveOrderDetailTab] = useState(
    ORDER_DETAILS_TABS.tracking
  );

  const { t } = useTranslation();

  useEffect(() => {
    if (isOrderHasLeg) {
      setActiveOrderDetailTab(ORDER_DETAILS_TABS.address_overview);
    } else {
      setActiveOrderDetailTab(
        activeOrderDetailTab === ORDER_DETAILS_TABS.address_overview
          ? ORDER_DETAILS_TABS.shipper_details
          : activeOrderDetailTab
      );
    }
  }, [orderLegs]);

  const TabArray = useMemo(
    () => [
      {
        value: ORDER_DETAILS_TABS.tracking,
        name: t('Orders.Tracking'),
      },
      {
        value: ORDER_DETAILS_TABS.address_details,
        name: t('Orders.Address_Details'),
      },
      {
        value: ORDER_DETAILS_TABS.order_details,
        name: t('Orders.Order_Details'),
      },
      {
        value: ORDER_DETAILS_TABS.documents,
        name: t('Orders.Documents'),
      },
      {
        value: ORDER_DETAILS_TABS.latest_updates,
        name: t('Orders.Activity'),
      },
    ],
    [isMasterOrder, isOrderHasLeg]
  );
  const { services } = useSelector((state: any) => state.basic);

  const handleOrderDetailTabSwitch = async (e: any) => {
    const targetTab = e.target.dataset.value;

    // If not in edit mode, switch directly
    setActiveOrderDetailTab(targetTab);
  };

  return (
    <div>
      <div className="overflow-hidden w-full">
        <div className="pb-5 pt-1 flex items-center gap-x-2 justify-between w-full">
          <TabButton
            tabArray={TabArray}
            isActive={activeOrderDetailTab}
            parentClassName="tab-border-bottom-parent w-full !border-borderPrimary"
            activeClassName="tab-border-bottom-active"
            className="tab-border-bottom  flex-1"
            tabBadgeClassName="tab-border-bottom-badge"
            handleOnClick={handleOrderDetailTabSwitch}
            tabParentClassName={`${isLoading && 'custom-loading'} w-full`}
          />
        </div>
        <div className="[&>*]:p-4">
          {activeOrderDetailTab === ORDER_DETAILS_TABS.tracking && (
            <TrackingMap order={order} isLoading={isLoading} />
          )}

          {activeOrderDetailTab === ORDER_DETAILS_TABS.address_details && (
            <AddressDetailsTab />
          )}

          {activeOrderDetailTab === ORDER_DETAILS_TABS.order_details && (
            <OrderDetailsTab
              order={order}
              weightMeasurement={''}
              orderLegs={orderLegs}
              currentLegData={currentLegData}
              isLoading={isLoading}
              serviceList={services}
            />
          )}

          {activeOrderDetailTab === ORDER_DETAILS_TABS.documents && (
            <DocumentDetailsTab
              title={t('Orders.Documents')}
              isPrimary={true}
              fileSize={''}
              onClick={() => {}}
              deleteDocument={() => {}}
              isLoading={isLoading}
              isMasterOrder={isMasterOrder}
              currentLegData={currentLegData}
            />
          )}

          {activeOrderDetailTab === ORDER_DETAILS_TABS.latest_updates && (
            <LatestUpdatesTab />
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderInformationTab;
