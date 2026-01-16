import moment from 'moment';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import BadgeCmp from 'src/components/BadgeCmp';
import ButtonCmp from 'src/components/ButtonCmp';
import TruncateTextCmp from 'src/components/TruncateText';

import { QuoteData } from '../Component/SelectQuoteBlock';

interface SelectQuoteTableRowProps {
  data?: QuoteData;
  BookOrder?: (data?: QuoteData) => void;
  currentIndex?: number;
  hideBookOrderButton?: boolean;
  isHighlighted?: boolean;
}

const SelectQuoteTableRow: React.FC<SelectQuoteTableRowProps> = ({
  data,
  BookOrder,
  currentIndex = 0,
  hideBookOrderButton = false,
  isHighlighted = false,
}) => {
  const { t } = useTranslation();
  const carrierNameRef = useRef<HTMLHeadingElement>(null);

  // Helper function to get display name (carrier name or option number)
  const getDisplayName = () => {
    if (data?.carrierName) {
      return data.carrierName;
    }

    return `Option ${currentIndex + 1}`;
  };

  // Helper function to get carrier initials
  const getCarrierInitials = (name?: string) => {
    if (!name) {
      // For options, use "OP" or "O1", "O2", "O3"
      return `O${currentIndex + 1}`;
    }

    return (
      name
        ?.split(' ')
        ?.map((word) => word[0])
        ?.join('')
        ?.substring(0, 2)
        ?.toUpperCase() || 'CA'
    );
  };

  // Helper function to get delivery badge type based on delivery type
  const getDeliveryBadgeType = (deliveryType?: string) => {
    switch (deliveryType?.toLowerCase()) {
      case 'fastest':
        return 'success';
      case 'standard':
        return 'warning';
      case 'economy':
        return 'gray';
      default:
        return 'success';
    }
  };

  // Helper function to format date as "Jan 31st, 2025"
  const formatDeliveryDate = (date?: string) => {
    if (!date) return t('QuotingHub.SelectQuote.TBD');
    const momentDate = moment(date);

    if (!momentDate.isValid()) return date;

    return momentDate.format('MMM Do, YYYY');
  };

  const highlightClass = isHighlighted ? 'bg-utilityGray100' : '';

  return (
    <>
      <td className={`p-4 ${highlightClass}`}>
        <div className="flex items-center gap-x-2">
          {data?.carrierName && (
            <div className="flex-none">
              <div className="table-profile-user-circle-sm rounded-md">
                {getCarrierInitials(data?.carrierName)}
              </div>
            </div>
          )}
          <TruncateTextCmp
            refName={carrierNameRef}
            tooltipType="action"
            message={getDisplayName()}
          >
            <h6
              className="text-grayLight900 font-medium block max-w-[120px] truncate"
              ref={carrierNameRef}
            >
              {getDisplayName()}
            </h6>
          </TruncateTextCmp>
        </div>
      </td>
      <td className={`p-4 ${highlightClass}`}>
        <BadgeCmp style="modern" type={getDeliveryBadgeType(data?.tag)}>
          {data?.tag}
        </BadgeCmp>
      </td>
      <td className={`p-4 ${highlightClass}`}>
        <p className="text-textSecondary font-medium">
          {data?.transitTime} Days
        </p>
      </td>
      <td className={`p-4 ${highlightClass}`}>
        <p className="text-textSecondary font-medium">
          {formatDeliveryDate(data?.projectedDeliveryDate)}
        </p>
      </td>
      <td className={`p-4 ${highlightClass}`}>
        <p className="text-textSecondary font-medium">
          ${data?.finalCharge || t('QuotingHub.SelectQuote.NA')} CAD
        </p>
      </td>
      <td className={`p-4 ${highlightClass}`}>
        {!hideBookOrderButton && (
          <ButtonCmp
            className="btn-outline-primary !p-0 !border-0 !shadow-none !bg-transparent !gap-0.5"
            onClick={() => BookOrder?.(data)}
          >
            {t('QuotingHub.SelectQuote.Book_Order')}
          </ButtonCmp>
        )}
      </td>
    </>
  );
};
export default SelectQuoteTableRow;
