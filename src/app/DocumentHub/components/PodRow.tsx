import { Download01 } from '@untitled-ui/icons-react/build/cjs';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import TooltipCmp from 'src/components/TooltipCmp';
import TruncateTextCmp from 'src/components/TruncateText';
import { getFormattedDateWithTime } from 'src/utils/CommonFunctions';

import PdfIcon from '../../../assets/img/icons/filled-icons/PDFImgIcon.png';
import PngIcon from '../../../assets/img/icons/filled-icons/PNGImgIcon.svg';

interface PodRowProps {
  data: any;
  index?: number;
}

const PodRow: React.FC<PodRowProps> = ({ data }) => {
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
        <img src={PdfIcon} alt="pdf" className="h-[24px] object-contain" />
      </div>
    );
  };

  return (
    <>
      {/* File Name */}
      <td className="px-5 w-[240px] min-w-[240px] max-w-[240px]">
        <div className="flex items-center">
          <div className="mr-3">{getFileIcon(data?.fileName)}</div>
          <div className="truncate">
            <TruncateTextCmp
              refName={fileNameRef}
              tooltipType="action"
              message={data?.fileName}
            >
              <h6
                className="text-grayLight900 font-medium block text-[12px] leading-[18px] truncate"
                ref={fileNameRef}
              >
                {data?.fileName}
              </h6>
            </TruncateTextCmp>
          </div>
        </div>
      </td>

      {/* Order ID */}
      <td className="px-5 w-[200px] min-w-[200px] max-w-[200px]">
        <TruncateTextCmp
          refName={orderIdRef}
          tooltipType="action"
          message={data?.orderId}
        >
          <p
            className="text-grayLight600 font-normal leading-tight truncate"
            ref={orderIdRef}
          >
            {data?.orderId}
          </p>
        </TruncateTextCmp>
      </td>

      {/* Date uploaded */}
      <td className="px-5 w-[200px] min-w-[200px] max-w-[200px]">
        <span className="text-grayLight600 font-normal leading-tight">
          {getFormattedDateWithTime(data?.dateUploaded)}
        </span>
      </td>

      {/* Actions */}
      <td className="px-5 w-[50px] min-w-[50px] max-w-[50px]">
        <div className="items-center flex gap-3 justify-end">
          <TooltipCmp message={t('Common.Download')}>
            <Download01 className="w-4 h-4 relative cursor-pointer" />
          </TooltipCmp>
        </div>
      </td>
    </>
  );
};

export default PodRow;
