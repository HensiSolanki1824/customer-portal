import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import TableCmp from 'src/components/TableCmp';
import TruncateTextCmp from 'src/components/TruncateText';

const tableDataArr = [
  {
    id: 1,
    title: 'Location Update',
    description: (
      <>
        Pickup Confirmed of order
        <span className="text-primary">#WAL-SHKL-45</span>&nbsp;is collected and
        ready for transit.
      </>
    ),
    lastLoginAt: '10 mins ago',
  },
  {
    id: 2,
    title: 'New Claim',
    description: (
      <>
        A new claim has been successfully added by Koray Okumas for order&nbsp;
        <span className="text-primary">#WAL-JWRB-12</span>&nbsp;added by Koray
        Okumas
      </>
    ),
    lastLoginAt: '18 mins ago',
  },
  {
    id: 3,
    title: 'Delivery',
    description: (
      <>
        Pickup Confirmed of order&nbsp;
        <span className="text-primary">#WAL-SHKL-45</span>&nbsp;is collected and
        ready for transit.
      </>
    ),
    lastLoginAt: '20 mins ago',
  },
  {
    id: 4,
    title: 'New Claim',
    description: (
      <>
        Leg2 (#WAL-SHKL-45-B) has updated its location to
        <span className="text-primary">Etobicoke, ON, Canada</span>
      </>
    ),
    lastLoginAt: '22 mins ago',
  },
];

const OrderLatestUpdatesTableRow = ({ data }: { data: any }) => {
  const descriptionRef = useRef<HTMLParagraphElement>(null);

  return (
    <>
      <td className="px-5 py-4 min-w-[200px] w-[15%] max-w-[15%]">
        <p className="h-[32px] flex items-center">{data.title}</p>
      </td>
      <td className="px-5 py-4 min-w-[250px] w-[78%] max-w-px">
        <TruncateTextCmp
          message={data.description}
          refName={descriptionRef}
          tooltipType="action"
        >
          <p className="text-textSecondary truncate" ref={descriptionRef}>
            {data.description}
          </p>
        </TruncateTextCmp>
      </td>
      <td className="px-5 py-4 min-w-[150px] w-[7%] max-w-[7%]">
        {data.lastLoginAt}
      </td>
    </>
  );
};

const LatestUpdatesTab = () => {
  const { t } = useTranslation();

  const headCells = [
    {
      id: 'title',
      name: t('LatestUpdates.Activity'),
      sortable: true,
    },
    {
      id: 'role',
      name: t('LatestUpdates.Description'),
      sortable: true,
    },
    {
      id: 'lastLoginAt',
      name: t('LatestUpdates.Time'),
      sortable: true,
    },
  ];

  return (
    <div className="bg-gray25 rounded-lg">
      <div className="w-full bg-white rounded-xl shadow border border-utilityGray200 flex justify-between flex-col overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar scrollbar-hide table-without-pagination">
          <TableCmp
            headCells={headCells}
            tableDataArr={tableDataArr}
            TableRowCmp={OrderLatestUpdatesTableRow}
            isTableDataLoading={false}
            numberOfSkeletonRows={1}
            tableHeaderClass="!bg-utilityGray100"
          />
        </div>
      </div>
    </div>
  );
};

export default LatestUpdatesTab;
