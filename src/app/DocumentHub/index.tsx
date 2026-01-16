import { File05 } from '@untitled-ui/icons-react/build/cjs';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import PageSectionLayout from 'src/components/PageSectionLayout';
import Header from 'src/components/PageSectionLayout/Header/Header';

import InvoiceListView from './InvoicesView';
import PodListView from './PodView';

const DocumentHub = () => {
  const { t } = useTranslation();

  const [activeTab, setActiveTab] = useState('invoices');
  const [tabsData, setTabsData] = useState<any[]>([]);
  const [isTabsLoading, setIsTabsLoading] = useState(false);

  // Initialize default tabs
  useEffect(() => {
    if (tabsData.length === 0) {
      setIsTabsLoading(true);
      const defaultTabs = [
        {
          value: 'invoices',
          name: t('DocumentHub.Invoice'),
          count: 9,
        },
        {
          value: 'pod',
          name: t('DocumentHub.POD'),
          count: 9,
        },
      ];

      setTabsData(defaultTabs);
      setIsTabsLoading(false);
    }
  }, [t]);

  const renderTabContent = (tab: string) => {
    switch (tab) {
      case 'invoices':
        return (
          <InvoiceListView
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            tabsData={tabsData}
            isTabsLoading={isTabsLoading}
          />
        );

      case 'pod':
        return (
          <PodListView
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            tabsData={tabsData}
            isTabsLoading={isTabsLoading}
          />
        );

      default:
        return (
          <InvoiceListView
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            tabsData={tabsData}
            isTabsLoading={isTabsLoading}
          />
        );
    }
  };

  return (
    <PageSectionLayout
      header={
        <Header
          title={t('DocumentHub.Document_Hub')}
          Icon={File05}
          isShowNotificationBox
        />
      }
    >
      {renderTabContent(activeTab)}
    </PageSectionLayout>
  );
};

export default DocumentHub;
