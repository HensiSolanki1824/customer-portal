import {
  Container,
  File05,
  FilePlus02,
  Package,
  PackagePlus,
  PackageSearch,
} from '@untitled-ui/icons-react/build/cjs';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import CommonModal from 'src/components/CommonModal';
import ProgressSteps from 'src/components/ProgressSteps';

const OrderStatusTitle = () => {
  const { t } = useTranslation();

  return (
    <div className="text-center mx-5">
      <div className="pt-8 pb-3.5 overflow-hidden">
        <div className="w-[48px] h-[48px]  rounded-[10px] border border-utilityGray200 flex items-center justify-center relative mx-auto">
          <Package className="w-6 h-6" />

          <div className="border border-utilityGray100 w-full h-full rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-[1] p-[47px]"></div>
          <div className="border border-utilityGray100 w-full h-full rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-[1] opacity-80 p-[71px]"></div>
          <div className="border border-utilityGray100 w-full h-full rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-[1] opacity-60 p-[95px]"></div>
          <div className="border border-utilityGray100 w-full h-full rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-[1] opacity-40 p-[119px]"></div>
          <div className="border border-utilityGray100 w-full h-full rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-[1] opacity-20 p-[143px]"></div>
        </div>
      </div>
      <h6 className="text-grayLight900 text-lg font-semibold mb-0.5">
        {t('Orders.We_re_building_your_order')}
      </h6>
      <p className="text-gray500 text-sm font-normal">
        {t('Orders.Your_order_is_being_processed')}
      </p>
    </div>
  );
};

interface IProps {
  handleClose: () => void;
  uniqueToken: string;
  carrierName: string;
  isUnassigned: boolean;
  isPrivateCarrier: boolean;
  isManualCarrier?: boolean;
}

const ORDER_PROGRESS_STEPS = (
  t: any,
  carrierName: string,
  isUnassigned: boolean,
  isPrivateCarrier: boolean,
  isManualCarrier: boolean
) => [
  ...(isUnassigned || isPrivateCarrier || isManualCarrier
    ? []
    : [
        {
          id: 'booking_order',
          title: `${t('Orders.Booking_Order_With')} ${carrierName}`,
          isCompleted: false,
          isActive: true,
          icon: <Container className="w-3 h-3" />,
        },
      ]),
  {
    id: 'downloading_docs',
    title:
      isUnassigned || isManualCarrier || isPrivateCarrier
        ? t('Orders.Generating_Order_Documents')
        : t('Orders.Downloading_Carrier_Documents'),
    isCompleted: false,
    isActive:
      isUnassigned || isManualCarrier || isPrivateCarrier ? true : false,
    icon: <File05 className="w-3 h-3" />,
  },
  {
    id: 'creating_order',
    title: t('Orders.Creating_Rose_Rocket_Order'),
    isCompleted: false,
    isActive: false,
    icon: <PackageSearch className="w-3 h-3" />,
  },
  {
    id: 'uploading_docs',
    title: t('Orders.Attaching_Documents_To_Order'),
    isCompleted: false,
    isActive: false,
    icon: <FilePlus02 className="w-3 h-3" />,
  },
  {
    id: 'finalizing',
    title: t('Orders.Reviewing_And_Finalizing_Order_Details'),
    isCompleted: false,
    isActive: false,
    icon: <PackagePlus className="w-3 h-3" />,
  },
];

const OrderProgressModal = ({
  handleClose,
  uniqueToken,
  carrierName,
  isUnassigned,
  isPrivateCarrier,
  isManualCarrier = false,
}: IProps) => {
  const { t } = useTranslation();

  const orderSteps = ORDER_PROGRESS_STEPS(
    t,
    carrierName,
    isUnassigned,
    isPrivateCarrier,
    isManualCarrier
  );

  return (
    <CommonModal
      title={OrderStatusTitle}
      handleClose={handleClose}
      size={'max-w-[600px]'}
      modalHeaderTextClass="justify-center flex-1"
      modalHeaderClass="!p-0 !border-b-0"
      closeBtnClass="absolute top-5 right-3.5"
      modalClassName="flex flex-col"
    >
      <ProgressSteps steps={orderSteps} />
    </CommonModal>
  );
};

export default OrderProgressModal;
