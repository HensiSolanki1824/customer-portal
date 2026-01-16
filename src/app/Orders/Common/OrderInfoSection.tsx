import moment from 'moment';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import ActionTooltip from 'src/components/ActionTooltip';
import BadgeCmp from 'src/components/BadgeCmp';
import TableCmp from 'src/components/TableCmp';
import TruncateTextCmp from 'src/components/TruncateText';
import {
  CLASSIFICATION_BADGE_CONFIG,
  QUOTE_CLASSIFICATION,
} from 'src/constants/common';
import { RootState } from 'src/redux/store';
import {
  formatLinearFootage,
  getDateWithSuffixFormat,
  getFormattedDate,
  getFormattedNumber,
  getLabelByValue,
} from 'src/utils/CommonFunctions';

const OrderDetailMetaDataTableRow = ({ data }: { data: any }) => {
  const { t } = useTranslation();
  const appearance = useSelector((state: RootState) => state.basic.appearance);
  const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const fromAddressRef = useRef<HTMLParagraphElement>(null);
  const toAddressRef = useRef<HTMLParagraphElement>(null);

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
    const config = CLASSIFICATION_BADGE_CONFIG[data?.classification];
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
      {/* Pickup Date */}
      <td className="px-4 !py-[11px] w-[14.28%] max-w-[14.28%] min-w-[150px]">
        <div className="space-y-1">
          <h6 className="text-grayLight600 text-xs leading-[18px] font-normal">
            Pickup Date
          </h6>
          {classificationBadge ? (
            <div>{classificationBadge}</div>
          ) : (
            <p className="text-[14px] leading-[20px] font-medium text-textSecondary">
              {getDateWithSuffixFormat(
                getFormattedDate(
                  moment(data?.expectedPickupTime)
                    .tz(appearance?.timezone ?? browserTimezone)
                    .format('YYYY-MM-DD'),
                  `ddd, MMM Do, YYYY`,
                  false
                )
              )}
            </p>
          )}
        </div>
      </td>

      {/* Pickup Date */}
      <td className="px-5 !py-[11px] w-[14.28%] max-w-[14.28%] min-w-[150px]">
        <div className="space-y-1">
          <h6 className="text-grayLight600 text-xs leading-[18px] font-normal">
            Est. Delivery Date
          </h6>
          <p className="text-textSecondary text-[14px] font-medium leading-[20px] truncate">
            30th January, 2024
          </p>
        </div>
      </td>

      {/* From */}
      <td className="px-5 !py-[11px] w-[14.28%] max-w-[14.28%] min-w-[150px]">
        <div className="space-y-1">
          <h6 className="text-grayLight600 text-xs leading-[18px] font-normal">
            From
          </h6>
          <div className="truncate">
            <TruncateTextCmp
              message={'Montreal, QC Montreal, QC Montreal, QC Montreal, QC'}
              refName={fromAddressRef}
              tooltipType="action"
              parentClassName="max-w-[400px] w-max"
            >
              <p
                ref={fromAddressRef}
                className="truncate text-[14px] max-w-[180px] block leading-[20px] font-medium text-textSecondary"
              >
                Montreal, QC Montreal, QC Montreal, QC Montreal, QC
              </p>
            </TruncateTextCmp>
          </div>
        </div>
      </td>

      {/* To */}
      <td className="px-5 !py-[11px] w-[14.28%] max-w-[14.28%] min-w-[150px]">
        <div className="space-y-1">
          <h6 className="text-grayLight600 text-xs leading-[18px] font-normal">
            To
          </h6>
          <div className="truncate">
            <TruncateTextCmp
              message={'Montreal, QC Montreal, QC Montreal, QC Montreal, QC'}
              refName={toAddressRef}
              tooltipType="action"
              parentClassName="max-w-[400px] w-max"
            >
              <p
                ref={toAddressRef}
                className="truncate text-[14px] max-w-[180px] block leading-[20px] font-medium text-textSecondary"
              >
                Montreal, QC Montreal, QC Montreal, QC Montreal, QC
              </p>
            </TruncateTextCmp>
          </div>
        </div>
      </td>

      {/* Total Weight */}
      <td className="px-5 !py-[11px] w-[14.28%] max-w-[14.28%] min-w-[150px]">
        <div className="space-y-1">
          <h6 className="text-grayLight600 text-xs leading-[18px] font-normal">
            Total Weight
          </h6>
          <p className="text-textSecondary text-[14px] font-medium leading-[20px] truncate">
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

      {/* Linear Footage */}
      <td className="px-5 !py-[11px] w-[14.28%] max-w-[14.28%] min-w-[150px]">
        <div className="space-y-1">
          <h6 className="text-grayLight600 text-xs leading-[18px] font-normal">
            Linear Footage
          </h6>
          <p className="text-textSecondary text-[14px] font-medium leading-[20px] truncate">
            {data?.linearFootage > 0
              ? `${formatLinearFootage(data?.linearFootage)} Ft.`
              : data?.classification === QUOTE_CLASSIFICATION.FTL
              ? '53 Ft.'
              : '-'}
          </p>
        </div>
      </td>

      {/* Equipment Type */}
      <td className="px-5 !py-[11px] w-[14.28%] max-w-[14.28%] min-w-[150px]">
        <div className="space-y-1">
          <h6 className="text-grayLight600 text-xs font-normal">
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
              ) : (
                <p className="text-xs leading-[20px] font-medium text-textSecondary">
                  -
                </p>
              )}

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
        </div>
      </td>
    </>
  );
};

