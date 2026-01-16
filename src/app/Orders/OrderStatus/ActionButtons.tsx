import React from 'react';
import { useTranslation } from 'react-i18next';
import ButtonCmp from 'src/components/ButtonCmp';
import { ORDER_STATUS } from 'src/constants/common';

import { ORDER_DOCUMENT_TYPE } from '../order.const';

interface ActionButtonsProps {
  activeLegData: any;
  isCarrierAssigned: boolean;
  isOrderInReview: boolean;
  setAction: React.Dispatch<any>;
  documents: any;
  dispute: any;
  claim: any;
  isInvoiced: any;
  isProgressLoading: boolean;
  rateConfirmation: any;
  isCarrierIsOnboarded: boolean;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({
  activeLegData,
  isCarrierAssigned,
  setAction,
  documents,
  isInvoiced,
  isProgressLoading,
  rateConfirmation,
  isCarrierIsOnboarded,
}) => {
  const { t } = useTranslation();

  const handleSetAction = (mode: string, extraData?: any) => {
    setAction((old: any) => ({ ...old, mode, ...extraData }));
  };

  const isCustomerInvoiceUploaded =
    documents &&
    documents?.filter(
      (doc: any) => doc?.documentType === ORDER_DOCUMENT_TYPE.CUSTOMER_INVOICE
    )?.length > 0;

  const invoiceDoc = documents?.find(
    (doc: any) => doc?.documentType === ORDER_DOCUMENT_TYPE.CUSTOMER_INVOICE
  );

  const customerInvoiceUrl = invoiceDoc
    ? invoiceDoc.fileUrl + invoiceDoc.file
    : null;

  const customDocuments = documents?.filter(
    (doc: any) => doc?.documentType === ORDER_DOCUMENT_TYPE.CUSTOMS_DOCUMENT
  );

  const buttons = [
    ...(activeLegData?.orderStatus === ORDER_STATUS.BOOKED &&
    !isCarrierIsOnboarded
      ? [
          {
            label: t('Orders.Onboard_Carrier'),
            className: 'btn-outline-primary',
            onClick: () => handleSetAction('onboard-carrier'),
            disabled: true,
            icon: undefined,
          },
        ].filter(Boolean)
      : []),

    ...(activeLegData?.orderStatus === ORDER_STATUS.BOOKED
      ? [
          !isCarrierAssigned && {
            label: t('Orders.Assign_Carrier'),
            className: 'btn-outline-primary',
            onClick: () => handleSetAction('assign-carrier'),
            disabled: !isCarrierIsOnboarded,
            icon: undefined,
          },
        ].filter(Boolean)
      : []),

    ...(activeLegData?.orderStatus === ORDER_STATUS.DISPATCHED
      ? [
          activeLegData?.isRateConfirmationSent && {
            label: t('Orders.Send_Pickup_Reminder'),
            className: 'btn-outline-primary',
            onClick: () => handleSetAction('send-pick-up-reminder'),
            disabled: false,
            icon: undefined,
          },
        ].filter(Boolean)
      : []),

    ...(activeLegData?.orderStatus === ORDER_STATUS.IN_TRANSIT
      ? [
          // Check if origin and destination countries are different
          activeLegData?.consignee?.consigneeAddress?.countryCode !==
            activeLegData?.shipper?.shipperAddress?.countryCode && {
            label: (
              <span>
                {t('Orders.Upload_Customs_Documents')}
                {!(customDocuments?.length > 0) && (
                  <span className="text-red-500">*</span>
                )}
              </span>
            ),
            className: 'btn-outline-primary',
            onClick: () => handleSetAction('upload-customs-documents'),
            disabled: false,
            icon: undefined,
          },
          {
            label: 'Update Location',
            className: 'btn-outline-primary',
            onClick: () => handleSetAction('update-location'),
            disabled: false,
            icon: undefined,
          },
        ].filter(Boolean)
      : []),

    ...(activeLegData?.orderStatus === ORDER_STATUS.DELIVERED
      ? [
          !activeLegData?.isPodRequestSent && {
            label: t('Orders.Send_POD_Collection'),
            className: 'btn-outline-primary',
            onClick: () => handleSetAction('send-pod-collection'),
            disabled: false,
            icon: undefined,
          },

          activeLegData?.isPodRequestSent &&
            !(
              documents &&
              documents?.filter((doc: any) => doc?.documentType === 'POD')
                ?.length > 0
            ) && {
              label: t('Orders.Send_Carrier_Reminder'),
              className: 'btn-outline-primary',
              onClick: () => handleSetAction('send-carrier-pod-reminder'),
              disabled: false,
              icon: undefined,
            },

          documents &&
            documents?.filter((doc: any) => doc?.documentType === 'POD')
              ?.length > 0 &&
            !activeLegData?.isPodRejected &&
            rateConfirmation?.status === 'pending' && {
              label: t('Orders.Review_Documents'),
              className: 'btn-outline-primary',
              onClick: () => handleSetAction('review-documents'),
              disabled: false,
              icon: undefined,
            },

          documents &&
            documents?.filter((doc: any) => doc?.documentType === 'POD')
              ?.length > 0 &&
            activeLegData?.isPodRejected && {
              label: t('Orders.Send_Reminder'),
              className: 'btn-outline-primary',
              onClick: () => handleSetAction('send-document-reupload-reminder'),
              disabled: false,
              icon: undefined,
            },
        ].filter(Boolean)
      : []),

    ...(activeLegData?.orderStatus === ORDER_STATUS.INVOICE_CREATED ||
    activeLegData?.orderStatus === ORDER_STATUS.INVOICE_SENT
      ? [
          !isCustomerInvoiceUploaded && {
            label: t('Orders.Upload_Customer_Invoice'),
            className: 'btn-outline-primary',
            onClick: () => handleSetAction('upload-customer-invoice'),
            disabled: false,
            icon: undefined,
          },

          isCustomerInvoiceUploaded &&
            isInvoiced && {
              label: t('Orders.View_Customer_Invoice'),
              className: 'btn-outline-primary',
              onClick: () => window.open(`${customerInvoiceUrl}`, '_blank'),
              disabled: false,
              icon: undefined,
            },

          isCustomerInvoiceUploaded &&
            !activeLegData?.isCustomerInvoicetSent &&
            isInvoiced && {
              label: t('Orders.Invoice_Customer'),
              className: 'btn-outline-primary',
              onClick: () => handleSetAction('invoice-customer'),
              disabled: false,
              icon: undefined,
            },
        ].filter(Boolean)
      : []),
  ].filter(Boolean);

  return (
    <>
      <div className="p-4 flex justify-end gap-x-2 border-t border-utilityGray200 empty:hidden">
        {isProgressLoading ? (
          <div className="flex gap-x-2">
            {Array(3)
              .fill(null)
              .map((_, index) => (
                <ButtonCmp
                  key={index}
                  className="btn-outline-primary custom-loading"
                >
                  Lorem ipsum dolor
                </ButtonCmp>
              ))}
          </div>
        ) : (
          <>
            {buttons.length > 0 &&
              buttons.map((button, index) => (
                <ButtonCmp
                  key={index}
                  className={button.className}
                  onClick={button.onClick}
                  icon={button.icon}
                  disabled={button.disabled}
                >
                  {button.label}
                </ButtonCmp>
              ))}
          </>
        )}
      </div>
    </>
  );
};

export default ActionButtons;
