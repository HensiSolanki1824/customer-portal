import React from 'react';
import check from 'src/assets/img/double-check.svg';
import BadgeCmp from 'src/components/BadgeCmp';
import ButtonCmp from 'src/components/ButtonCmp';
import CommonModal from 'src/components/CommonModal';
import CustomPagination from 'src/components/CustomPagination';
import NotFoundUI from 'src/components/NotFoundUI';
import { getShortName } from 'src/utils/CommonFunctions';

import NotificationSkeletonLoader from './skeletons/NotificationSkeletonLoader';

interface NotificationProps {
  filterArr?: Array<{ value: string; name: string }>;
  params: any;
  handleOnTabButtonClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  isLoading: boolean;
  numberOfSkeletonRows?: number;
  notifications: Array<any>;
  handleNotificationClick: (notification: any) => void;
  handleNotificationStatus: any;
  totals: number;
  setParams: React.Dispatch<React.SetStateAction<any>>;
  notFoundTitle: string;
  notFoundDesc: string;
  setNotFoundTitlec?: React.Dispatch<React.SetStateAction<any>>;
  handleClose: () => void;
}

const NotificationCmp = ({
  // filterArr,
  params,
  // handleOnTabButtonClick,
  isLoading,
  numberOfSkeletonRows = 5,
  notifications,
  handleNotificationClick,
  handleNotificationStatus,
  totals,
  setParams,
  notFoundTitle,
  notFoundDesc,
  handleClose,
}: NotificationProps) => {
  const handlePagination = (page: number) => {
    setParams((old: any) => ({ ...old, page }));
  };

  return (
    <>
      <CommonModal
        title={
          <div>
            Notifications
            <BadgeCmp style="modern" type="primary" mainClassName="ml-1.5">
              2 Unread
            </BadgeCmp>
          </div>
        }
        size={'sm:w-[460px] w-[90%] min-h-[50vh] mb-auto mr-[12px] mt-[52px]'}
        handleClose={handleClose}
        modalParentClass="!justify-end notification-modal"
        modalHeaderTextClass="!gap-x-1.5"
        modalClassName="flex flex-col"
      >
        <ul className="flex-1 flex flex-col overflow-x-auto custom-scrollbar-v2 my-2">
          {isLoading &&
            Array(numberOfSkeletonRows)
              .fill(null)
              .map((_, index) => <NotificationSkeletonLoader key={index} />)}

          {notifications &&
            notifications.length > 0 &&
            notifications.map((notification: any) => (
              <li
                className=" bg-white cursor-pointer px-6 py-4"
                key={notification.id}
                onClick={() => handleNotificationClick(notification)}
              >
                <div className="flex gap-x-4 relative items-center">
                  <div className="profile-icon-wrap">
                    {notification.image ? (
                      <img
                        src={notification.imageUrl + notification.image}
                        className="table-profile-icn-circle-xl w-[48px] h-[48px] min-w-[48px] min-h-[48px]"
                      />
                    ) : (
                      <label className="table-profile-customer-circle-xl w-[48px] h-[48px] min-w-[48px] min-h-[48px]">
                        {getShortName(
                          `${notification.notifier_first_name} ${notification.notifier_last_name}`
                        )}
                      </label>
                    )}
                    <p className="active-dot border-[1.5px] border-white bg-primary500 w-[12px] h-[12px] min-w-[12px] min-h-[12px] rounded-full"></p>
                  </div>

                  <div className="flex flex-col">
                    <div className="flex gap-x-1 flex-row items-center">
                      <span className="text-grayLight900 font-medium truncate max-w-[150px] text-[14px] leading-[20px]">
                        Lana Steiner
                      </span>
                      <span className="text-grayLight600 text-[12px] leading-[18px] font-normal">
                        2 mins ago
                      </span>
                    </div>
                    <div className="text-grayLight600 text-[12px] leading-[18px] font-normal">
                      <p className="text-[12px] leading-[18px] font-normal text-grayLight600 text-wrap ">
                        Invited{' '}
                        <span className="text-primary700 font-medium text-[12px] leading-[18px]">
                          Alisa Hester
                        </span>{' '}
                        to the team
                      </p>
                    </div>
                    <div className="flex gap-x-1 absolute top-0 right-0">
                      {notification.isNew ? (
                        <p className="bg-successSecondary w-2 h-2 rounded-full flex-none"></p>
                      ) : (
                        ''
                      )}
                    </div>
                  </div>
                </div>
              </li>
            ))}
        </ul>
        {!isLoading && notifications && notifications.length === 0 && (
          <NotFoundUI
            title={notFoundTitle}
            desc={notFoundDesc}
            containerClassName="flex-1"
            testId="wal-Claims-dataNotFoundText"
          />
        )}
        <div className="p-4 flex justify-between border-t border-utilityGray200 sticky bg-white bottom-0">
          <ButtonCmp
            className="btn_secondary_black"
            icon={<img src={check} />}
            onClick={() => {
              if (notifications.length > 0) handleNotificationStatus(false);
            }}
            disabled={notifications && notifications.length == 0}
          >
            Mark as all read
          </ButtonCmp>
          <CustomPagination
            recordsPerPage={params.limit}
            totalRecords={totals}
            currentPage={params.page}
            handlePagination={handlePagination}
            parentClassName="border-t-0 !p-0 !w-auto"
            isShowPageDetail={false}
          />
        </div>
      </CommonModal>
    </>
  );
};

export default NotificationCmp;
