import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Tooltip } from 'react-tippy';
import 'react-tippy/dist/tippy.css';
import {
  setTooltipGlobalOpen,
  setActionTooltipGlobalOpen,
  setActionDelayTimeout,
} from 'src/redux/basic.slice';
import { RootState } from 'src/redux/store';

interface IProps {
  message?: any;
  children: any;
  type?: 'light' | 'dark';
  parentClassName?: string;
  followCursor?: boolean;
  isOpenChildTopPosOnTop?: boolean;
  openOnHover?: boolean;
  childrenClassName?: string;
  tooltipPosition?: 'right' | 'center' | 'left';
  leftAlignOffset?: string;
  actionTooltipCustomClass?: string;
  onClick?: (event: React.MouseEvent) => void;
}

const ActionTooltip = ({
  message,
  children,
  type = 'dark',
  parentClassName = '',
  childrenClassName = '',
  isOpenChildTopPosOnTop,
  tooltipPosition = 'right',
  openOnHover = false,
  leftAlignOffset,
  actionTooltipCustomClass,
  onClick,
}: IProps) => {
  const tooltipRef = useRef<any>(null);
  const [topPos, setTopPos] = useState(0);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const actionTooltipGlobalOpen = useSelector(
    (state: RootState) => state.basic.actionTooltipGlobalOpen
  );
  const actionDelayTimeout = useSelector(
    (state: RootState) => state.basic.actionDelayTimeout
  );
  const dispatch = useDispatch();
  const localTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Cleanup timeouts on unmount
  useEffect(
    () => () => {
      if (localTimeoutRef.current) {
        clearTimeout(localTimeoutRef.current);
        localTimeoutRef.current = null;
      }

      if (actionDelayTimeout) {
        clearTimeout(actionDelayTimeout);
        dispatch(setActionDelayTimeout(null));
      }
    },
    []
  );

  useEffect(() => {
    const handleScroll = () => {
      if (tooltipOpen) {
        setTooltipOpen(false);
        dispatch(setActionTooltipGlobalOpen(false));
      }
    };

    const scrollableContainer = document.querySelector('.main__layout_section');
    scrollableContainer?.addEventListener('scroll', handleScroll);

    const allScrollableContainers =
      document.querySelectorAll('.overflow-x-auto');

    allScrollableContainers.forEach((element) => {
      element.addEventListener('scroll', handleScroll);
    });

    return () => {
      scrollableContainer?.removeEventListener('scroll', handleScroll);
      allScrollableContainers.forEach((element) => {
        element?.removeEventListener('scroll', handleScroll);
      });
    };
  }, [tooltipOpen, message, children, dispatch]);

  useEffect(() => {
    let handleOutsideClick: any;
    let handleEscapePress: any;

    if (tooltipOpen) {
      const tooltipChild = document.querySelector('.tooltipChild');

      handleOutsideClick = (event: any) => {
        if (tooltipChild && !tooltipChild?.contains(event.target)) {
          setTooltipOpen(false);
          dispatch(setActionTooltipGlobalOpen(false));
        }
      };

      handleEscapePress = (event: any) => {
        if (tooltipOpen && event.key === 'Escape') {
          setTooltipOpen(false);
          dispatch(setActionTooltipGlobalOpen(false));
        }
      };

      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('keydown', handleEscapePress);
    }

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscapePress);
    };
  }, [tooltipOpen]);

  // This function used to render floating tooltip on bottom instead of top
  const handleToggleTooltip = (e: any, newValue: boolean) => {
    // Clear any pending timeouts
    if (localTimeoutRef.current) {
      clearTimeout(localTimeoutRef.current);
      localTimeoutRef.current = null;
    }

    if (actionDelayTimeout) {
      clearTimeout(actionDelayTimeout);
      dispatch(setActionDelayTimeout(null));
    }

    if (newValue) {
      setTooltipOpen(false);
      dispatch(setActionTooltipGlobalOpen(false));
      dispatch(setTooltipGlobalOpen(false));

      const timeout = setTimeout(() => {
        dispatch(setActionDelayTimeout(null));
        const targetHeight =
          e.target.clientHeight && e.target.clientHeight !== 0
            ? e.target.clientHeight
            : 20;
        const extraPadding = 15;
        dispatch(setActionTooltipGlobalOpen(false));

        localTimeoutRef.current = setTimeout(() => {
          setTopPos(targetHeight + extraPadding);
          setTooltipOpen(newValue);
          dispatch(setActionTooltipGlobalOpen(true));
          dispatch(setTooltipGlobalOpen(false));
          localTimeoutRef.current = null;
        }, 0);
      }, 200);

      dispatch(setActionDelayTimeout(timeout));
    } else {
      dispatch(setActionTooltipGlobalOpen(false));

      localTimeoutRef.current = setTimeout(() => {
        setTooltipOpen(newValue);
        localTimeoutRef.current = null;
      }, 0);
    }
  };

  useEffect(() => {
    if (!actionTooltipGlobalOpen) {
      setTooltipOpen(false);
    }
  }, [actionTooltipGlobalOpen]);

  return (
    <>
      {/* @ts-ignore */}
      <Tooltip
        ref={tooltipRef}
        html={
          <div
            style={{
              ...(isOpenChildTopPosOnTop
                ? { bottom: '0px' }
                : { top: `${topPos}px` }),
              ...(tooltipPosition === 'right'
                ? { transform: 'translateX(-80%)' }
                : {}),
              ...(tooltipPosition === 'center'
                ? { transform: 'translateX(-50%)' }
                : {}),
              ...(tooltipPosition === 'left'
                ? { transform: 'translateX(-20%)' }
                : {}),
            }}
            className={`absolute left-1/2 transform shadow text-xs rounded-lg break-words px-[6px] py-[6px] cursor-pointer empty:hidden ${parentClassName} ${
              type === 'light'
                ? 'bg-white border border-borderPrimary'
                : 'bg-black border border-black text-grayLight '
            } ${actionTooltipCustomClass || ''} ${leftAlignOffset || ''}`}
          >
            {message}
          </div>
        }
        popperOptions={{
          modifiers: {
            addCustomClass: {
              enabled: true,
              fn: (data: any) => {
                data.instance.popper.classList.add('action-tooltip-custom');

                return data;
              },
            },
          },
        }}
        theme={type}
        duration={0}
        open={tooltipOpen}
        arrow={true}
        hideOnClick={false}
        trigger="manual"
      >
        <div
          className={`${childrenClassName} tooltipChild inline`}
          onClick={(e) => {
            if (!openOnHover) handleToggleTooltip(e, !tooltipOpen);

            if (onClick) {
              onClick(e);
            }
          }}
          onMouseEnter={(e) => {
            if (openOnHover) handleToggleTooltip(e, true);
          }}
          onMouseLeave={(e) => {
            if (openOnHover) handleToggleTooltip(e, false);
          }}
        >
          {children}
        </div>
      </Tooltip>
    </>
  );
};

export default ActionTooltip;
