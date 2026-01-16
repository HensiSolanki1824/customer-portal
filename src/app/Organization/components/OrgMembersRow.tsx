import { Edit01, Trash01 } from '@untitled-ui/icons-react/build/cjs';
import moment from 'moment';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import BadgeCmp from 'src/components/BadgeCmp';
import TooltipCmp from 'src/components/TooltipCmp';
import TruncateTextCmp from 'src/components/TruncateText';
import { DATE_FORMAT, USER_ROLE } from 'src/constants/common';
import {
  capitalizeFirstLetter,
  getShortName,
  onError,
} from 'src/utils/CommonFunctions';

interface IProps {
  data: any;
  handleActionType: (action: any, mode?: any, team?: any) => () => void;
  resentEmailInvitation: any;
  currentUser: any;
}

const MemberRow = ({ data, handleActionType, currentUser }: IProps) => {
  const { t } = useTranslation();
  const teamMemberNameRef = useRef<HTMLHeadingElement>(null);
  const emailRef = useRef<HTMLSpanElement>(null);

  const getUserAccountTypeColor = (accountType: string) => {
    if (accountType === USER_ROLE.ADMIN) {
      return 'success';
    } else if (accountType === USER_ROLE.USER) {
      return 'info';
    }
  };

  const image = data?.imageUrl ? data?.imageUrl + data?.image : data?.image;

  return (
    <>
      <td
        className="px-5 py-4 w-[240px] min-w-[240px] max-w-[240px]"
        onClick={handleActionType('team_management', 'view_profile', data)}
      >
        <div className="flex items-center">
          <div className="table-profile-wrap notification-mark-wrap">
            {image ? (
              <img
                className="table-profile-icn-circle-sm"
                src={image}
                alt={data?.name || `userImgAlt`}
                title={data?.name || `userImg`}
                onError={onError}
              />
            ) : (
              <div className="table-profile-customer-circle-sm">
                {getShortName(
                  (data?.firstName &&
                    data?.lastName &&
                    `${data?.firstName} ${data?.lastName}`) ||
                    data?.email
                )}
              </div>
            )}

            {data?.hasUnreadNotification ? (
              <span className={`notification-dot`}></span>
            ) : (
              ''
            )}
          </div>
          <div className="ml-2 truncate">
            <TruncateTextCmp
              refName={teamMemberNameRef}
              tooltipType="action"
              message={`${
                (data?.firstName &&
                  data?.lastName &&
                  `${data?.firstName} ${data?.lastName}`) ||
                data?.email
              }`}
            >
              <h6
                className="text-grayLight900 text-[12px] leading-[18px] block font-medium truncate max-w-[200px]"
                ref={teamMemberNameRef}
              >{`${
                (data?.firstName &&
                  data?.lastName &&
                  `${data?.firstName} ${data?.lastName}`) ||
                data?.email
              }`}</h6>
            </TruncateTextCmp>
          </div>
        </div>
      </td>
      <td className="px-5 py-4 w-[200px] max-w-[200px] min-w-[200px]">
        <div className="flex">
          {data?.role ? (
            <BadgeCmp
              style="modern"
              type={getUserAccountTypeColor(data?.role?.toUpperCase())}
              mainClassName="me-2"
            >
              {capitalizeFirstLetter(data?.role?.toLowerCase())}
            </BadgeCmp>
          ) : (
            <span className="text-grayLight600 text-[12px] leading-[18px] block font-normal truncate">
              -
            </span>
          )}
        </div>
      </td>
      <td className="px-5 py-4 w-[210px] min-w-[210px] max-w-[210px]">
        <TruncateTextCmp
          refName={emailRef}
          tooltipType="action"
          message={data?.email || '-'}
        >
          <span
            ref={emailRef}
            className="text-grayLight600 text-[12px] leading-[18px] block font-normal truncate max-w-[200px]"
          >
            {data?.email ? data?.email : '-'}
          </span>
        </TruncateTextCmp>
      </td>
      <td className="px-5 py-4 w-[200px] min-w-[200px] max-w-[200px]">
        <span>
          {data.lastLoginAt
            ? moment(data.lastLoginAt).format(DATE_FORMAT)
            : '-'}
        </span>
      </td>
      <td className="px-5 py-4 w-[170px] min-w-[170px] max-w-[170px]">
        {data?.isActive ? (
          <BadgeCmp style="modern" type="success">
            Active
          </BadgeCmp>
        ) : (
          <BadgeCmp style="modern" type="warning">
            Pending
          </BadgeCmp>
        )}
      </td>
      <td className="px-5 py-4 w-[84px] min-w-[84px] max-w-[84px]">
        {!(data?.id === currentUser?.id) && (
          <div className="items-center flex gap-2 flex-row justify-end">
            <TooltipCmp message={t('Common.Edit')}>
              <Edit01
                className="w-4 h-4 relative text-grayLight600 mt-[2px] cursor-pointer"
                onClick={handleActionType('team', 'member-update', data)}
              />
            </TooltipCmp>
            <TooltipCmp message={t('Common.Delete')}>
              <Trash01
                className="w-4 h-4 relative text-grayLight600 cursor-pointer"
                onClick={handleActionType('team', 'member-delete', data)}
              />
            </TooltipCmp>
          </div>
        )}
      </td>
    </>
  );
};

export default MemberRow;
