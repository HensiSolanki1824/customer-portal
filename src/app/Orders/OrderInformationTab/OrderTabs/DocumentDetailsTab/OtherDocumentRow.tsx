import {
  ChevronDown,
  Download01,
  Eye,
  Trash01,
} from '@untitled-ui/icons-react/build/cjs';
import React, { useRef } from 'react';
import pdfIcon from 'src/assets/img/pdf-icon.svg';
import ActionTooltip from 'src/components/ActionTooltip';
import ButtonCmp from 'src/components/ButtonCmp';
import TruncateTextCmp from 'src/components/TruncateText';
import {
  convertToGBMBKB,
  getDateWithSuffixFormat,
  getFormattedDate,
} from 'src/utils/CommonFunctions';

interface IOtherDocumentRowProps {
  data: any;
  onDownload: (doc: any) => void;
  onView: (doc: any) => void;
  onDelete: (doc: any) => void;
}

const OtherDocumentRow: React.FC<IOtherDocumentRowProps> = ({
  data,
  onDownload,
  onView,
  onDelete,
}) => {
  const documentNameRef = useRef<HTMLHeadingElement>(null);

  // Dropdown menu content for ActionTooltip
  const dropdownMenu = (
    <div className="py-1 min-w-[120px]">
      <button
        className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
        onClick={() => onView(data)}
      >
        <Eye className="w-4 h-4 mr-2" />
        View
      </button>
      <button
        className="flex items-center w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
        onClick={() => onDelete(data)}
      >
        <Trash01 className="w-4 h-4 mr-2" />
        Delete
      </button>
    </div>
  );

  return (
    <>
      <td className="px-5 py-4 min-w-64 w-64 max-w-64 cursor-pointer">
        <div className="flex items-center gap-3 cursor-pointer">
          <div className="w-8 h-8 flex-none">
            <img src={pdfIcon} className="w-full h-full object-contain" />
          </div>
          <div className="truncate">
            <h6 className="text-grayLight900 font-medium truncate">
              <TruncateTextCmp
                refName={documentNameRef}
                tooltipType="action"
                message={data.name}
              >
                <h6
                  className="text-grayLight900 font-medium leading-[1.5] truncate"
                  ref={documentNameRef}
                >
                  {data?.title || data.fileName || data.documentType}
                </h6>
              </TruncateTextCmp>
            </h6>
            <span className="font-normal text-grayLight600">
              {convertToGBMBKB(data.fileSize)}
            </span>
          </div>
        </div>
      </td>
      <td className="px-5 py-4 text-xs max-w-64 min-w-[25%] w-[25%] cursor-pointer">
        <span
          dangerouslySetInnerHTML={{
            __html:
              data.createdAt || data.updatedAt
                ? getDateWithSuffixFormat(
                    getFormattedDate(
                      data.createdAt || data.updatedAt,
                      `MMM Do - YYYY`,
                      true,
                      true
                    )
                  )
                : '',
          }}
        />
      </td>
      <td className="px-5 py-4 max-w-32 w-32 min-w-32">
        <div className="flex justify-end gap-2">
          <ButtonCmp
            className="btn-outline-primary !py-1.5 !px-3 !text-xs"
            icon={<Download01 className="w-3 h-3" />}
            onClick={() => onDownload(data)}
          >
            Download
          </ButtonCmp>

          <ActionTooltip
            message={dropdownMenu}
            type="light"
            tooltipPosition="right"
            parentClassName="!border-gray-200 !shadow-lg"
          >
            <ButtonCmp
              className="btn-outline-primary !py-1.5 !px-2"
              icon={<ChevronDown className="w-3 h-3" />}
            >
              {''}
            </ButtonCmp>
          </ActionTooltip>
        </div>
      </td>
    </>
  );
};

export default OtherDocumentRow;
