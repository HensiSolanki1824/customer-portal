import { Copy05 } from '@untitled-ui/icons-react/build/cjs';
import { debounce } from 'lodash';
import React, { useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import ImageWithFallback from 'src/components/ImageWithFallback';
import PhoneNumberDisplay from 'src/components/PhoneNumberDisplay';
import TruncateTextCmp from 'src/components/TruncateText';
import { getShortName } from 'src/utils/CommonFunctions';
import WalToast from 'src/utils/WalToast';

import Loginlogo from '../../../assets/img/logo2.svg';

interface LeftSideDetailsProps {
  isMainUser?: boolean;
  currentUser?: any;
}

const LeftSideDetails: React.FC<LeftSideDetailsProps> = ({ currentUser }) => {
  const { t } = useTranslation();
  const accountExecutiveNameRef = useRef<HTMLHeadingElement>(null);
  const emailNameRef = useRef<HTMLParagraphElement>(null);
  const supportEmailNameRef = useRef<HTMLParagraphElement>(null);

  console.log('currentUser', currentUser);

  const copyDebounce = useCallback(
    debounce((copyQuote: string) => {
      navigator.clipboard.writeText(copyQuote);
      WalToast.copy(t('Common.Copied_to_clipboard'), '', 'copy-msg');
    }, 0),
    []
  );

  return (
    <div className="w-[430px] px-1 py-5 rounded-[20px] bg-gray50 h-full ">
      <ul className="px-5 space-y-6 h-full overflow-auto custom-scrollbar-v2 bg-inherit flex flex-col">
        <li className="border-b border-utilityGray200 [&:nth-last-child(2)]:border-b-0 pb-6 [&:nth-last-child(2)]:pb-0 flex items-center gap-x-2.5 bg-inherit sticky top-0">
          <div
            className={`rounded border border-utilityGray200 bg-gray50 inline-block px-1.5 pt-[12px] pb-[9px] w-fit`}
          >
            <img src={Loginlogo} alt="logo-dark" className="" />
          </div>
          <div>
            <h6 className="text-utilityBlack600 text-lg font-semibold">
              {t('SetupAccount.LeftSideDetails.Company_Name')}
            </h6>
            <p className="text-gray500 text-sm font-medium">
              {t('SetupAccount.LeftSideDetails.Customer_Portal')}
            </p>
          </div>
        </li>
        <li className="border-b border-utilityGray200 [&:nth-last-child(2)]:border-b-0 pb-6 [&:nth-last-child(2)]:pb-0 space-y-4">
          <div className="space-y-1">
            <h6 className="text-textSecondary text-sm font-semibold">
              {t('SetupAccount.LeftSideDetails.Account_Executive')}
            </h6>
            <p className="text-textSecondary text-xs font-normal">
              {t('SetupAccount.LeftSideDetails.Account_Executive_Description')}
            </p>
          </div>
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-x-3 flex-none max-w-[50%]">
              <div className="flex-none">
                {currentUser?.salesRep?.image ? (
                  <ImageWithFallback
                    src={`${currentUser?.salesRep?.image}`}
                    className="table-profile-icn-circle-xl"
                    alt={`${currentUser?.salesRep?.salesrepname}`}
                    title={`${currentUser?.salesRep?.salesrepname}`}
                  />
                ) : (
                  <div className="table-profile-user-circle-xl">
                    {getShortName(`${currentUser?.salesRep?.salesrepname}`)}
                  </div>
                )}
              </div>
              <TruncateTextCmp
                refName={accountExecutiveNameRef}
                tooltipType="action"
                message={currentUser?.salesRep?.salesrepemail}
              >
                <h6
                  className="text-grayLight900 text-sm font-medium truncate"
                  ref={accountExecutiveNameRef}
                >
                  {currentUser?.salesRep?.salesrepname}
                </h6>
              </TruncateTextCmp>
            </div>
            <p className="bg-gray400 h-6 w-px flex-none"></p>
            <div className="space-y-1 overflow-hidden">
              {currentUser?.salesRep?.phone && (
                <p className="text-grayLight900 text-sm font-medium">
                  <PhoneNumberDisplay
                    phoneNumber={currentUser?.salesRep?.phone}
                    className="text-grayLight900 text-sm font-medium"
                  />
                </p>
              )}
              <TruncateTextCmp
                refName={emailNameRef}
                tooltipType="action"
                message={currentUser?.salesRep?.salesrepemail}
              >
                <p
                  className="text-grayLight900 text-sm font-medium truncate"
                  ref={emailNameRef}
                >
                  <a
                    href={`mailto:${currentUser?.salesRep?.salesrepemail}`}
                    className="truncate"
                  >
                    {currentUser?.salesRep?.salesrepemail}
                  </a>
                </p>
              </TruncateTextCmp>
            </div>
          </div>
        </li>
        {currentUser?.customerMaster?.website && (
          <li className="border-b border-utilityGray200 [&:nth-last-child(2)]:border-b-0 pb-6 [&:nth-last-child(2)]:pb-0 space-y-4">
            <div className="space-y-1">
              <h6 className="text-textSecondary text-sm font-semibold">
                {t('SetupAccount.LeftSideDetails.Our_Website')}
              </h6>
              <p className="text-textSecondary text-xs font-normal">
                {t('SetupAccount.LeftSideDetails.Our_Website_Description')}
              </p>
            </div>

            <p className="text-grayLight900 text-sm font-medium">
              <a href={`${currentUser?.customerMaster?.website}`}>
                {currentUser?.customerMaster?.website}
              </a>
            </p>
          </li>
        )}
        {currentUser?.customerMaster?.phone && (
          <li className="border-b border-utilityGray200 [&:nth-last-child(2)]:border-b-0 pb-6 [&:nth-last-child(2)]:pb-0 space-y-4">
            <div className="space-y-1">
              <h6 className="text-textSecondary text-sm font-semibold">
                {t('SetupAccount.LeftSideDetails.Contact_Support')}
              </h6>
              <p className="text-textSecondary text-xs font-normal">
                {t('SetupAccount.LeftSideDetails.Contact_Support_Description')}
              </p>
            </div>

            <p className="text-grayLight900 text-sm font-medium">
              <PhoneNumberDisplay
                phoneNumber={currentUser?.customerMaster?.phone}
                className="text-grayLight900 text-sm font-medium"
              />
            </p>
          </li>
        )}
        {currentUser?.customerMaster?.email && (
          <li className="border-b border-utilityGray200 [&:nth-last-child(2)]:border-b-0 pb-6 [&:nth-last-child(2)]:pb-0 space-y-4">
            <div className="space-y-1">
              <h6 className="text-textSecondary text-sm font-semibold">
                {t('SetupAccount.LeftSideDetails.Email_Support')}
              </h6>
              <p className="text-textSecondary text-xs font-normal">
                {t('SetupAccount.LeftSideDetails.Email_Support_Description')}
              </p>
            </div>

            <p className="text-grayLight900 text-sm font-medium flex items-center gap-x-1">
              <TruncateTextCmp
                refName={supportEmailNameRef}
                tooltipType="action"
                message={currentUser?.customerMaster?.email}
              >
                <p className="truncate" ref={supportEmailNameRef}>
                  <a
                    href={`mailto:${currentUser?.customerMaster?.email}`}
                    className="truncate"
                  >
                    {currentUser?.customerMaster?.email}
                  </a>
                </p>
              </TruncateTextCmp>
              <div>
                <Copy05
                  className="w-4 h-4 text-primary cursor-pointer"
                  onClick={() => {
                    copyDebounce(currentUser?.customerMaster?.email || '');
                  }}
                />
              </div>
            </p>
          </li>
        )}
        <li className="border-b border-utilityGray200 [&:nth-last-child(2)]:border-b-0 pb-6 [&:nth-last-child(2)]:pb-0 space-y-4 flex-1">
          <div className="space-y-1">
            <h6 className="text-textSecondary text-sm font-semibold">
              {t('SetupAccount.LeftSideDetails.Our_Address')}
            </h6>
            <p className="text-textSecondary text-xs font-normal">
              {t('SetupAccount.LeftSideDetails.Our_Address_Description')}
            </p>
          </div>

          <p className="text-grayLight900 text-sm font-medium flex items-center gap-x-1">
            {currentUser?.customerMaster?.address1 ? (
              <>{currentUser.customerMaster.address1}</>
            ) : currentUser?.customerMaster?.address2 ? (
              <>{currentUser.customerMaster.address2}</>
            ) : (
              <>
                {currentUser?.customerMaster?.city},{' '}
                {currentUser?.customerMaster?.state}{' '}
                {currentUser?.customerMaster?.postal}
              </>
            )}
          </p>
        </li>
      </ul>
    </div>
  );
};

export default LeftSideDetails;
