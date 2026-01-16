import {
  Copy06,
  LinkExternal02,
  Container,
} from '@untitled-ui/icons-react/build/cjs';
import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { processOrderData, getNextAction } from 'src/app/Orders/order.helpers';
import ButtonCmp from 'src/components/ButtonCmp';
import TooltipCmp from 'src/components/TooltipCmp';
import { logError } from 'src/services/LoggingService';
import { getActiveOrder } from 'src/services/OrderService';

import ActionButtons from './ActionButtons';
import ProgressList from './ProgressList';
import SpecialInstructionsModal from './SpecialInstructionsModal';

// eslint-disable-next-line max-lines-per-function
const OrderStatus = ({ isLoading, order, currentLocation }: any) => {
  const { t } = useTranslation();

  const [activeLegData, setActiveLegData] = useState<any>([]);
  const [activeLegCarrier, setActiveLegCarrier] = useState<any[]>([]);

  const [progressData, setProgressData] = useState<any>([]);
  const [isCarrierAssigned, setIsCarrierAssigned] = useState<boolean>(false);
  const [isCarrierIsOnboarded, setIsCarrierIsOnboarded] =
    useState<boolean>(false);
  const [isOrderInReview, setIsOrderInReview] = useState<boolean>(false);
  const [isInvoiced, setIsInvoiced] = useState(false);
  const [isOrderCompleted, setIsOrderCompleted] = useState(false);
  const [claim, setClaim] = useState(null);
  const [dispute, setDispute] = useState(null);
  const [isProgressLoading, setIsProgressLoading] = useState(false);

  const [documents, setDocuments] = useState<any>([]);

  const getActiveOrderData = useCallback((masterOrderId: any) => {
    if (masterOrderId) {
      setIsProgressLoading(true);

      getActiveOrder({ masterOrderId })
        .then((response) => {
          if (response?.data) {
            const processedOrderData = processOrderData(
              response?.data?.activeOrder
            );
            setActiveLegData(processedOrderData);
            setDocuments(processedOrderData?.documents);
            setProgressData(response?.data?.statusObject);
          }
        })
        .catch(async (error: any) => {
          await logError(error, {
            errorMessage: error?.message || 'Error while getting active order',
            errorLocation: 'OrderView: OrderStatus: getActiveOrderData',
            storeInDatabase: true,
            logToConsole: true,
          });
        })
        .finally(() => {
          setIsProgressLoading(false);
        });
    }
  }, []);

  useEffect(() => {
    if (order?.id) {
      getActiveOrderData(order?.id);
    }
  }, [order]);

  useEffect(() => {
    const checkCarrierAssigned =
      activeLegData?.carrierPrice?.length > 0 &&
      (activeLegData?.carrierPrice?.[0]?.carrierId ||
        activeLegData?.carrierPrice?.[0]?.carrierName);

    const {
      isOrderInReview: isOrderInReviewFlag,
      isInvoiced: isInvoicedFlag,
      isOrderCompleted: isOrderCompletedFlag,
    }: any = getNextAction(activeLegData?.orderStatus, {
      checkCarrierAssigned,
      currentLocation,
      documents,
      activeLegData,
      activeLegCarrier,
      appearance: { timezone: 'America/New_York' },
    });

    setIsCarrierAssigned(checkCarrierAssigned);
    setActiveLegCarrier(activeLegData?.carrierPrice);

    if (isOrderInReviewFlag !== undefined)
      setIsOrderInReview(isOrderInReviewFlag);
    if (isInvoicedFlag !== undefined) setIsInvoiced(isInvoicedFlag);
    if (isOrderCompletedFlag !== undefined)
      setIsOrderCompleted(isOrderCompletedFlag);
    if (activeLegData?.claim) setClaim(activeLegData?.claim);
    if (activeLegData?.dispute) setDispute(activeLegData?.dispute);
  }, [activeLegData, currentLocation, activeLegCarrier, documents]);

  useEffect(() => {
    if (
      activeLegCarrier &&
      activeLegCarrier?.length > 0 &&
      (activeLegCarrier?.[0]?.carrierId || activeLegCarrier?.[0]?.carrierName)
    ) {
      setIsCarrierAssigned(true);
    } else {
      setIsCarrierAssigned(false);
    }

    if (activeLegCarrier?.[0]?.carrierName) {
      setIsCarrierIsOnboarded(false);
    } else {
      setIsCarrierIsOnboarded(true);
    }
  }, [activeLegCarrier]);

  const [isShowSpecialInstructionsModal, setIsShowSpecialInstructionsModal] =
    useState(false);

  return (
    <>
      <div className="rounded-xl border border-utilityGray200 shadow-xs overflow-hidden flex-none">
        <div className="px-4 py-3 border-b border-utilityGray200 bg-gray50 flex items-center justify-between">
          <div className="flex items-center gap-x-2.5">
            <div
              className={`w-10 h-10 rounded-md border border-black/[0.08] flex-none flex items-center justify-center bg-utilityGray100 text-gray500 ${
                isLoading || isProgressLoading ? 'custom-loading' : ''
              }`}
            >
              <Container className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span
                className={`text-grayLight900 text-sm font-medium mb-0.5 ${
                  isLoading || isProgressLoading ? 'custom-loading' : ''
                }`}
              >
                Western Alliance Logistics
              </span>
              <span className="text-gray500 text-[10px] font-normal gap-1.5 flex items-center">
                #{activeLegData?.legId}{' '}
                <Copy06 className="w-3.5 h-3.5 text-primary cursor-pointer" />{' '}
                <TooltipCmp message="Open">
                  <a
                    href={`https://www.google.com`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <LinkExternal02 className="w-3.5 h-3.5 text-primary" />
                  </a>
                </TooltipCmp>
              </span>
            </div>
          </div>
        </div>

        <div className="p-4 border-b border-utilityGray200 flex items-center justify-between gap-x-2 bg-white">
          <div className="space-y-0.5">
            {isLoading || isProgressLoading ? (
              <>
                <h6 className="text-grayLight900 text-[15px] leading-[18px] font-semibold custom-loading w-fit">
                  Lorem ipsum dolor sit ametetd
                </h6>
                <p className="text-grayLight600 text-xs leading-[18px] font-normal custom-loading w-fit">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Lorem
                </p>
              </>
            ) : (
              <>
                <h6
                  className={`text-grayLight900 text-[15px] leading-[20px] font-semibold`}
                >
                  Order Booked Successfully
                </h6>
                <p
                  className={`text-grayLight600 text-xs leading-[18px] font-normal `}
                >
                  Your shipment is confirmed and preparing for dispatch.
                </p>
              </>
            )}
          </div>
        </div>
        <div className="px-4 py-5 bg-white">
          <ProgressList
            isProgressLoading={isProgressLoading || isLoading}
            progressData={progressData}
          />
        </div>
        <div className="p-4 flex gap-x-2 justify-end border-t border-utilityGray200 bg-white">
          <div className="flex justify-end items-center gap-x-2">
            <div className="flex gap-x-2">
              <TooltipCmp
                message={
                  isProgressLoading || isLoading
                    ? ''
                    : 'Upload Customs Document'
                }
              >
                <ButtonCmp
                  className={`btn-outline-primary ${
                    isProgressLoading || isLoading ? 'custom-loading' : ''
                  }`}
                  onClick={() => {
                    console.log('Upload Customs Document');
                  }}
                  disabled={isProgressLoading || isLoading}
                >
                  <div>
                    {`${t('Orders.Upload_Customs_Document')}`}
                    <span className={`text-red-600 ms-[2px] leading-4 text-xs`}>
                      *
                    </span>
                  </div>
                </ButtonCmp>
              </TooltipCmp>
            </div>
          </div>
          <ButtonCmp className="btn-outline-primary">
            Request Update Location
          </ButtonCmp>
          <ButtonCmp
            className="btn-outline-primary"
            onClick={() => setIsShowSpecialInstructionsModal(true)}
          >
            Add Special Instructions
          </ButtonCmp>
        </div>
        {isOrderCompleted && (
          <ActionButtons
            activeLegData={activeLegData}
            isCarrierAssigned={isCarrierAssigned}
            setAction={() => {}}
            // handleEditAppointMent={handleEditAppointMent}
            documents={documents}
            isOrderInReview={isOrderInReview}
            dispute={dispute}
            claim={claim}
            isInvoiced={isInvoiced}
            isProgressLoading={isProgressLoading || isLoading}
            rateConfirmation={null}
            isCarrierIsOnboarded={isCarrierIsOnboarded}
          />
        )}
      </div>
      {isShowSpecialInstructionsModal && (
        <SpecialInstructionsModal
          handleClose={() => setIsShowSpecialInstructionsModal(false)}
        />
      )}
    </>
  );
};

export default OrderStatus;
