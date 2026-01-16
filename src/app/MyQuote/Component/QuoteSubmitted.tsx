import { PackagePlus } from '@untitled-ui/icons-react/build/cjs';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import ImageWithFallback from 'src/components/ImageWithFallback';
import TruncateTextCmp from 'src/components/TruncateText';
import { getShortName } from 'src/utils/CommonFunctions';

import checkIcon from '../../../assets/icons/CheckIcon.svg';
import icon from '../../../assets/img/Avatar1.png';

interface QuoteSubmittedProps {
  agentName?: string;
  agentImage?: string;
  agentInitials?: string;
  avgResponseTime?: string;
  isChangedByCustomer?: boolean;
}

const QuoteSubmitted: React.FC<QuoteSubmittedProps> = ({
  agentName = 'Olivia Rhye',
  agentImage,
  avgResponseTime = '6 Minutes',
  isChangedByCustomer = false,
}) => {
  const { t } = useTranslation();
  const nameRef = useRef<HTMLHeadingElement>(null);

  return (
    <div className="bg-gray25 shadow-sm rounded-xl border min-w-[150px] border-utilityGray200 flex flex-col">
      <div className="flex flex-row justify-between w-full px-5 py-5 gap-4">
        <div className="flex flex-col">
          <div
            className={`rounded-full flex items-center justify-center h-[48px] w-[48px] bg-gradient-to-b from-gray50 to-utilityGray500 text-grayLight900 mb-4 relative`}
          >
            <PackagePlus className="w-5 h-5 text-primary" />
            <img
              src={checkIcon}
              className="w-4 h-4 absolute bottom-[-1px] right-[-1px]"
            />
          </div>
          <div className="flex flex-col">
            <h6 className="text-grayLight900 text-sm font-semibold mb-1">
              {isChangedByCustomer
                ? 'Your Quote was Updated'
                : 'Your Quote was Submitted'}
            </h6>
            <p className="text-grayLight600 text-xs font-normal">
              {isChangedByCustomer
                ? "We're working on finding the best pricing options for your updated quote."
                : "We're working on finding the best pricing options for your quote."}
            </p>
          </div>
        </div>
        <div className="mt-auto rounded-xl border border-gray100 min-w-[300px] bg-white px-4 py-2 flex items-center">
          <div className="w-[calc(50%_-_24px)] flex items-center gap-1.5">
            <div className="flex-none profile-icon-wrap">
              {agentImage ? (
                <ImageWithFallback
                  src={agentImage}
                  className="table-profile-icn-circle-xl"
                  alt={agentName}
                />
              ) : agentName ? (
                <div className="table-profile-user-circle-xl">
                  {getShortName(agentName)}
                </div>
              ) : (
                <img src={icon} className="table-profile-icn-circle-xl" />
              )}
              <div className="active-dot !top-0 right-0"></div>
            </div>
            <TruncateTextCmp
              message={agentName}
              refName={nameRef}
              parentClassName="max-w-[140px]"
            >
              <h6
                className="text-utilityBlack900 text-[12px] font-medium truncate"
                ref={nameRef}
              >
                {agentName}
              </h6>
            </TruncateTextCmp>
          </div>
          <p className="bg-utilityGray200 h-6 w-px flex-none mx-6"></p>
          <div className="text-left w-[calc(50%_-_24px)]">
            <h6 className="text-grayLight600 text-[10px] font-normal leading-[14px] mb-0.5 text-nowrap">
              {t('QuotingHub.QuoteSubmitted.Avg_Response_Time')}
            </h6>
            <p className="text-grayLight900 text-[12px] font-medium">
              {avgResponseTime}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuoteSubmitted;
