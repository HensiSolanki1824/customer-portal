import { DotsVertical } from '@untitled-ui/icons-react/build/cjs';
import React from 'react';

import ActionTooltip from '../ActionTooltip';

interface IOption {
  label: string;
  value: string;
}

interface IProps {
  handleActionType: (value: string) => () => void;
  options: IOption[];
  children?: React.ReactNode;
  headerContent?: React.ReactNode;
  headerContentClassName?: string;
  isLoading?: boolean;
}

const CardWithOptionsSkeleton = () => (
  <div className="rounded-lg border border-utilityGray200 bg-white shadow-xs px-3 py-4 gap-x-2 w-full animate-pulse">
    <div className="flex items-start justify-between gap-x-3 w-full">
      <div className="flex-1">
        <div className="h-5 bg-gray-200 rounded w-1/3 mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-2/3"></div>
      </div>
      <div className="w-4 h-4 bg-gray-200 rounded"></div>
    </div>
  </div>
);

const CardWithOptions = ({
  options,
  children,
  handleActionType,
  headerContent,
  headerContentClassName,
  isLoading = false,
}: IProps) => {
  if (isLoading) {
    return <CardWithOptionsSkeleton />;
  }

  return (
    <div className="rounded-lg border border-utilityGray200 bg-white shadow-xs px-3 py-4 gap-x-2 w-full">
      <div className="flex items-start justify-between gap-x-3 w-full">
        {headerContent && (
          <div className={`${headerContentClassName}`}>{headerContent}</div>
        )}
        <ActionTooltip
          message={
            <>
              <ul className="action-tooltip-select min-w-[200px] bg-white">
                {options.map((option) => (
                  <li
                    key={option.value}
                    className="action-tooltip-select-item"
                    onClick={handleActionType(option.value)}
                  >
                    <p className="action-tooltip-select-item-title">
                      {option.label}
                    </p>
                  </li>
                ))}
              </ul>
            </>
          }
          type="light"
          tooltipPosition="left"
          leftAlignOffset="!translate-x-0"
          actionTooltipCustomClass="action-tooltip-without-arrow"
        >
          <DotsVertical className="w-4 h-4 text-gray400 cursor-pointer" />
        </ActionTooltip>
      </div>
      {children && <div className="flex-1">{children}</div>}
    </div>
  );
};

export default CardWithOptions;
