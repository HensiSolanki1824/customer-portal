import moment from 'moment';
import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ActionTooltip from 'src/components/ActionTooltip';
import BadgeCmp from 'src/components/BadgeCmp';
import TableCmp from 'src/components/TableCmp';
import {
  CLASSIFICATION_BADGE_CONFIG,
  QUOTE_CLASSIFICATION,
} from 'src/constants/common';
import {
  GetAppearance,
  getDateWithSuffixFormat,
  getFormattedDate,
  getFormattedNumber,
  getLabelByValue,
  formatLinearFootage,
} from 'src/utils/CommonFunctions';

import QuoteDetailMetaDataLoaderRow from '../Component/QuoteDetailMetaDataLoaderRow';

const QuoteDetailMetaDataTableRow = ({
  data,
  setIsShowQuoteDetailModal,
  setActiveTab,
}: {
  data: any;
  setIsShowQuoteDetailModal: (i: boolean) => void;
  setActiveTab: (i: string) => void;
}) => {
  const { t } = useTranslation();
  const appearance = GetAppearance();
  const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const [secondaryEquipmentTypes, setSecondaryEquipmentTypes] = useState<
    string[]
  >([]);

  useEffect(() => {
    if (data?.secondaryEquipmentTypeFullNames) {
      setSecondaryEquipmentTypes(
        data?.secondaryEquipmentTypeFullNames
          ?.split(',')
          .map((type: any) => type.trim())
      );
    } else {
      setSecondaryEquipmentTypes([]);
    }
  }, [data?.secondaryEquipmentTypeFullNames]);

  const classificationBadge = useMemo(() => {
    const config = CLASSIFICATION_BADGE_CONFIG[data.classification];
    if (!config) return null;

    return (
      <BadgeCmp
        style="modern"
        type={config.type}
        size="sm"
        mainClassName="bg-white"
      >
        {t(config.label)}
      </BadgeCmp>
    );
  }, [data?.classification, t]);

  return (
    <>
      <td
        className="md:w-[14.28%] p-4 space-y-1"
        onClick={() => {
          setIsShowQuoteDetailModal(true);
          setActiveTab('address');
        }}
      >
        <h6 className="text-grayLight600 text-xs leading-[18px] font-normal">
          Service Type
        </h6>
        {classificationBadge ? (
          <div>{classificationBadge}</div>
        ) : (
          <p className="text-sm leading-[24px] font-medium text-textSecondary">
            -
          </p>
        )}
      </td>
      <td
        className="md:w-[14.28%] p-4 space-y-1 group"
        onClick={() => {
          setIsShowQuoteDetailModal(true);
          setActiveTab('address');
        }}
      >
        <h6 className="text-grayLight600 text-xs leading-[18px] font-normal">
          Pickup Date
        </h6>
        <div className="flex gap-1">
          <span
            id="pickupDate"
            dangerouslySetInnerHTML={{
              __html: data?.pickupDate
                ? getDateWithSuffixFormat(
                    getFormattedDate(
                      moment(data?.pickupDate)
                        .tz(appearance?.timezone ?? browserTimezone)
                        .format('YYYY-MM-DD'),
                      `ddd, MMM Do, YYYY`,
                      false
                    )
                  )
                : '-',
            }}
            className="text-sm leading-[22px] font-medium text-textSecondary"
          />
        </div>
      </td>
      <td
        className="md:w-[14.28%] p-4 space-y-1 group"
        onClick={() => {
          setIsShowQuoteDetailModal(true);
          setActiveTab('address');
        }}
      >
        <h6 className="text-grayLight600 text-xs leading-[18px] font-normal">
          From
        </h6>
        <div className="flex gap-x-1 truncate">
          <div className="truncate">
            <ActionTooltip
              message={data?.shipperFullAddress}
              tooltipPosition="center"
              parentClassName="max-w-[400px] w-max"
              openOnHover
              isOpenChildTopPosOnTop
            >
              <p className="truncate text-sm leading-[22px] font-medium text-textSecondary">
                {`${data?.shipperCity}, ${data?.shipperPostal}, ${data?.shipperCountryCode}`}
              </p>
            </ActionTooltip>
          </div>
        </div>
      </td>
      <td
        className="md:w-[14.28%] p-4 space-y-1 group"
        onClick={() => {
          setIsShowQuoteDetailModal(true);
          setActiveTab('address');
        }}
      >
        <h6 className="text-grayLight600 text-xs leading-[18px] font-normal">
          To
        </h6>
        <div className="flex gap-x-1 truncate">
          <div className="truncate">
            <ActionTooltip
              message={data?.consigneeFullAddress}
              tooltipPosition="center"
              parentClassName="max-w-[400px] w-max"
              openOnHover
              isOpenChildTopPosOnTop
            >
              <p className="truncate text-sm leading-[22px] font-medium text-textSecondary">
                {`${data?.consigneeCity}, ${data?.consigneePostal}, ${data?.consigneeCountryCode}`}
              </p>
            </ActionTooltip>
          </div>
        </div>
      </td>
      <td
        className="md:w-[14.28%] p-4 space-y-1 group"
        onClick={() => {
          setIsShowQuoteDetailModal(true);
          setActiveTab('quote_detail');
        }}
      >
        <h6 className="text-grayLight600 text-xs leading-[18px] font-normal">
          Total Weight
        </h6>
        <div className="flex gap-1 text-sm font-medium text-textSecondary">
          <p className="truncate text-sm leading-[24px] font-medium text-textSecondary">
            {data?.totalWeight > 0
              ? getFormattedNumber(data?.totalWeight, false)
              : 0}{' '}
            {data?.dimensions?.length > 0
              ? getLabelByValue(
                  data?.dimensions[0]?.weightMeasurement
                )?.toLowerCase()
              : 'lbs'}
          </p>
        </div>
      </td>
      <td
        className="md:w-[14.28%] p-4 space-y-1 group"
        onClick={() => {
          setIsShowQuoteDetailModal(true);
          setActiveTab('quote_detail');
        }}
      >
        <h6 className="text-grayLight600 text-xs leading-[18px] font-normal">
          Linear Footage
        </h6>
        <div className="flex gap-1 text-sm leading-[22px] font-medium text-textSecondary">
          {`${
            data?.linearFootage > 0
              ? `${formatLinearFootage(data?.linearFootage)} Ft.`
              : data?.classification === QUOTE_CLASSIFICATION.FTL
              ? '53 Ft.'
              : '-'
          }`}
        </div>
      </td>
      <td
        className="md:w-[14.28%] p-4 space-y-1 group"
        onClick={() => {
          setIsShowQuoteDetailModal(true);
          setActiveTab('quote_detail');
        }}
      >
        <h6 className="text-grayLight600 text-xs leading-[18px] font-normal">
          Equipment Type
        </h6>
        <div className="flex items-center gap-1">
          <div className="truncate flex items-center gap-1">
            {data?.primaryEquipmentTypeFullName ? (
              <BadgeCmp
                style="modern"
                type="pink"
                size="sm"
                mainClassName="bg-white"
              >
                {data?.primaryEquipmentTypeFullName}
              </BadgeCmp>
            ) : null}

            {secondaryEquipmentTypes.length > 0 && (
              <ActionTooltip
                openOnHover
                parentClassName="min-w-fit max-w-max w-52"
                tooltipPosition={
                  secondaryEquipmentTypes.length <= 2 ? 'center' : 'right'
                }
                isOpenChildTopPosOnTop
                message={secondaryEquipmentTypes.slice(0).join(', ')}
              >
                <BadgeCmp
                  style="modern"
                  type="gray"
                  size="sm"
                  mainClassName="bg-white"
                  isHidePillDot
                >
                  +{secondaryEquipmentTypes.length}
                </BadgeCmp>
              </ActionTooltip>
            )}
          </div>
        </div>
      </td>
    </>
  );
};

