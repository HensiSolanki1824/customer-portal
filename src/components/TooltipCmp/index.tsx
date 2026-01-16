import 'react-tippy/dist/tippy.css';
import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Tooltip } from 'react-tippy';
import {
  setActionTooltipGlobalOpen,
  setTooltipGlobalOpen,
} from 'src/redux/basic.slice';

interface IProps {
  message?: any;
  children: any;
  type?: 'light' | 'dark';
  openOnClick?: boolean;
  parentClassName?: string;
  isUseChildTopPos?: boolean;
  followCursor?: boolean;
  isOpenChildTopPosOnTop?: boolean;
  childrenClassName?: string;
  isArrow?: boolean;
  TooltipCustomClass?: string;
  style?: React.CSSProperties;
}

const TooltipCmp = ({
  message,
  children,
  type = 'dark',
  openOnClick,
  parentClassName = '',
  childrenClassName = '',
  isUseChildTopPos,
  isOpenChildTopPosOnTop,
  followCursor,
  isArrow = true,
  TooltipCustomClass = '',
  style,
}: IProps) => {
  const dispatch = useDispatch();
  const uiState = useSelector((state: any) => state.MobileView);
  const tooltipRef = useRef<any>(null);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  // const [delayTimeout, setDelayTimeout] = useState<NodeJS.Timeout | null | any>(
  //   null
  // );
  const [delayCloseTimeout, setDelayCloseTimeout] =
    useState<NodeJS.Timeout | null>(null);
  const { tooltipGlobalOpen } = useSelector((state: any) => state.basic);
  const [topPos, setTopPos] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (tooltipOpen || tooltipGlobalOpen) {
        setTooltipOpen(false);
        dispatch(setTooltipGlobalOpen(false));
      }
    };

    const scrollableContainer = document.querySelector('.main__layout_section');
    scrollableContainer?.addEventListener('scroll', handleScroll);

    const allScrollableContainers =
      document.querySelectorAll('.overflow-x-auto');

    allScrollableContainers.forEach((element) => {
      element.addEventListener('scroll', handleScroll);
    });

    const allScrollableYContainers =
      document.querySelectorAll('.overflow-y-auto');

    allScrollableYContainers.forEach((element) => {
      element.addEventListener('scroll', handleScroll);
    });

    return () => {
      scrollableContainer?.removeEventListener('scroll', handleScroll);
      allScrollableContainers.forEach((element) => {
        element?.removeEventListener('scroll', handleScroll);
      });
      allScrollableYContainers.forEach((element) => {
        element.removeEventListener('scroll', handleScroll);
      });
    };
  }, [tooltipOpen, tooltipGlobalOpen, message, children, dispatch]);

  const delayTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Cleanup all timeouts on unmount
  useEffect(
    () => () => {
      if (delayTimeoutRef.current) {
        clearTimeout(delayTimeoutRef.current);
        delayTimeoutRef.current = null;
      }

      if (delayCloseTimeout) {
        clearTimeout(delayCloseTimeout);
      }
    },
    [delayCloseTimeout]
  );

  // This function used to render floating tooltip on bottom instead of top
  const handleToggleTooltip = (e: any) => {
    const targetHeight =
      e.target.clientHeight && e.target.clientHeight !== 0
        ? e.target.clientHeight
        : 20;
    const extraPadding = 15;
    setTopPos(targetHeight + extraPadding);
    setTooltipOpen((prev: any) => !prev);
    dispatch(setActionTooltipGlobalOpen(false));
  };

  const handleMouseEnter = () => {
    if (delayTimeoutRef.current) {
      clearTimeout(delayTimeoutRef.current);
      delayTimeoutRef.current = null;
    }

    delayTimeoutRef.current = setTimeout(() => {
      setTooltipOpen(true);
      dispatch(setTooltipGlobalOpen(true));
      dispatch(setActionTooltipGlobalOpen(false));
      delayTimeoutRef.current = null;
    }, 200);
  };

  const handleMouseLeave = () => {
    if (delayTimeoutRef.current) {
      clearTimeout(delayTimeoutRef.current);
      delayTimeoutRef.current = null;
    }

    dispatch(setTooltipGlobalOpen(false));
    setTooltipOpen(false);
  };

  useEffect(() => {
    if (!uiState.isMobile && !isUseChildTopPos) {
      return;
    }

    if (tooltipGlobalOpen) {
      return;
    }

    if (delayCloseTimeout) {
      clearTimeout(delayCloseTimeout);
    }

    const timeout = setTimeout(() => {
      setTooltipOpen(false);
      dispatch(setTooltipGlobalOpen(false));
    }, 300);

    setDelayCloseTimeout(timeout);

    return () => {
      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, [tooltipGlobalOpen, dispatch, delayCloseTimeout]);

  return (
    <>
      {/* @ts-ignore */}
      <Tooltip
        ref={tooltipRef}
        style={style}
        popperOptions={{
          modifiers: {
            addCustomClass: {
              enabled: true,
              fn: (data: any) => {
                if (TooltipCustomClass) {
                  data.instance.popper.classList.add(TooltipCustomClass);
                }

                return data;
              },
            },
          },
        }}
        html={
          <div
            style={
              isUseChildTopPos
                ? isOpenChildTopPosOnTop
                  ? { bottom: `0px` }
                  : { top: `${topPos}px` }
                : {}
            }
            className={`${
              isUseChildTopPos
                ? 'absolute left-1/2 transform -translate-x-[80%]'
                : ''
            } shadow text-xs rounded-lg break-words px-[6px] py-[6px] cursor-pointer empty:hidden ${parentClassName} ${
              type === 'light'
                ? 'bg-white border border-white text-grayLight900 shadow-md'
                : 'bg-[#0C111B] border border-[#0C111B] text-grayLight '
            }`}
          >
            {message}
          </div>
        }
        followCursor={!openOnClick && followCursor}
        theme={type}
        duration={0}
        open={message ? tooltipOpen : false}
        arrow={isArrow}
        onShown={() => {
          setTooltipOpen(true);
          dispatch(setTooltipGlobalOpen(true));
          dispatch(setActionTooltipGlobalOpen(false));
        }}
        onHidden={() => {
          setTooltipOpen(false);
          dispatch(setTooltipGlobalOpen(false));
        }}
        hideOnClick={false}
        delay={200}
        trigger={`${
          uiState.isMobile ? 'manual' : openOnClick ? 'click' : 'mouseenter'
        }`}
      >
        <div
          className={`${childrenClassName} inline`}
          onClick={openOnClick ? handleToggleTooltip : undefined}
          onMouseEnter={openOnClick ? () => false : handleMouseEnter}
          onMouseLeave={openOnClick ? () => false : handleMouseLeave}
        >
          {children}
        </div>
      </Tooltip>
    </>
  );
};

export default TooltipCmp;
