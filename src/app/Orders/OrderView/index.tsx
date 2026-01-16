import {
  ArrowLeft,
  Bell02,
  Copy05,
  Lightning01,
} from '@untitled-ui/icons-react/build/cjs';
import { debounce } from 'lodash';
import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import AvatarGroup from 'src/components/AvatarGroup';
import ButtonCmp from 'src/components/ButtonCmp';
import PageSectionLayout from 'src/components/PageSectionLayout';
import Header from 'src/components/PageSectionLayout/Header/Header';
import { PATH } from 'src/constants/path';
import { ROUTES } from 'src/constants/routes';
import { logError } from 'src/services/LoggingService';
import { getOrderById } from 'src/services/OrderService';
import WalToast from 'src/utils/WalToast';

import avtar1 from '../../../assets/img/Avatar1.png';
import avtar2 from '../../../assets/img/Avatar2.png';
import avtar4 from '../../../assets/img/Avatar7.png';
import ChatSidebarBlockCmp from '../Common/ChatSidebarBlockCmp';
import OrderInfoSection from '../Common/OrderInfoSection';
import { processOrderData } from '../order.helpers';
import OrderInformationTab from '../OrderInformationTab';
import OrderStatus from '../OrderStatus';

import CancelOrderModal from './modals/CancelOrderModal';
import EditOrderModal from './modals/EditOrderModal';

