import { Bell02 } from '@untitled-ui/icons-react/build/cjs';
import React from 'react';
import { useTranslation } from 'react-i18next';
import BadgeCmp from 'src/components/BadgeCmp';
import CustomPagination from 'src/components/CustomPagination';
import NotFoundUI from 'src/components/NotFoundUI';
import SelectBox from 'src/components/SelectBox/SelectBox';
import TableCmp from 'src/components/TableCmp';

import icon from '../../../assets/img/fedex.png';
import icon2 from '../../../assets/img/polaris.png';
import icon3 from '../../../assets/img/tst-cf.png';

import LatestUpdatesLoaderRow from './LatestUpdatesLoaderRow';
import LatestUpdatesRow from './LatestUpdatesRow';

const recordsPerPageArray = [
  { label: '10', value: 10 },
  { label: '20', value: 20 },
  { label: '50', value: 50 },
];

const headCells = [
  {
    id: 'OrderID',
    name: 'Dashboard.LatestUpdates.Order_ID',
  },
  {
    id: 'status',
    name: 'Dashboard.LatestUpdates.Status',
  },
  {
    id: 'Time',
    name: 'Dashboard.LatestUpdates.Time',
  },
  {
    id: 'Activity',
    name: 'Dashboard.LatestUpdates.Activity',
  },
  {
    id: 'Description',
    name: 'Dashboard.LatestUpdates.Description',
  },
];

const latestUpdatesList = [
  {
    image: icon,
    OrderID: '#WAL-TC3B-641',
    status: 'Unread',
    Time: '10 mins ago',
    Activity: 'Location Update',
    Description:
      'Pickup Confirmed of order #WAL-SHKL-45 is collected and ready for transit.',
  },
  {
    image: icon2,
    OrderID: '#WAL-TC3B-641',
    status: 'Read',
    Time: '18 mins ago',
    Activity: 'New Claim',
    Description:
      'A new claim has been successfully added by Koray Okumas for order #WAL-JWRB-12 added by Koray Okumas',
  },
  {
    image: icon3,
    OrderID: '#WAL-TC3B-641',
    status: 'Unread',
    Time: '10 mins ago',
    Activity: 'Delivery',
    Description:
      'A new claim has been successfully added by Koray Okumas for order #WAL-JWRB-12 added by Koray Okumas',
  },
];

const LatestUpdates = () => {
  const { t } = useTranslation();

  return (
    <div className=" w-full bg-white rounded-xl shadow border border-utilityGray200">
      <div className="table-top-header ">
        <div className="table-left-wrap sm:w-auto w-full">
          <div className="table-title-wrap">
            <h5 className="table-title">
              {t('Dashboard.LatestUpdates.Title')}
            </h5>
            <BadgeCmp style="modern" type="primary">
              {t('Dashboard.LatestUpdates.Unread_Count', { count: 3 })}
            </BadgeCmp>
          </div>
        </div>
        <div className="table-recordsPerPage">
          <SelectBox
            name="recordsPerPageGroup"
            id="recordsPerPageGroup"
            className="form_control shadow"
            size="sm"
            options={recordsPerPageArray}
            onChangeFunc={() => {}}
            isSearchable={false}
            value={recordsPerPageArray[0]}
          />
        </div>
      </div>
      <div className="w-full flex flex-col ">
        <div className="overflow-x-auto custom-scrollbar scrollbar-hide">
          <TableCmp
            headCells={headCells.map((cell: any) => ({
              ...cell,
              name: t(cell.name),
            }))}
            tableDataArr={latestUpdatesList}
            TableLoaderRowCmp={LatestUpdatesLoaderRow}
            TableRowCmp={LatestUpdatesRow}
            numberOfSkeletonRows={5}
          />
        </div>
        {latestUpdatesList.length === 0 && (
          <NotFoundUI
            title={t('Dashboard.LatestUpdates.No_Updates_Title')}
            desc={t('Dashboard.LatestUpdates.No_Updates_Desc')}
            containerClassName="!h-auto !py-[76px] !my-0"
            iconSecondary={<Bell02 className="text-primary" />}
            iconClassName="!hidden"
            iconSecondaryClassName="!flex"
          />
        )}
        <CustomPagination
          recordsPerPage={10}
          totalRecords={100}
          currentPage={1}
          handlePagination={() => {}}
        />
      </div>
    </div>
  );
};

export default LatestUpdates;
