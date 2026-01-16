import React from 'react';
import avatar from 'src/assets/img/Avatar1.png';

const NotificationSkeletonLoader = () => (
  <li className=" bg-white cursor-pointer px-6 py-4">
    <div className="flex gap-x-4 relative items-center">
      <div className="profile-icon-wrap">
        <img
          src={avatar}
          className="table-profile-icn-circle-xl w-[48px] h-[48px] min-w-[48px] min-h-[48px]"
        />
        <p className="active-dot border-[1.5px] border-white bg-primary500 w-[12px] h-[12px] min-w-[12px] min-h-[12px] rounded-full"></p>
      </div>

      <div className="flex flex-col">
        <div className="flex gap-x-1 flex-row items-center">
          <span className="text-grayLight900 font-medium truncate max-w-[150px] text-[14px] leading-[20px] custom-loading">
            Lana Steiner
          </span>
          <span className="text-grayLight600 text-[12px] leading-[18px] font-normal custom-loading">
            2 mins ago
          </span>
        </div>
        <div className="text-grayLight600 text-[12px] leading-[18px] font-normal">
          <p className="text-[12px] leading-[18px] font-normal text-grayLight600 text-wrap custom-loading">
            Invited{' '}
            <span className="text-primary700 font-medium text-[12px] leading-[18px]">
              Alisa Hester
            </span>{' '}
            to the team
          </p>
        </div>
        <div className="flex gap-x-1 absolute top-0 right-0">
          <p className="bg-successSecondary w-2 h-2 rounded-full flex-none custom-loading"></p>
        </div>
      </div>
    </div>
  </li>
);

export default NotificationSkeletonLoader;
