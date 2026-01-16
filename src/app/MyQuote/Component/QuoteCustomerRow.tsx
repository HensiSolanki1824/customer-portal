import { Edit01 } from '@untitled-ui/icons-react/build/cjs';
import moment from 'moment';
import React, { useRef, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import BadgeCmp from 'src/components/BadgeCmp';
import TooltipCmp from 'src/components/TooltipCmp';
import TruncateTextCmp from 'src/components/TruncateText';
import {
  CLASSIFICATION_BADGE_CONFIG,
  getBadgeLabelByQuoteStatus,
  getBadgeTypeByQuoteStatus,
  STATUS,
} from 'src/constants/common';
import { RootState } from 'src/redux/store';
import {
  getDateWithSuffixFormat,
  getFormattedDate,
  getShortName,
  onError,
  getFormattedNumber,
} from 'src/utils/CommonFunctions';

interface QuoteCustomerRowProps {
  onRowClick: (data: any) => () => void;
  showLoader: boolean;
  editQuote: (data: any) => void;
  selectedEditQuoteId?: string | number;
  data: any;
}

const QuoteCustomerRow: React.FC<QuoteCustomerRowProps> = ({
  onRowClick,
  showLoader,
  editQuote,
  selectedEditQuoteId,
  data,
}) => {
  const { t } = useTranslation();
  const codeRef = useRef<HTMLHeadingElement>(null);
  const equipmentTypeRef = useRef<HTMLSpanElement>(null);
  const totalWeightRef = useRef<HTMLSpanElement>(null);
  const appearance = useSelector((state: RootState) => state.basic.appearance);
  const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  // Memoized values for better performance
  const urgencyIndicator = useMemo(() => {
    if (data?.urgency === 'live') {
      return (
        <TooltipCmp message={data?.urgency} parentClassName="capitalize">
          <p className="w-3 h-3 bg-successSecondary rounded-full border-[3px] border-utilitySuccess100"></p>
        </TooltipCmp>
      );
    }

    return (
      <TooltipCmp
        message={t('QuotingHub.CommonLabels.RFQ')}
        parentClassName="uppercase"
      >
        <p className="w-3 h-3 bg-primary rounded-full border-[3px] border-primary100"></p>
      </TooltipCmp>
    );
  }, [data?.urgency, t]);

  const userProfile = useMemo(() => {
    if (data?.userData?.image) {
      return (
        <img
          className="table-profile-icn-circle-xs"
          src={
            data?.userData?.image.includes('http')
              ? data?.userData?.image
              : data?.userData?.imageUrl + data?.userData?.image
          }
          alt={data?.userData?.firstName}
          title={data?.userData?.firstName}
          onError={onError}
        />
      );
    }

    return (
      <div className="table-profile-user-circle-xs">
        {getShortName(
          `${data?.userData?.firstName} ${data?.userData?.lastName}`
        )}
      </div>
    );
  }, [data?.userData]);

  const classificationBadge = useMemo(() => {
    const config = CLASSIFICATION_BADGE_CONFIG[data.classification];
    if (!config) return null;

    return (
      <BadgeCmp style="modern" type={config.type}>
        {t(config.label)}
      </BadgeCmp>
    );
  }, [data.classification, t]);

  const totalUnitsDisplay = useMemo(() => {
    if (data?.classification === 'ltl' && data.loadDetails?.handlingUnits) {
      return (
        <TruncateTextCmp
          refName={equipmentTypeRef}
          message={data.loadDetails?.handlingUnits || ''}
        >
          <span ref={equipmentTypeRef} className="block_ellipsis">
            {data.loadDetails?.handlingUnits}
          </span>
        </TruncateTextCmp>
      );
    }

    return (
      <TruncateTextCmp
        refName={equipmentTypeRef}
        message={data.primaryEquipmentTypeFullName || ''}
      >
        <span ref={equipmentTypeRef} className="block_ellipsis">
          {data.primaryEquipmentTypeFullName}
        </span>
      </TruncateTextCmp>
    );
  }, [data.loadDetails?.handlingUnits, data.primaryEquipmentTypeFullName, t]);

  const totalWeightDisplay = useMemo(() => {
    if (!data.totalWeight) return null;

    return (
      <span>
        {`${getFormattedNumber(data.totalWeight, false)} ${
          data.weightMeasurement ? data.weightMeasurement?.toLowerCase() : 'lbs'
        }`}
      </span>
    );
  }, [data.totalWeight, data.weightMeasurement]);

  const editButton = useMemo(() => {
    if (showLoader && selectedEditQuoteId && selectedEditQuoteId === data.id) {
      return (
        <span className="loading loading-spinner lg:w-4 lg:h-4 h-3 w-3 text-xs"></span>
      );
    }

    if (data.status !== STATUS.WON && data.status !== STATUS.LOST) {
      return (
        <TooltipCmp message={t('QuotingHub.CommonLabels.Edit')} type="dark">
          <Edit01
            className="mt-1 w-4 h-4 relative cursor-pointer"
            onClick={() => editQuote(data)}
          />
        </TooltipCmp>
      );
    }

    return null;
  }, [showLoader, selectedEditQuoteId, data.id, data.status, editQuote, t]);

  return (
    <>
      {/* Customer Info Column */}
      <td
        className="min-w-[11rem] w-[11rem] max-w-[11rem]"
        onClick={onRowClick(data)}
      >
        <div className="flex items-center">
          {urgencyIndicator}

          <div className="table-profile-wrap notification-mark-wrap ml-2">
            {userProfile}
            {data?.quoteShareMember && (
              <span className="notification-dot"></span>
            )}
          </div>

          <div className="ml-2 text-xs font-medium truncate">
            <div
              data-test-id="wal-QuotingDashboard-fullName"
              className="text-grayLight900 font-medium leading-[1.5] truncate"
              ref={codeRef}
            >
              #{data.code}
            </div>
            {/* <TruncateTextCmp refName={codeRef} message={`#${data.code}`}>
              <div
                data-test-id="wal-QuotingDashboard-code"
                ref={codeRef}
                className="text-grayLight600 font-normal leading-tight truncate"
              >
                #{data.code}
              </div>
            </TruncateTextCmp> */}
          </div>
        </div>
      </td>

      {/* Status Column */}
      <td
        className="min-w-[135px] max-w-[135px] w-[135px]"
        onClick={onRowClick(data)}
      >
        <BadgeCmp style="modern" type={getBadgeTypeByQuoteStatus(data?.status)}>
          {getBadgeLabelByQuoteStatus(data?.status)}
        </BadgeCmp>
      </td>

      {/* Classification Column */}
      <td
        className="min-w-[125px] max-w-[125px] w-[125px]"
        onClick={onRowClick(data)}
      >
        {classificationBadge}
      </td>

      {/* From Address Column */}
      <td
        className="xxl:max-w-44 xxl:w-44 xxl:min-w-44 w-40 max-w-40 min-w-40"
        onClick={onRowClick(data)}
      >
        <TooltipCmp
          message={data.shipperFullAddress}
          type="dark"
          parentClassName=""
        >
          <p className="flex">
            <span className="font-medium truncate max-w-[150px]">
              {data.shipperFullAddress}
            </span>
          </p>
        </TooltipCmp>
      </td>

      {/* To Address Column */}
      <td
        className="xxl:max-w-44 xxl:w-44 xxl:min-w-44 w-40 max-w-40 min-w-40"
        onClick={onRowClick(data)}
      >
        <TooltipCmp
          message={data.consigneeFullAddress}
          type="dark"
          parentClassName="max-w-90"
        >
          <p className="flex">
            <span className="font-medium truncate max-w-[150px]">
              {data.consigneeFullAddress}
            </span>
          </p>
        </TooltipCmp>
      </td>

      {/* Created Date Column */}
      <td
        data-test-id="wal-QuotingDashboard-createdAt"
        className="min-w-44 w-44 max-w-44"
        onClick={onRowClick(data)}
      >
        <span
          dangerouslySetInnerHTML={{
            __html: data.createdAt
              ? getDateWithSuffixFormat(
                  getFormattedDate(
                    data.createdAt,
                    `MMM Do , hh:mm A`,
                    true,
                    true,
                    appearance
                  )
                )
              : '-',
          }}
        />
      </td>

      {/* Pickup Date Column */}
      <td
        data-test-id="wal-QuotingDashboard-pickupDate"
        className="!pr-2 min-w-[160px] w-[160px] max-w-[160px]"
        onClick={onRowClick(data)}
      >
        <span
          dangerouslySetInnerHTML={{
            __html: data.pickupDate
              ? getDateWithSuffixFormat(
                  getFormattedDate(
                    moment(data.pickupDate)
                      .tz(appearance?.timezone ?? browserTimezone)
                      .format('YYYY-MM-DD'),
                    `ddd, MMM Do, YYYY`,
                    false
                  )
                )
              : '-',
          }}
        />
      </td>

      {/* Total Units Column */}
      <td
        data-test-id="wal-QuotingDashboard-totalUnits"
        className="min-w-[145px] w-[145px] max-w-[145px]"
        onClick={onRowClick(data)}
      >
        {totalUnitsDisplay}
      </td>

      {/* Total Weight Column */}
      <td
        data-test-id="wal-QuotingDashboard-totalWeight"
        className="min-w-[135px] w-[135px] max-w-[135px]"
        onClick={onRowClick(data)}
      >
        <TruncateTextCmp
          refName={totalWeightRef}
          message={totalWeightDisplay?.toString() || ''}
        >
          <span ref={totalWeightRef} className="block_ellipsis">
            {totalWeightDisplay}
          </span>
        </TruncateTextCmp>
      </td>

      {/* Actions Column */}
      <td className="w-[65px] max-w-[65px] min-w-[65px]">
        <div className="flex items-center justify-end gap-1.5">
          {editButton}
        </div>
      </td>
    </>
  );
};

export default QuoteCustomerRow;
