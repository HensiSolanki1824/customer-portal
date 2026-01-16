import { CalendarCheck01 } from '@untitled-ui/icons-react/build/cjs';
import moment from 'moment';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import DateSelect from 'src/components/DateSelect/DateSelect';
import NotFoundUI from 'src/components/NotFoundUI';
import SelectBox from 'src/components/SelectBox/SelectBox';
import TabButton from 'src/components/TabButton';

import SlickSlider from './SlickSlider';

const UpcomingPickupDelivery = () => {
  const teamsList = [
    { label: 'Test Company', value: 'testCompany' },
    { label: 'Test Company 2', value: 'testCompany1' },
    { label: 'Test Company 2', value: 'testCompany2' },
  ];

  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('UpcomingPickups');
  const [selectedTeam, setSelectedTeam] = useState<any>(teamsList[0]);

  // Form data state
  const [formData, setFormData] = useState({
    date: moment().format('YYYY-MM-DD'),
  });

  // Handle date change
  const handleDateChange = (date: Date | null, field: string) => {
    if (date) {
      setFormData((prev) => ({
        ...prev,
        [field]: moment(date).format('YYYY-MM-DD'),
      }));
    }
  };

  const upcomingPickupDeliveryArr: any = [
    {
      value: 'UpcomingPickups',
      name: t('Dashboard.UpcomingPickupDelivery.Upcoming_Pickups'),
      isAllow: true,
    },
    {
      value: 'UpcomingDeliveries',
      name: t('Dashboard.UpcomingPickupDelivery.Upcoming_Deliveries'),
      isAllow: true,
    },
  ];

  return (
    <div className=" w-full bg-white rounded-xl shadow border border-utilityGray200 flex justify-between flex-col flex-1 overflow-hidden">
      <div className="table-top-header ">
        <div className="table-left-wrap sm:w-auto w-full">
          <div className="table-title-wrap">
            <TabButton
              tabArray={upcomingPickupDeliveryArr}
              tabParentClassName="!w-full"
              parentClassName="!bg-gray50 text-nowrap"
              className="rounded-md !text-gray500 !border-0 w-1/2 "
              activeClassName="!bg-white shadow-md active-tab [&>span]:text-textSecondary"
              isActive={activeTab}
              isTab={true}
              handleOnClick={(e: any) => {
                setActiveTab(e?.target?.dataset?.value);
              }}
            />
          </div>
        </div>
        <div className="flex gap-2">
          <DateSelect
            inputName="date"
            className="form_control"
            parentClassName="datepicker-w-auto one-month-datepicker sm:px-1.5 w-[180px]"
            placeholder="Date"
            dateFormat="dd/MM/yyyy"
            icon={<CalendarCheck01 className="h-5 w-5" />}
            minDate={moment().toDate()}
            selected={formData?.date ? moment(formData?.date).toDate() : null}
            value={
              formData?.date ? moment(formData?.date).format('DD/MM/YYYY') : ''
            }
            errorText={''}
            onChangeFunc={(event) => {
              const target = event?.target as HTMLInputElement;

              if (target?.value) {
                const date = moment(target.value, 'DD/MM/YYYY').toDate();
                handleDateChange(date, 'date');
              }
            }}
          />
        </div>
        <div className="table-selectbox">
          <SelectBox
            name="teamListGroup"
            id="teamListGroup"
            className="form_control"
            placeholder={t('Dashboard.UpcomingPickupDelivery.All_Teams')}
            options={teamsList}
            onChangeFunc={(value) => {
              if (value) {
                setSelectedTeam(value);
              } else {
                setSelectedTeam('');
              }
            }}
            value={selectedTeam}
          />
        </div>
      </div>
      {activeTab === 'UpcomingPickups' && (
        <>
          <div className="p-5 bg-gray50 hidden">
            <NotFoundUI
              EmptyStateWithCleanSlate
              EmptyStateCircleRingCommonClass="hidden"
              title={t('Dashboard.UpcomingPickupDelivery.Clean_Slate_Title')}
              desc={t('Dashboard.UpcomingPickupDelivery.No_Orders_Pickup')}
              containerClassName="!h-auto !my-[23px] min-h-[222px]"
            />
          </div>
          <div className="px-5">
            <SlickSlider itemCount={10} />
          </div>
        </>
      )}
      {activeTab === 'UpcomingDeliveries' && (
        <div className="p-5 bg-gray50">
          <NotFoundUI
            EmptyStateWithCleanSlate
            EmptyStateCircleRingCommonClass="hidden"
            title={t('Dashboard.UpcomingPickupDelivery.Clean_Slate_Title')}
            desc={t('Dashboard.UpcomingPickupDelivery.No_Orders_Delivery')}
            containerClassName="!h-auto !my-[23px] min-h-[222px]"
          />
        </div>
      )}
    </div>
  );
};
export default UpcomingPickupDelivery;
