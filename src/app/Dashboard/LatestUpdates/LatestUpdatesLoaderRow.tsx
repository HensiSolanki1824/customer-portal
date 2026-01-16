import React from 'react';

const LatestUpdatesLoaderRow = () => (
  <>
    <td className="px-5 py-4 w-[20%] min-w-[250px] max-w-[250px]">
      <div className="flex items-center gap-3">
        <div className="table-profile-wrap">
          <div className="table-profile-customer-circle-xl rounded-md custom-loading">
            WA
          </div>
        </div>

        <h6 className="text-grayLight900 font-medium custom-loading">
          #WAL-TC3B-641
        </h6>
      </div>
    </td>
    <td className="px-5 py-4 w-[14%] min-w-[150px] max-w-[14%]">
      {/* ADD type success IF READ AND type primary IF UNREAD */}
      <div className="w-fit custom-loading">Unread</div>
    </td>
    <td className="px-5 py-4 w-[14%] min-w-[180px] max-w-[14%]">
      <span className="custom-loading">10 mins ago</span>
    </td>
    <td className="px-5 py-4 w-[14%] min-w-[150px] max-w-px">
      <p className="truncate custom-loading">Location Update</p>
    </td>
    <td className="px-5 py-4 w-[42%] min-w-[38%] max-w-px">
      <p className="truncate custom-loading">
        Pickup Confirmed of order #WAL-SHKL-45 is collected and ready for
        transit.
      </p>
    </td>
  </>
);

export default LatestUpdatesLoaderRow;