const OrderDetailMetaDataTableLoadingRow = () => (
  <>
    {/* Service Type */}
    <td className="px-4 !py-[11px] w-[14.28%] max-w-[14.28%] min-w-[150px]">
      <div className="space-y-1">
        <h6 className="text-grayLight600 text-xs leading-[18px] font-normal">
          Pickup Date
        </h6>
        <p className="text-textSecondary text-[14px] font-medium leading-[20px] truncate custom-loading">
          Lorem Ipsum
        </p>
      </div>
    </td>

    {/* Pickup Date */}
    <td className="px-4 !py-[11px] w-[14.28%] max-w-[14.28%] min-w-[150px]">
      <div className="space-y-1">
        <h6 className="text-grayLight600 text-xs leading-[18px] font-normal">
          Est. Delivery Date
        </h6>
        <p className="text-textSecondary text-xs font-medium leading-[20px] truncate custom-loading">
          Lorem Ipsum
        </p>
      </div>
    </td>

    {/* From */}
    <td className="px-4 !py-[11px] w-[14.28%] max-w-[14.28%] min-w-[150px]">
      <div className="space-y-1">
        <h6 className="text-grayLight600 text-xs leading-[18px] font-normal">
          From
        </h6>
        <p className="text-textSecondary text-xs font-medium leading-[20px] truncate custom-loading">
          Lorem Ipsum
        </p>
      </div>
    </td>

    {/* To */}
    <td className="px-4 !py-[11px] w-[14.28%] max-w-[14.28%] min-w-[150px]">
      <div className="space-y-1">
        <h6 className="text-grayLight600 text-xs leading-[18px] font-normal">
          To
        </h6>
        <p className="text-textSecondary text-xs font-medium leading-[20px] truncate custom-loading">
          Lorem Ipsum
        </p>
      </div>
    </td>

    {/* Total Weight */}
    <td className="px-4 !py-[11px] w-[14.28%] max-w-[14.28%] min-w-[150px]">
      <div className="space-y-1">
        <h6 className="text-grayLight600 text-xs leading-[18px] font-normal">
          Total Weight
        </h6>
        <p className="text-textSecondary text-xs font-medium leading-[20px] truncate custom-loading">
          Lorem Ipsum
        </p>
      </div>
    </td>

    {/* Linear Footage */}
    <td className="px-4 !py-[11px] w-[14.28%] max-w-[14.28%] min-w-[150px]">
      <div className="space-y-1">
        <h6 className="text-grayLight600 text-xs leading-[18px] font-normal">
          Linear Footage
        </h6>
        <p className="text-textSecondary text-xs font-medium leading-[20px] truncate custom-loading">
          Lorem Ipsum
        </p>
      </div>
    </td>

    {/* Equipment Type */}
    <td className="px-4 !py-[11px] w-[14.28%] max-w-[14.28%] min-w-[150px]">
      <div className="space-y-1">
        <h6 className="text-grayLight600 text-xs leading-[18px] font-normal">
          Equipment Type
        </h6>
        <p className="text-textSecondary text-xs font-medium leading-[20px] truncate custom-loading">
          Lorem Ipsum
        </p>
      </div>
    </td>
  </>
);

interface IProps {
  order: any;
  isLoading: boolean;
  currentLegData: any;
}

const OrderInfoSection = ({
  order,
  isLoading,
}: // currentLegData,
IProps) => (
  <>
    <div className="w-full rounded-xl shadow-sm border border-utilityGray200 flex justify-between flex-col bg-white">
      <div className="overflow-x-auto custom-scrollbar scrollbar-hide table-without-pagination">
        <TableCmp
          tableHeaderClass="!hidden"
          tableDataArr={order ? [order] : []}
          TableLoaderRowCmp={OrderDetailMetaDataTableLoadingRow}
          TableRowCmp={OrderDetailMetaDataTableRow}
          isTableDataLoading={isLoading}
          tableBodyRowClass="[&>td:not(:first-child):not(:last-child)]:!px-4 [&>td:first-child]:!pr-4 [&>td:first-child]:!pl-4 [&>td:first-child]:!py-[11px] [&>td:last-child]:!pl-4 [&>td:last-child]:!py-[11px]"
          numberOfSkeletonRows={1}
          // tableRowCmpProps={{
          //   setIsShowQuoteDetailModal: setIsShowQuoteDetailModal,
          //   setActiveTab: setActiveTab,
          // }}
        />
      </div>
    </div>
  </>
);

export default OrderInfoSection;