interface IProps {
  dataList: any[];
  setIsShowQuoteDetailModal: (i: boolean) => void;
  setActiveTab: (i: string) => void;
  isLoading: boolean;
}

const QuoteDetailMetaDataTable = ({
  dataList = [],
  setIsShowQuoteDetailModal,
  setActiveTab,
  isLoading,
}: IProps) => (
  <>
    <div className="w-full rounded-xl shadow-sm border border-utilityGray200 flex justify-between flex-col bg-white">
      <div className="overflow-x-auto custom-scrollbar scrollbar-hide table-without-pagination">
        <TableCmp
          tableHeaderClass="!hidden"
          tableDataArr={dataList}
          TableRowCmp={QuoteDetailMetaDataTableRow}
          isTableDataLoading={isLoading}
          TableLoaderRowCmp={QuoteDetailMetaDataLoaderRow}
          numberOfSkeletonRows={1}
          tableBodyRowClass="[&>td:not(:first-child):not(:last-child)]:!px-4 [&>td:first-child]:!pr-4 [&>td:first-child]:!pl-4 [&>td:first-child]:!py-2.5 [&>td:last-child]:!pl-4 [&>td:last-child]:!py-2.5 overflow-hidden cursor-pointer hover:bg-utilityGray100 [&>td:first-child]:!rounded-l-lg [&>td:last-child]:!rounded-r-lg"
          tableRowCmpProps={{
            setIsShowQuoteDetailModal: setIsShowQuoteDetailModal,
            setActiveTab: setActiveTab,
          }}
        />
      </div>
    </div>
  </>
);

export default QuoteDetailMetaDataTable;
