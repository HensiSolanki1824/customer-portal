import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { RootState } from 'src/redux/store';

// Sanitize HTML to prevent XSS attacks
const sanitizeHtml = (html: string) =>
  html?.replace(/<[^>]+(on\w+|script|style)[^>]*>/gi, '') || '';

const TermsAndConditions: React.FC = () => {
  const { t } = useTranslation();
  const { currentUser } = useSelector((state: RootState) => state.auth);

  const appearanceData = currentUser?.appearanceData;

  const generalConditionsContent = useMemo(() => {
    const userLanguage = currentUser?.language?.toLowerCase() || 'en';

    if (userLanguage === 'fr' && appearanceData?.generalConditionsFrench) {
      return appearanceData.generalConditionsFrench;
    }

    return appearanceData?.generalConditionsEnglish || '';
  }, [currentUser?.language, appearanceData]);

  const sanitizedContent = useMemo(
    () => sanitizeHtml(generalConditionsContent),
    [generalConditionsContent]
  );

  if (!sanitizedContent) {
    return null;
  }

  return (
    <div className="rounded-xl border bg-white border-utilityGray200 overflow-hidden flex-none shadow-xs">
      <h6 className="border-b border-utilityGray200 px-3 bg-gray25 py-2 text-grayLight900 text-sm font-semibold">
        {t('QuotingHub.TermsAndConditions.Title')}
      </h6>
      <div className="px-3 py-3 bg-white">
        <div
          className="text-grayLight600 font-normal text-[12px] leading-[18px] terms-content"
          dangerouslySetInnerHTML={{ __html: sanitizedContent }}
        />
      </div>
    </div>
  );
};

export default TermsAndConditions;
