import React, { useEffect, useState } from 'react';
import BadgeCmp from 'src/components/BadgeCmp';
import {
  customFromNow,
  getBadgeTypeByMinutes,
} from 'src/utils/CommonFunctions';

interface IProps {
  badgeDate: string;
}

const TimerBadge = ({ badgeDate }: IProps) => {
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      forceUpdate((count) => count + 1);
    }, 100000);

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <BadgeCmp
        style="pill"
        mainClassName="rounded-md min-w-[65px] justify-center !px-1 !border-borderPrimary shadow !bg-white"
        type={getBadgeTypeByMinutes(badgeDate)?.type}
      >
        <p className={`mr-1.5 h-1.5 w-1.5 bg-current rounded-full`}></p>
        <span className="flex text-textSecondary">
          {customFromNow(badgeDate)}
        </span>
      </BadgeCmp>
    </>
  );
};

export default TimerBadge;
