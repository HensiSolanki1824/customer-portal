import React, { useRef } from 'react';
import { getShortName } from 'src/utils/CommonFunctions';

import icon from '../../assets/img/Avatar1.png';
import ImageWithFallback from '../ImageWithFallback';
import TruncateTextCmp from '../TruncateText';

interface ChatHeaderProps {
  userName?: string;
  userImage?: string;
  isOnline?: boolean;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({
  userName = 'Chat with Nour',
  userImage,
  isOnline = true,
}) => {
  const nameRef = useRef<HTMLHeadingElement>(null);

  return (
    <div className="px-4 py-2.5 border-b border-utilityGray200 flex-none">
      <div className="flex items-center gap-x-1.5">
        <TruncateTextCmp message={userName} refName={nameRef}>
          <h6
            className="text-textSecondary text-sm font-semibold table-title truncate"
            ref={nameRef}
          >
            {userName}
          </h6>
        </TruncateTextCmp>
        <div className="relative h-[24px] w-[24px]">
          {userImage ? (
            <ImageWithFallback
              src={userImage}
              alt={userName}
              className="table-profile-icn-circle-sm rounded-full"
            />
          ) : userName ? (
            <div className="table-profile-customer-circle-sm rounded-full">
              {getShortName(userName)}
            </div>
          ) : (
            <img
              src={icon}
              alt="chat"
              className="table-profile-icn-circle-sm rounded-full"
            />
          )}
          <p
            className={`w-1.5 h-1.5 rounded-full absolute top-0 right-0 ${
              process.env.REACT_APP_FORCE_ONLINE === 'true' || isOnline
                ? 'bg-successSecondary'
                : 'bg-grayLight600'
            }`}
          ></p>
        </div>
      </div>
    </div>
  );
};

export default ChatHeader;
