import { Download01 } from '@untitled-ui/icons-react/build/cjs';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import BadgeCmp from 'src/components/BadgeCmp';
import TooltipCmp from 'src/components/TooltipCmp';
import TruncateTextCmp from 'src/components/TruncateText';
import { getFormattedDateWithTime } from 'src/utils/CommonFunctions';

import PdfIcon from '../../../assets/img/icons/filled-icons/PDFImgIcon.png';
import PngIcon from '../../../assets/img/icons/filled-icons/PNGImgIcon.svg';

interface InvoiceRowProps {
  data: any;
  index?: number;
  onRowClick?: (data: any) => void;
}

const InvoiceRow: React.FC<InvoiceRowProps> = ({ data, onRowClick }) => {
  const { t } = useTranslation();
  const fileNameRef = useRef<HTMLHeadingElement>(null);
  const orderIdRef = useRef<HTMLParagraphElement>(null);

  const getFileIcon = (fileName: string) => {
    const extension = fileName?.split('.')?.pop()?.toLowerCase();

    if (extension === 'pdf') {
      return (
        <div className="flex items-center justify-center">
          <img src={PdfIcon} alt="pdf" className="h-[24px] object-contain" />
        </div>
      );
    } else if (['png', 'jpg', 'jpeg'].includes(extension || '')) {
      return (
        <div className="flex items-center justify-center">
          <img
            src={PngIcon}
            alt="png-icon"
            className="h-[24px] object-contain"
          />
        </div>
      );
    }

    return (
      <div className="flex items-center justify-center">
        <img src={PngIcon} alt="png-icon" className="h-[24px] object-contain" />
      </div>
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'paid':
        return (
          <BadgeCmp style="modern" type="success">
            {t('Common.Paid')}
          </BadgeCmp>
        );
      case 'pending':
        return (
          <BadgeCmp style="modern" type="warning">
            {t('Common.Pending')}
          </BadgeCmp>
        );
      case 'overdue':
        return (
          <BadgeCmp style="modern" type="error">
            {t('Common.Overdue')}
          </BadgeCmp>
        );
      default:
        return (
          <BadgeCmp style="modern" type="gray">
            {status}
          </BadgeCmp>
        );
    }
  };

  const formatDaysPending = (days: number) => {
    if (days > 0) {
      return `+${days}`;
    } else if (days < 0) {
      return days?.toString();
    }

    return days?.toString();
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent row click when downloading
    // Add download logic here
    console.log('Downloading:', data?.fileName);
  };

  const handleRowClick = () => {
    if (onRowClick) {
      onRowClick(data);
    }
  };

  return (
    <>
      {/* File Name */}
      <td
        className="px-5 w-[210px] min-w-[210px] max-w-[210px] cursor-pointer"
        onClick={handleRowClick}
      >
        <div className="flex items-center">
          <div className="mr-3">{getFileIcon(data?.fileName)}</div>
          <div className="truncate">
            <TruncateTextCmp
              refName={fileNameRef}
              tooltipType="action"
              message={data?.fileName}
            >
              <h6
                className="text-grayLight900 font-medium block max-w-[140px] leading-[18px] truncate"
                ref={fileNameRef}
              >
                {data?.fileName}
              </h6>
            </TruncateTextCmp>
          </div>
        </div>
      </td>

      {/* Status */}
      <td
        className="px-5 w-[170px] min-w-[170px] max-w-[170px] cursor-pointer"
        onClick={handleRowClick}
      >
        <div className="flex">{getStatusBadge(data?.status)}</div>
      </td>

      {/* Order ID */}
      <td
        className="px-5 w-[182px] min-w-[182px] max-w-[182px] cursor-pointer"
        onClick={handleRowClick}
      >
        <TruncateTextCmp
          refName={orderIdRef}
          tooltipType="action"
          message={data?.orderId}
        >
          <p
            className="text-grayLight600 font-normal leading-[18px] truncate"
            ref={orderIdRef}
          >
            {data?.orderId}
          </p>
        </TruncateTextCmp>
      </td>

      {/* Date Invoiced */}
      <td
        className="px-5 w-[185px] min-w-[185px] max-w-[185px] cursor-pointer"
        onClick={handleRowClick}
      >
        <span className="text-grayLight600 font-normal leading-[18px]">
          {getFormattedDateWithTime(data?.dateInvoiced)}
        </span>
      </td>

      {/* Last Updated */}
      <td
        className="px-5 w-[185px] min-w-[185px] max-w-[185px] cursor-pointer"
        onClick={handleRowClick}
      >
        <span className="text-grayLight600 font-normal leading-[18px]">
          {getFormattedDateWithTime(data?.lastUpdated)}
        </span>
      </td>

      {/* Total Price */}
      <td
        className="px-5 w-[170px] min-w-[170px] max-w-[170px] cursor-pointer"
        onClick={handleRowClick}
      >
        <span className="text-grayLight600 font-normal leading-[18px]">
          {data?.totalPrice}
        </span>
      </td>

      {/* Payment Terms */}
      <td
        className="px-5 w-[170px] min-w-[170px] max-w-[170px] cursor-pointer"
        onClick={handleRowClick}
      >
        <span className="text-grayLight600 font-normal leading-[18px]">
          {data?.paymentTerms}
        </span>
      </td>

      {/* Days Pending */}
      <td
        className="px-5 w-[150px] min-w-[150px] max-w-[150px] cursor-pointer"
        onClick={handleRowClick}
      >
        <span
          className={`font-normal leading-[18px] ${
            data?.daysPending > 0
              ? 'text-red-600'
              : data?.daysPending < 0
              ? 'text-green-600'
              : 'text-grayLight600'
          }`}
        >
          {formatDaysPending(data?.daysPending)}
        </span>
      </td>

      {/* Actions */}
      <td className="px-5 w-[50px] min-w-[50px] max-w-[50px]">
        <div className="items-center flex gap-3 justify-end">
          <TooltipCmp message={t('Common.Download')}>
            <Download01
              className="w-4 h-4 relative text-grayLight600 cursor-pointer"
              onClick={handleDownload}
            />
          </TooltipCmp>
        </div>
      </td>
    </>
  );
};

export default InvoiceRow;
