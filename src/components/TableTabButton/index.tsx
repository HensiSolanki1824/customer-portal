import { ChevronDown } from '@untitled-ui/icons-react/build/cjs';
import React, { useEffect, useRef, useState } from 'react';
import BadgeCmp from 'src/components/BadgeCmp';
import TooltipCmp from 'src/components/TooltipCmp';
import { onError } from 'src/utils/CommonFunctions';

import OutsideClickHandler from '../OutsideClickHandler';

import { TabButtonProps } from './TableTabButton.interface';

const TableTabButton = ({
  tabArray,
  isTooltip,
  isActive,
  handleOnClick,
  className,
  activeClassName,
  parentClassName,
  tabTextClass,
  isTabBadgeStylePill,
  disabledClassName = '',
  tabParentClassName,
  isLoading,
  isTabDataInClick = false,
  isShowAction = false,
  viewActions = [],
  handleOutSideClick = undefined,
  isSkeletonLoading = false,
  skeletonCount = 4,
}: TabButtonProps) => {
  const handleActionClick = (action: any) => (e: any) => {
    e.stopPropagation();
    action?.onClick();
  };

  const triggerRef = useRef<HTMLDivElement>(null);
  const [dropdownPosition, setDropdownPosition] = useState<{
    left: number;
    top: number;
  } | null>(null);

  useEffect(() => {
    const updatePosition = () => {
      if (isShowAction && triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        setDropdownPosition({
          left: rect.left,
          top: rect.bottom + 12,
        });
      } else {
        setDropdownPosition(null);
      }
    };

    // Small delay to ensure ref is assigned to the correct element
    const timer = setTimeout(() => {
      updatePosition();
    }, 10);

    // Update position on scroll
    const handleScroll = () => {
      if (isShowAction && triggerRef.current) {
        updatePosition();
      }
    };

    if (isShowAction) {
      window.addEventListener('scroll', handleScroll, true);
    }

    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [isShowAction, isActive]);

  const handleConditionalOutsideClick = (event?: any) => {
    if (
      triggerRef.current &&
      triggerRef.current.contains(event?.target as Node)
    ) {
      return;
    }

    if (handleOutSideClick && typeof handleOutSideClick === 'function') {
      handleOutSideClick();
    }
  };

  return (
    <>
      <div className={`relative ${tabParentClassName}`}>
        <div
          className={`flex items-center gap-x-2 w-fit custom-scrollbar gap-1 ${parentClassName} `}
        >
          {tabArray.map((tab: any, index: number) =>
            isTooltip ? (
              <TooltipCmp
                key={index}
                message={tab.tooltipValue}
                childrenClassName={`${className} cursor-pointer text-xs font-semibold text-center ${
                  isActive === tab.value
                    ? activeClassName ?? 'bg-white shadow-sm text-textSecondary'
                    : 'bg-white text-textSecondary '
                } ${
                  tab.disabled
                    ? `opacity-50 pointer-events-none ${
                        disabledClassName || ''
                      }`
                    : ''
                }`}
              >
                <div
                  data-value={tab.value}
                  data-disabled={tab.disabled ? 'true' : 'false'}
                  onClick={handleOnClick}
                  data-test-id={tab.name}
                  className={`flex items-center justify-center `}
                >
                  {tab.image && (
                    <img
                      data-value={tab.value}
                      className="rounded border border-utilityGray200 w-5 h-5 flex-none"
                      onError={onError}
                      src={tab.image}
                    />
                  )}

                  {tab.icon && (
                    <span
                      data-value={tab.value}
                      className="pointer-events-none"
                    >
                      {tab.icon}
                    </span>
                  )}
                  <span data-value={tab.value} className={`${tabTextClass}`}>
                    {tab.name}
                  </span>
                </div>
              </TooltipCmp>
            ) : (
              <div
                key={index}
                className={`${className} relative cursor-pointer px-4 py-[5px] text-textSecondary text-xs leading-[1.5] font-semibold rounded-lg hover:bg-utilityGray100 ${
                  isLoading ? 'custom-loading' : ''
                } ${
                  isActive === tab.value
                    ? activeClassName ?? 'bg-utilityGray200'
                    : 'bg-white'
                } `}
                data-value={tab.value}
                data-disabled={tab.disabled ? 'true' : 'false'}
                onClick={isTabDataInClick ? handleOnClick(tab) : handleOnClick}
                data-test-id={tab.name}
                ref={
                  isShowAction &&
                  isActive === tab.value &&
                  viewActions.length > 0
                    ? triggerRef
                    : null
                }
              >
                {tab.image && (
                  <img
                    data-value={tab.value}
                    className="rounded border border-utilityGray200 w-5 h-5 flex-none"
                    onError={onError}
                    src={tab.image}
                  />
                )}

                {tab.icon && (
                  <span data-value={tab.value} className="pointer-events-none">
                    {tab.icon}
                  </span>
                )}
                <div className="flex items-center gap-x-1.5">
                  <span data-value={tab.value} className={`${tabTextClass}`}>
                    {tab.name}
                  </span>
                  {tab?.count && tab?.count > 0 && tab?.value !== 'All' ? (
                    <BadgeCmp
                      // style="modern"
                      style={`${isTabBadgeStylePill ? 'pill' : 'modern'}`}
                      type="gray"
                      isHidePillDot
                      dataValue={tab.value}
                      mainClassName="bg-white !py-px !px-[5px]"
                    >
                      {tab?.count}
                    </BadgeCmp>
                  ) : (
                    ''
                  )}
                  {isActive === tab.value && tab?.isIconShow && (
                    <ChevronDown className="w-4 h-4 flex-none" />
                  )}
                </div>
              </div>
            )
          )}
          {isSkeletonLoading && (
            <>
              {[...Array(skeletonCount)].map((_, index) => (
                <div
                  key={`skeleton-${index}`}
                  className="h-7 w-20 bg-utilityGray200 rounded-lg animate-pulse"
                />
              ))}
            </>
          )}
        </div>
        {isShowAction &&
          viewActions.length > 0 &&
          dropdownPosition &&
          tabArray.find((tab: any) => tab.value === isActive) && (
            <OutsideClickHandler onOutsideClick={handleConditionalOutsideClick}>
              <ul
                className="rounded-[10px] border border-borderprimary bg-white p-1.5 w-[151px] shadow-lg"
                style={{
                  position: 'fixed',
                  left: `${dropdownPosition.left}px`,
                  top: `${dropdownPosition.top}px`,
                  zIndex: 9999,
                }}
              >
                {viewActions.map((action, idx) => {
                  const IconComponent = action.icon;

                  return (
                    <li
                      key={idx}
                      className={`p-2 rounded-md bg-white hover:bg-gray50 flex items-center gap-x-2 ${
                        idx > 0 ? 'group' : ''
                      }`}
                      onClick={handleActionClick(action)}
                    >
                      <IconComponent className="w-4 h-4 flex-none text-gray500" />
                      <p className="text-textSecondary text-xs leading-[1.5] font-medium group-hover:text-grayLight900">
                        {action.label}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </OutsideClickHandler>
          )}
      </div>
    </>
  );
};

export default TableTabButton;
