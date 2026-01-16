import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import NotFoundUI from 'src/components/NotFoundUI';
import TableCmp from 'src/components/TableCmp';
import { getActiveQuotes } from 'src/services/QuoteService';
import WalToast from 'src/utils/WalToast';

import SelectQuoteTableRow from '../QuoteDetail/SelectQuoteTableRow';

import SelectQuoteLoaderRow from './SelectQuoteLoaderRow';

export interface QuoteData {
  id?: string | number;
  carrierName?: string;
  carrierLogo?: string;
  deliveryType?: 'fastest' | 'standard' | 'economy' | string;
  transitTime?: string;
  estimatedDelivery?: string;
  totalCost?: string;
  [key: string]: any;
}

interface SelectQuoteBlockProps {
  quoteId?: string | number;
  tableDataArr?: QuoteData[];
  onBookOrder?: (data?: QuoteData) => void;
  numberOfSkeletonRows?: number;
  isLoading?: boolean;
  isToBookStatus?: boolean;
}

const SELECT_QUOTE_HEAD_CELLS = [
  {
    id: 'carrierName',
    name: 'Carrier',
    rowClassName:
      'w-[120px] min-w-[120px] max-w-[120px] xxl:min-w-[160px] xxl:max-w-[160px] xxl:w-[160px]',
    sortable: false,
  },
  {
    id: 'deliveryType',
    name: 'Delivery',
    rowClassName:
      'w-[120px] min-w-[120px] max-w-[120px] xxl:min-w-[150px] xxl:max-w-[150px] xxl:w-[150px]',
    sortable: false,
  },
  {
    id: 'transitTime',
    name: 'Transit Time',
    rowClassName:
      'w-[120px] min-w-[120px] max-w-[120px] xxl:min-w-[160px] xxl:max-w-[160px] xxl:w-[160px]',
    sortable: false,
  },
  {
    id: 'estimatedDelivery',
    name: 'Estimated Delivery',
    rowClassName:
      'w-[150px] min-w-[150px] max-w-[150px] xxl:min-w-[170px] xxl:max-w-[170px] xxl:w-[170px]',
    sortable: false,
  },
  {
    id: 'totalCost',
    name: 'Total Cost',
    rowClassName:
      'w-[114px] min-w-[114px] max-w-[114px] xxl:min-w-[130px] xxl:max-w-[130px] xxl:w-[130px]',
    sortable: false,
  },
  {
    id: 'action',
    name: '',
    sortable: false,
    rowClassName: 'min-w-[100px] max-w-[100px] w-[100px]',
  },
];

const SelectQuoteBlock: React.FC<SelectQuoteBlockProps> = ({
  quoteId,
  tableDataArr,
  onBookOrder,
  numberOfSkeletonRows = 3,
  isLoading: externalIsLoading = false,
  isToBookStatus = false,
}) => {
  const { t } = useTranslation();
  const [quotes, setQuotes] = useState<QuoteData[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchActiveQuotes = async () => {
      if (!quoteId) {
        return;
      }

      setIsLoading(true);

      try {
        const response = await getActiveQuotes(Number(quoteId));

        if (response?.data) {
          const quotesData = Array.isArray(response.data?.activeQuote)
            ? response.data?.activeQuote
            : [];
          setQuotes(quotesData);
        }
      } catch (error: any) {
        console.error('Error fetching active quotes:', error);
        WalToast.error(
          error?.response?.data?.message ||
            'Failed to load quotes. Please try again.'
        );
        setQuotes([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchActiveQuotes();
  }, [quoteId]);

  // Use tableDataArr if provided (for backward compatibility), otherwise use fetched quotes
  const displayData = tableDataArr || quotes;
  const isDataLoading = externalIsLoading || isLoading;
  const hasData = displayData && displayData.length > 0;

  const headCells = useMemo(
    () =>
      SELECT_QUOTE_HEAD_CELLS.map((cell) => ({
        ...cell,
        name: cell.name,
      })),
    []
  );

  return (
    <div className="w-full bg-white rounded-xl border border-utilityGray200 flex justify-between flex-col flex-none overflow-hidden">
      <div className="table-top-header">
        <div className="table-left-wrap ">
          <div className={`table-title-wrap`}>
            <h5 className="text-textSecondary text-sm font-semibold table-title">
              {t('QuotingHub.SelectQuote.Title')}
            </h5>
          </div>
        </div>
      </div>
      <div className="">
        {!isDataLoading && !hasData ? (
          <NotFoundUI
            title={t('QuotingHub.SelectQuote.No_Quotes_Available')}
            desc={t('QuotingHub.SelectQuote.No_Quotes_Available')}
            containerClassName="min-h-[200px] py-8"
          />
        ) : (
          <div className="overflow-x-auto custom-scrollbar scrollbar-hide">
            <TableCmp
              headCells={headCells}
              tableDataArr={displayData}
              TableRowCmp={SelectQuoteTableRow}
              TableLoaderRowCmp={SelectQuoteLoaderRow}
              tableRowCmpProps={{
                BookOrder: onBookOrder,
                hideBookOrderButton: isToBookStatus,
                isHighlighted: isToBookStatus,
              }}
              isTableRowClickable={true}
              numberOfSkeletonRows={numberOfSkeletonRows}
              isTableDataLoading={isDataLoading}
              tableRowHeight="sm"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default SelectQuoteBlock;
