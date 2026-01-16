import { File05, Mark, Plus } from '@untitled-ui/icons-react/build/cjs';
import moment from 'moment';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import PageSectionLayout from 'src/components/PageSectionLayout';
import Header from 'src/components/PageSectionLayout/Header/Header';
import { PATH } from 'src/constants/path';
import { ROUTES } from 'src/constants/routes';
import { type RootState } from 'src/redux/store';

import AccountSetupStatus from './AccountSetupStatus';
import TopNavigationList from './Components/TopNavigationList';
import LatestUpdates from './LatestUpdates';
import UpcomingPickupDelivery from './UpcomingPickupDelivery';

const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
moment.tz.setDefault(browserTimezone);

const Dashboard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const currentUser = useSelector((state: RootState) => state.auth.currentUser);

  const dashboardCards = [
    {
      icon: <Plus className="w-5 h-5 text-textSecondary" />,
      title: t('Dashboard.Create_New_Quote'),
      description: t('Dashboard.Create_New_Quote_Desc'),
      onClick: () => navigate(PATH.ADD_NEW_QUOTE),
    },
    {
      icon: <Mark className="w-5 h-5 text-textSecondary" />,
      title: t('Dashboard.Track_My_Shipments'),
      description: t('Dashboard.Track_My_Shipments_Desc'),
      onClick: () => navigate(ROUTES.RADAR),
    },
    {
      icon: <File05 className="w-5 h-5 text-textSecondary" />,
      title: t('Dashboard.My_Documents'),
      description: t('Dashboard.My_Documents_Desc'),
      onClick: () => navigate(ROUTES.DOCUMENTATION_HUB),
    },
  ];

  return (
    <>
      <PageSectionLayout
        header={
          <Header
            title={
              <>
                {t('Dashboard.Welcome_Back')},{' '}
                <span className="text-gray500">
                  {currentUser?.firstName || t('Dashboard.User')}
                </span>
              </>
            }
            isShowNotificationBox
          />
        }
      >
        <ul className="flex flex-wrap gap-4">
          {dashboardCards.map((card, index) => (
            <TopNavigationList
              key={index}
              icon={card.icon}
              title={card.title}
              description={card.description}
              onClick={card.onClick}
            />
          ))}
        </ul>
        <AccountSetupStatus />
        <UpcomingPickupDelivery />
        <LatestUpdates />
      </PageSectionLayout>
    </>
  );
};

export default Dashboard;
