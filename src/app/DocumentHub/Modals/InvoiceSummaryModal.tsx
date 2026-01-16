import { Download01 } from '@untitled-ui/icons-react/build/cjs';
import React from 'react';
import { useTranslation } from 'react-i18next';
import CommonModal from 'src/components/CommonModal';
import TooltipCmp from 'src/components/TooltipCmp';

import PdfIcon from '../../../assets/img/icons/filled-icons/PDFImgIcon.png';
import { formatFileSize } from '../documentHub.helper';

interface InvoiceSummaryModalProps {
  invoiceData: any;
  isOpen: boolean;
  handleClose: () => void;
}

const InvoiceSummaryModal: React.FC<InvoiceSummaryModalProps> = ({
  invoiceData,
  isOpen,
  handleClose,
}) => {
  const { t } = useTranslation();

  const handleDownload = () => {
    console.log('Downloading:', invoiceData?.fileName);
  };

  const pricingDetails = {
    originalRate: 1000.0,
    residentialDelivery: 100.0,
    handbombDelivery: 100.0,
    tailgatePickups: 100.0,
    taxes: 50.0,
  };

  const subTotal =
    pricingDetails.originalRate +
    pricingDetails.residentialDelivery +
    pricingDetails.handbombDelivery +
    pricingDetails.tailgatePickups;

  const total = subTotal + pricingDetails.taxes;

  if (!isOpen) return null;

  return (
    <CommonModal
      title={t('DocumentHub.Invoice_Summary')}
      handleClose={handleClose}
      size="max-w-[600px]"
    >
      <div className="px-6 py-5">
        {/* Download Invoice Section */}
        <div>
          <h6 className="text-[14px] font-medium text-gray-900 mb-1.5 leading-[18px]">
            {t('DocumentHub.Download_Invoice')}
            <span className="text-red-600 ml-[2px] leading-4 text-xs">*</span>
          </h6>
          <div className="flex items-center justify-between p-4 border-borderSecondary200 bg-white rounded-xl border">
            <div className="flex items-center space-x-3">
              <img
                src={PdfIcon}
                alt="pdf"
                className="h-[34px] object-contain"
              />
              <div>
                <p className="text-[12px] leading-[18px] font-medium text-primary700">
                  {t('DocumentHub.Invoice')} {invoiceData?.orderId}
                </p>
                <p className="text-[11px] leading-[18px] font-normal text-gray400">
                  {formatFileSize(invoiceData?.fileSize || 313)}
                </p>
              </div>
            </div>
            <TooltipCmp message={t('Common.Download')}>
              <Download01
                className="w-4 h-4 object-contain text-grayLight600 cursor-pointer"
                onClick={handleDownload}
              />
            </TooltipCmp>
          </div>
        </div>

        {/* Pricing Details Section */}
        <div className=" border-t pt-4 mt-4 border-borderSecondary200">
          <h6 className="text-xs font-medium leading-5 text-gray500 uppercase mb-3">
            {t('DocumentHub.Pricing_Details')}
          </h6>
          <div className="space-y-4">
            {/* Original Rate */}
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-textSecondary">
                {t('DocumentHub.Original_Rate')}
              </span>
              <span className="text-sm font-medium text-textSecondary">
                ${pricingDetails.originalRate.toFixed(2)}
              </span>
            </div>

            {/* Residential Delivery */}
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-textSecondary">
                {t('DocumentHub.Residential_Delivery')}
              </span>
              <span className="text-sm font-medium text-textSecondary">
                +${pricingDetails.residentialDelivery.toFixed(2)}
              </span>
            </div>

            {/* Handbomb Delivery */}
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-textSecondary">
                {t('DocumentHub.Handbomb_Delivery')}
              </span>
              <span className="text-sm font-medium text-textSecondary">
                +${pricingDetails.handbombDelivery.toFixed(2)}
              </span>
            </div>

            {/* Tailgate Pickups */}
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-textSecondary">
                {t('DocumentHub.Tailgate_Pickups')}
              </span>
              <span className="text-sm font-medium text-textSecondary">
                +${pricingDetails.tailgatePickups.toFixed(2)}
              </span>
            </div>

            {/* Divider */}
            <hr className="border-borderPrimary !border-dashed  my-4" />

            {/* Sub Total */}
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-textSecondary">
                {t('DocumentHub.Sub_Total')}
              </span>
              <span className="text-sm font-medium text-textSecondary">
                ${subTotal.toFixed(2)}
              </span>
            </div>

            {/* Taxes */}
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-textSecondary">
                {t('DocumentHub.Taxes')}
              </span>
              <span className="text-sm font-medium text-textSecondary">
                ${pricingDetails.taxes.toFixed(2)}
              </span>
            </div>

            {/* Divider */}
            <hr className="border-borderPrimary !border-dashed my-4" />

            {/* Total */}
            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold text-utilityBlack800">
                {t('Common.Total')}
              </span>
              <span className="text-sm font-semibold text-utilityBlack800">
                ${total.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </CommonModal>
  );
};

export default InvoiceSummaryModal;
