import React, { useEffect, useState } from 'react';
import ActionTooltip from 'src/components/ActionTooltip';
import TooltipCmp from 'src/components/TooltipCmp';

interface IProps {
  message: string;
  refName: React.RefObject<HTMLElement | null>;
  tooltipType?: 'action' | 'default';
  children?: React.ReactNode;
  parentClassName?: string;
  onClick?: () => void;
  truncateTextParentClassName?: string;
  type?: 'dark' | 'light';
}

const TruncateTextCmp = ({
  message,
  type,
  refName,
  children,
  truncateTextParentClassName = '',
  tooltipType = 'default',
  parentClassName = 'max-w-[400px] w-max',
  onClick,
}: IProps) => {
  const [isMessageTruncated, setIsMessageTruncated] = useState(false);

  const checkTruncation = () => {
    if (refName.current) {
      const isHorizontallyTruncated =
        refName.current.scrollWidth > refName.current.clientWidth;
      const isVerticallyTruncated =
        refName.current.scrollHeight > refName.current.clientHeight;
      setIsMessageTruncated(isHorizontallyTruncated || isVerticallyTruncated);
    }
  };

  useEffect(() => {
    checkTruncation();
    window.addEventListener('resize', checkTruncation);

    const resizeObserver = new ResizeObserver(checkTruncation);
    if (refName.current) resizeObserver.observe(refName.current);

    return () => {
      window.removeEventListener('resize', checkTruncation);
      resizeObserver.disconnect();
    };
  }, [message, refName]);

  return (
    <div className={`overflow-hidden ${truncateTextParentClassName}`}>
      {isMessageTruncated ? (
        tooltipType === 'action' ? (
          <ActionTooltip
            parentClassName={parentClassName}
            isOpenChildTopPosOnTop={true}
            openOnHover={true}
            tooltipPosition="center"
            message={message}
            onClick={onClick}
          >
            {children}
          </ActionTooltip>
        ) : (
          <TooltipCmp
            message={message}
            type={type}
            parentClassName={parentClassName}
          >
            {children}
          </TooltipCmp>
        )
      ) : (
        children
      )}
    </div>
  );
};

export default TruncateTextCmp;
