import React from 'react';
import { useTranslation } from 'react-i18next';

import PageSectionLayout from '../../components/PageSectionLayout';

const Forbidden = () => {
  const { t } = useTranslation();

  return (
    <PageSectionLayout header={<></>}>
      <div>
        <div className="flex items-center">
          <h1 className="md:text-lg xxl:text-[28px] font-bold leading-none">
            403
          </h1>
          <span className="mx-3 text-grayText">{t('Common.Forbidden')}</span>
        </div>
        <p>{t('Common.Forbidden_Description')}</p>
      </div>
    </PageSectionLayout>
  );
};

export default Forbidden;
