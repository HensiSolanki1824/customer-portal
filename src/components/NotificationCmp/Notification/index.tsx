import React, { useEffect, useRef, useState } from 'react';
import NotificationCmp from 'src/components/NotificationCmp';

export const initParams = {
  currentTab: 'viewall',
  page: 1,
  limit: 5,
  type: ['claim', 'dispute'],
};

const staticNotifications = [
  {
    id: 1,
    message:
      '<strong>John Doe</strong> created a new order <strong>#ORD-1234</strong>',
    notifier_first_name: 'John',
    notifier_last_name: 'Doe',
    image: null,
    imageUrl: '',
    isNew: true,
    createdAt: new Date().toISOString(),
    subType: 'order_created',
    additionalData: null,
    isFileAttachment: false,
  },
  {
    id: 2,
    message:
      '<strong>Jane Smith</strong> submitted a claim for shipment <strong>#SHP-5678</strong>',
    notifier_first_name: 'Jane',
    notifier_last_name: 'Smith',
    image: null,
    imageUrl: '',
    isNew: true,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    subType: 'claim_created',
    additionalData: 'Claim amount: $250.00 for damaged goods',
    isFileAttachment: false,
  },
  {
    id: 3,
    message:
      '<strong>Mike Johnson</strong> uploaded a proof of delivery document',
    notifier_first_name: 'Mike',
    notifier_last_name: 'Johnson',
    image: null,
    imageUrl: '',
    isNew: false,
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    subType: 'document_uploaded',
    additionalData: 'POD_Document_12345.pdf',
    isFileAttachment: true,
  },
  {
    id: 4,
    message:
      '<strong>Sarah Williams</strong> updated the delivery status for order <strong>#ORD-9012</strong>',
    notifier_first_name: 'Sarah',
    notifier_last_name: 'Williams',
    image: null,
    imageUrl: '',
    isNew: false,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    subType: 'status_updated',
    additionalData: null,
    isFileAttachment: false,
  },
  {
    id: 5,
    message:
      '<strong>Robert Brown</strong> raised a dispute regarding invoice <strong>#INV-3456</strong>',
    notifier_first_name: 'Robert',
    notifier_last_name: 'Brown',
    image: null,
    imageUrl: '',
    isNew: false,
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    subType: 'dispute_created',
    additionalData: 'Dispute reason: Incorrect billing amount',
    isFileAttachment: false,
  },
];

interface IProps {
  handleClose: any;
}

const Notification = ({ handleClose }: IProps) => {
  const [notFoundTitle] = useState<string>('No notification found');
  const [notFoundDesc] = useState<string>('There are no notification found');
  const [notifications] = useState(staticNotifications);
  const notificationTimeoutRef = useRef<any>(null);

  useEffect(() => {}, []);

  const handleNotificationStatus = (
    isSingle: boolean,
    notificationId: number | null = null
  ) => {
    let param: any = { type: ['claim', 'dispute'], userId: 1 };

    if (isSingle) {
      param = { ...param, notificationId: notificationId };
    }

    console.log(param);
  };

  const handleNotificationClick = (notification: any) => {
    handleNotificationStatus(true, notification.id);
  };

  const handleOnTabButtonClick = (e: any) => {
    e.stopPropagation();
    let type = ['claim', 'dispute'];

    if (e?.currentTarget?.dataset?.value === 'viewall') {
      type = ['claim', 'dispute'];
    }

    console.log(type);
  };

  useEffect(() => {
    if (notificationTimeoutRef.current) {
      clearTimeout(notificationTimeoutRef.current);
    }

    notificationTimeoutRef.current = setTimeout(() => {
      const notificationIds = [1, 2, 3];

      if (notificationIds.length > 0) {
        console.log(notificationIds);
      }
    }, 2000);

    return () => {
      clearTimeout(notificationTimeoutRef.current);
    };
  }, []);

  return (
    <>
      <NotificationCmp
        params={initParams}
        handleOnTabButtonClick={handleOnTabButtonClick}
        handleNotificationClick={handleNotificationClick}
        handleNotificationStatus={handleNotificationStatus}
        isLoading={false}
        notifications={notifications}
        totals={5}
        setParams={() => {}}
        notFoundTitle={notFoundTitle}
        notFoundDesc={notFoundDesc}
        handleClose={handleClose}
      />
    </>
  );
};

export default Notification;
