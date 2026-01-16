import React, { useRef } from 'react';
import BadgeCmp from 'src/components/BadgeCmp';
import TruncateTextCmp from 'src/components/TruncateText';

const LatestUpdatesRow = ({ data }: { data: any }) => {
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const activityDescriptionRef = useRef<HTMLParagraphElement>(null);

  return (
    <>
      <td className="px-5 py-4 w-[20%] min-w-[250px] max-w-[250px]">
        <div className="flex items-center gap-3">
          <div className="table-profile-wrap notification-mark-wrap">
            <img
              src={data?.image}
              className="table-profile-icn-circle-xl rounded-md"
            />
            <span className={`notification-dot notification-dot-square`}></span>
          </div>

          <h6 className="text-grayLight900 font-medium">{data.OrderID}</h6>
        </div>
      </td>
      <td className="px-5 py-4 w-[14%] min-w-[150px] max-w-[14%]">
        {/* ADD type success IF READ AND type primary IF UNREAD */}
        <BadgeCmp style="modern" type="success">
          {data.status}
        </BadgeCmp>
      </td>
      <td className="px-5 py-4 w-[14%] min-w-[180px] max-w-[14%]">
        <span>{data.Time}</span>
      </td>
      <td className="px-5 py-4 w-[14%] min-w-[150px] max-w-px">
        <TruncateTextCmp
          refName={activityDescriptionRef}
          message={data.Description}
          tooltipType="action"
        >
          <p className="truncate" ref={activityDescriptionRef}>
            {data.Activity}
          </p>
        </TruncateTextCmp>
      </td>
      <td className="px-5 py-4 w-[42%] min-w-[38%] max-w-px">
        <TruncateTextCmp
          refName={descriptionRef}
          message={data.Description}
          tooltipType="action"
        >
          <p className="truncate" ref={descriptionRef}>
            {data.Description}{' '}
            <span className="text-primary">&nbsp;#WAL-JWRB-12</span>
          </p>
        </TruncateTextCmp>
      </td>
    </>
  );
};

export default LatestUpdatesRow;