const OrderView = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const [isLoading, setIsLoading] = useState(false);
  const [order, setOrder] = useState<any>(null);
  const [orderLegs, setOrderLegs] = useState<any>([]);
  const [isMasterOrder, setIsMasterOrder] = useState(true);
  const [currentLocation, setCurrentLocation] = useState<any>(null);
  const [isOrderHasLeg, setIsOrderHasLeg] = useState(false);

  const [activeLeg, setActiveLeg] = useState<any>(null);
  const [currentLegData, setCurrentLegData] = useState<any>(null);
  // const [legData, setLegData] = useState<any>([]);
  const [tabValues, setTabValues] = useState<any>({});

  const getOrderData = () => {
    setIsLoading(true);

    getOrderById(id as string)
      .then((response) => {
        if (response?.data) {
          const masterOrder = response?.data;

          let orderLegsData: any = [];

          if (masterOrder?.orderLegs) {
            orderLegsData = Array.isArray(masterOrder?.orderLegs)
              ? masterOrder?.orderLegs
              : JSON.parse(masterOrder?.orderLegs);
          }

          setOrder({ ...masterOrder, orderLegs: orderLegsData });

          setCurrentLocation(masterOrder?.currentLocation);

          if (masterOrder?.orderLegs?.length > 1) {
            setIsOrderHasLeg(true);
          }

          let orderLegItems = [];

          orderLegItems = [
            ...(masterOrder?.orderLegs?.length > 1
              ? [
                  {
                    value: masterOrder?.orderId,
                    name: `${t('Orders.Master')} (#${masterOrder?.orderId})`,
                  },
                ]
              : []),
            ...orderLegsData.map((subOrder: any, index: number) => ({
              value: subOrder?.legId,
              name:
                !(masterOrder?.orderLegs?.length > 1) && index === 0
                  ? `${t('Orders.Master')} (#${subOrder?.legId})`
                  : `${t('Orders.Leg')}${index + 1} (#${subOrder?.legId})`,
            })),
          ];

          setOrderLegs(orderLegItems);

          const childOrderData = orderLegsData.reduce(
            (acc: any, subOrder: any, index: number) => {
              const resetOrderData = processOrderData(subOrder);

              if (orderLegsData?.length > 1) {
                setCurrentLegData({ ...masterOrder, orderLegs: orderLegsData });
              } else {
                if (index === 0) {
                  setCurrentLegData(resetOrderData);
                }
              }

              acc[subOrder.legId] = processOrderData(subOrder);

              return acc;
            },
            {}
          );

          const initialTabValues = {
            ...childOrderData,
          };

          // setLegData(Object.values(childOrderData));
          setTabValues(initialTabValues);

          setIsLoading(false);
        }
      })
      .catch(async (err: any) => {
        await logError(err, {
          errorMessage: err?.message || 'Error while getting order data',
          errorLocation: 'OrderView: getOrderData',
          storeInDatabase: true,
          logToConsole: true,
        });

        if (
          err?.response?.status === 404 ||
          err?.response?.data?.code === 'E_MISSING_OR_INVALID_PARAMS'
        ) {
          navigate(`${ROUTES.ORDERS}`);
        }

        setIsLoading(false);
      });
  };

  useEffect(() => {
    getOrderData();
  }, []);

  const copyDebounce = useCallback(
    debounce((copyQuote: string) => {
      navigator.clipboard.writeText(copyQuote);
      WalToast.copy(t('Common.Copied_to_clipboard'), '', 'copy-msg');
    }, 0),
    []
  );

  const [isShowEditOrderModal, setIsShowEditOrderModal] = useState(false);
  const [isShowCancelOrderModal, setIsShowCancelOrderModal] = useState(false);

  return (
    <PageSectionLayout
      headerClassName="stepper-container w-full"
      contentClassName="stepper-container overflow-hidden"
      header={
        <Header
          title={
            <div className="flex items-center md:gap-2 gap-1">
              <ButtonCmp
                className="btn_secondary_black"
                size="square-sm"
                onClick={() => {
                  navigate(PATH.ORDER_VIEW, { replace: true });
                }}
              >
                <ArrowLeft className="w-4 h-4" />
              </ButtonCmp>
              <span>#SQ-NK-200352</span>
            </div>
          }
          leftContent={
            <>
              <Copy05
                className={`w-5 h-5 text-primary cursor-pointer font-bold`}
                onClick={() => {
                  copyDebounce('#SQ-NK-200352');
                }}
              />

              <AvatarGroup
                avatars={[
                  { src: avtar1, alt: 'John Doe' },
                  { src: avtar2, alt: 'Nour' },
                  { src: avtar1, alt: 'Nadav Kohen' },
                  { src: avtar4, alt: 'Test User' },
                ]}
                maxVisible={4}
              />
            </>
          }
          mainContainerClassName="xls:!flex-nowrap !flex-wrap mdm:!flex-row md:!flex-col sm:!flex-row flex-col mdm:!items-center !items-start"
          rightSideContent={
            <div className="flex gap-x-3">
              <ButtonCmp
                className="btn-outline-primary"
                icon={<Lightning01 className="w-4 h-4" />}
              >
                Mark as Priority
              </ButtonCmp>
              <ButtonCmp
                className="btn-outline-primary"
                icon={<Bell02 className="w-4 h-4" />}
              >
                Enable Text Notifications
              </ButtonCmp>
              <ButtonCmp
                className="btn-outline-primary"
                onClick={() => {
                  setIsShowEditOrderModal(true);
                }}
              >
                Edit Order
              </ButtonCmp>
              <ButtonCmp
                className="btn-outline-primary"
                onClick={() => {
                  setIsShowCancelOrderModal(true);
                }}
              >
                Cancel Order
              </ButtonCmp>
            </div>
          }
        />
      }
    >
      <div className="flex h-full flex-col w-full min-h-0">
        <div className="sticky top-[0px] z-10 pb-4">
          <OrderInfoSection
            order={order}
            isLoading={isLoading}
            currentLegData={currentLegData}
          />
        </div>
        <div className="w-full flex flex-row h-full min-h-0 overflow-hidden">
          <div className="w-[calc(100%-416px)] flex-1 flex flex-col space-y-4 overflow-y-auto scrollbar-hide custom-scrollbar-v2 pr-4 mr-4 border-r border-utilityGray200 min-h-0">
            <OrderStatus
              isLoading={isLoading}
              setOrder={setOrder}
              order={order}
              carrierPrice={null}
              currentLegData={currentLegData}
              currentLocation={currentLocation}
            />
            <OrderInformationTab
              isMasterOrder={isMasterOrder}
              isOrderHasLeg={isOrderHasLeg}
              isLoading={isLoading}
              orderLegs={orderLegs}
              order={order}
              currentLegData={currentLegData}
              setIsMasterOrder={setIsMasterOrder}
              setActiveLeg={setActiveLeg}
              setCurrentLegData={setCurrentLegData}
              setSalesPrice={() => {}}
              setCarrierPrice={() => {}}
              tabValues={tabValues}
              activeLeg={activeLeg}
            />
          </div>
          <div className="w-[400px] space-y-4 flex flex-col overflow-y-auto scrollbar-hide custom-scrollbar-v2 min-h-0">
            <ChatSidebarBlockCmp />
          </div>
        </div>
      </div>
      {isShowEditOrderModal && (
        <EditOrderModal handleClose={() => setIsShowEditOrderModal(false)} />
      )}
      {isShowCancelOrderModal && (
        <CancelOrderModal
          handleClose={() => setIsShowCancelOrderModal(false)}
        />
      )}
    </PageSectionLayout>
  );
};

export default OrderView;
