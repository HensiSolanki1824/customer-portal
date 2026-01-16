import React, { useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import BadgeCmp from 'src/components/BadgeCmp';
import TooltipCmp from 'src/components/TooltipCmp';
import TruncateText from 'src/components/TruncateText';
import { getBadgeLabelByOrderStatus } from 'src/constants/common';
import { PATH } from 'src/constants/path';
import { BadgeType } from 'src/interface/common';
import { RootState } from 'src/redux/store';
import {
  formatAddress,
  getDateWithSuffixFormat,
  getFormattedDate,
  getFormattedNumber,
  getShortName,
  onError,
} from 'src/utils/CommonFunctions';

interface NewOrderRowProps {
  data: any;
  navigate: any;
  timeFilter?: any;
}

const NewOrderRow: React.FC<NewOrderRowProps> = ({
  data,
  navigate,
  timeFilter,
}) => {
  const { t } = useTranslation();
  const appearance = useSelector((state: RootState) => state.basic.appearance);

  // Helper function for address formatting
  const getAddressWholeString = (
    first: string,
    second: string,
    third: string
  ) =>
    [first, second, third].filter((e) => e).length
      ? [first, second, third].filter((e) => e).toString()
      : false;

  // Memoized badge type calculation
  const badgeType = useMemo((): BadgeType => {
    const status = data?.orderStatus;

    if (
      status === 'draft' ||
      status === 'cancelled' ||
      status === 'dispatched'
    ) {
      return 'pink';
    }

    if (status === 'booked' || status === 'delivered') {
      return 'lightblue';
    }

    if (status === 'in-transit' || status === 'booking_failed') {
      return 'error';
    }

    if (status === 'completed') {
      return 'gray';
    }

    return 'success';
  }, [data?.orderStatus]);

  // Memoized badge text
  const badgeText = useMemo(
    () =>
      data?.orderStatus
        ? getBadgeLabelByOrderStatus(data.orderStatus)
        : 'Opened',
    [data?.orderStatus]
  );

  // Memoized urgency indicator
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

  // Memoized user profile display
  const userProfile = useMemo(() => {
    if (data.salesImage) {
      return (
        <div className="table-profile-wrap notification-mark-wrap">
          <img
            className="table-profile-icn-circle-xs"
            src={data.salesImageUrl + data.salesImage}
            alt={data.salesFirstName}
            title={data.salesFirstName}
            onError={onError}
          />
          {data?.hasUnreadNotification && (
            <span className="notification-dot"></span>
          )}
        </div>
      );
    }

    if (data.salesFirstName) {
      return (
        <div className="table-profile-wrap notification-mark-wrap">
          <div className="table-profile-user-circle-xs">
            {getShortName(`${data.salesFirstName} ${data.salesLastName}`)}
          </div>
          {data?.hasUnreadNotification && (
            <span className="notification-dot"></span>
          )}
        </div>
      );
    }

    return (
      <div className="table-profile-wrap notification-mark-wrap">
        <div className="table-profile-empty-circle-xs">&nbsp;</div>
        {data?.hasUnreadNotification && (
          <span className="notification-dot"></span>
        )}
      </div>
    );
  }, [
    data.salesImage,
    data.salesImageUrl,
    data.salesFirstName,
    data.salesLastName,
    data.hasUnreadNotification,
  ]);

  // Memoized shipper address display
  const shipperAddressDisplay = useMemo(() => {
    const fromAddress = getAddressWholeString(
      data.shipperCity,
      data.shipperState,
      data.shipperPostal
    );

    if (!fromAddress) return <span>-</span>;

    const formattedAddress = formatAddress(fromAddress);

    return (
      <TooltipCmp message={formattedAddress} type="dark" parentClassName="">
        <p className="flex">
          <span className="truncate max-w-[150px]">{formattedAddress}</span>
        </p>
      </TooltipCmp>
    );
  }, [data.shipperCity, data.shipperState, data.shipperPostal]);

  // Memoized consignee address display
  const consigneeAddressRef = useRef<HTMLSpanElement>(null);
  const consigneeAddressDisplay = useMemo(() => {
    const toAddress = getAddressWholeString(
      data.consigneeCity,
      data.consigneeState,
      data.consigneePostal
    );

    if (!toAddress) return <span>-</span>;

    const formattedAddress = formatAddress(toAddress);

    if (!formattedAddress) return <span>-</span>;

    return (
      <TruncateText
        message={formattedAddress}
        type="dark"
        refName={consigneeAddressRef}
        parentClassName="max-w-90"
      >
        <span
          ref={consigneeAddressRef}
          className="font-normal block truncate max-w-[150px]"
        >
          {formattedAddress}
        </span>
      </TruncateText>
    );
  }, [data.consigneeCity, data.consigneeState, data.consigneePostal]);

  // Navigation handler
  const handleRowClick = () => {
    if (data?.orderStatus === 'cancelled') return;

    const path =
      data.orderStatus === 'draft'
        ? `${PATH.ORDER_DETAILS}/${data?.id}`
        : `${PATH.ORDER_VIEW}/${data?.id}`;

    navigate(path, { state: { timeFilter } });
  };

  return (
    <>
      {/* User Column */}
      <td
        className="!pr-2 min-w-[11rem] w-[11rem] max-w-[11rem]"
        onClick={handleRowClick}
      >
        <div className="flex items-center">
          {urgencyIndicator}
          <div className="table-profile-wrap notification-mark-wrap ml-2">
            {userProfile}
            {data?.hasUnreadNotification && (
              <span className="notification-dot"></span>
            )}
          </div>
          <div className="ml-2 text-xs font-medium truncate">
            <div className="text-grayLight900 font-medium leading-[1.5] truncate">
              {data.salesFirstName
                ? `${data.salesFirstName} ${data.salesLastName}`
                : t('Common.Unassigned')}
            </div>
          </div>
        </div>
      </td>

      {/* Status Column */}
      <td
        className="min-w-[125px] max-w-[125px] w-[125px]"
        onClick={handleRowClick}
      >
        <BadgeCmp style="modern" type={badgeType}>
          {badgeText}
        </BadgeCmp>
      </td>

      {/* Type/Customer Column */}
      <td
        className="min-w-[115px] max-w-[115px] w-[115px]"
        onClick={handleRowClick}
      >
        <BadgeCmp style="modern" type={badgeType}>
          LTL
        </BadgeCmp>
      </td>

      {/* From Address Column */}
      <td
        className="xxl:max-w-[170px] xxl:w-[170px] xxl:min-w-[170px] w-40 max-w-40 min-w-40"
        onClick={handleRowClick}
      >
        {shipperAddressDisplay}
      </td>

      {/* To Address Column */}
      <td
        className="xxl:max-w-[170px] xxl:w-[170px] xxl:min-w-[170px] w-40 max-w-40 min-w-40"
        onClick={handleRowClick}
      >
        {consigneeAddressDisplay}
      </td>

      {/* Created Date Column */}
      <td
        className="min-w-[165px] w-[165px] max-w-[165px]"
        onClick={handleRowClick}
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

      {/* Handling Unit Column */}
      <td
        className="min-w-[155px] w-[155px] max-w-[155px]"
        onClick={handleRowClick}
      >
        <span>{data.handlingUnit || '-'}</span>
      </td>

      {/* Total Weight Column */}
      <td
        className="min-w-[155px] w-[155px] max-w-[155px]"
        onClick={handleRowClick}
      >
        <span>
          {data.totalWeight
            ? `${getFormattedNumber(data.totalWeight, false)} ${
                data.weightMeasurement
                  ? data.weightMeasurement.toLowerCase()
                  : 'lbs'
              }`
            : '-'}
        </span>
      </td>

      {/* Total Cost Column */}
      <td
        className="min-w-[140px] w-[140px] max-w-[140px]"
        onClick={handleRowClick}
      >
        <span>
          {data.combinedCost
            ? getFormattedNumber(data.combinedCost, true, true)
            : '$0.00'}
        </span>
      </td>
    </>
  );
};

export default NewOrderRow;
