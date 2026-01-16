import { Check } from '@untitled-ui/icons-react/build/cjs';
import React from 'react';
import ActionTooltip from 'src/components/ActionTooltip';

interface Option {
  value: string | number;
  label: string;
}

interface IProps {
  label: any;
  isOpenChildTopPosOnTopFalse?: boolean;
  selectBoxHeading?: boolean;
  selectBoxHeadingLabel?: string;
  actionTooltipSelectWrap?: string;
  selectTooltipPosition?: 'right' | 'center' | 'left';
  options?: Option[];
  selectedOptionValue?: any;
  onSelectOption?: (option: any) => void;
  isMenuClickedKeepsTooltipOpen?: boolean;
  setIsMenuClickedKeepsTooltipOpen?: (value: boolean) => void;
  isMultipleSelect?: boolean;
  selectTooltipChildrenClassName?: string;
  selectTooltipParentClassName?: string;
}

const SelectWithActionTooltip = ({
  label,
  isOpenChildTopPosOnTopFalse,
  actionTooltipSelectWrap,
  selectTooltipPosition,
  selectBoxHeading,
  selectBoxHeadingLabel,
  selectedOptionValue,
  options = [],
  onSelectOption,
  selectTooltipChildrenClassName,
  selectTooltipParentClassName,
  // isMenuClickedKeepsTooltipOpen = false,
  // setIsMenuClickedKeepsTooltipOpen = () => {},
  isMultipleSelect = false,
}: IProps) => {
  const tooltipItems = isMultipleSelect ? (
    <ul className={`action-tooltip-select ${actionTooltipSelectWrap}`}>
      {selectBoxHeading && (
        <>
          <li className="px-2 text-gray400 my-1.5 text-left">
            {selectBoxHeadingLabel}
          </li>
        </>
      )}

      {options.map((option, index) => (
        <li
          key={index}
          className="action-tooltip-select-item"
          onClick={() => {
            onSelectOption?.(option?.value);
          }}
        >
          <p className="action-tooltip-select-item-title">{option.label}</p>
          {selectedOptionValue?.includes(option.value) && (
            <Check className="w-3 h-3 text-primary flex-none" />
          )}
        </li>
      ))}
    </ul>
  ) : (
    <ul className={`action-tooltip-select ${actionTooltipSelectWrap}`}>
      {selectBoxHeading && (
        <>
          <li className="px-2 text-gray400 my-1.5 text-left">
            {selectBoxHeadingLabel}
          </li>
        </>
      )}

      {options.map((option, index) => (
        <li
          key={index}
          className="action-tooltip-select-item"
          onClick={() => {
            onSelectOption?.(option?.value);
          }}
        >
          <p className="action-tooltip-select-item-title">{option.label}</p>
          {selectedOptionValue === option.value && (
            <Check className="w-3 h-3 text-primary flex-none" />
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <ActionTooltip
        message={tooltipItems}
        // actionTooltipCustomClass="action-tooltip-without-arrow"
        isOpenChildTopPosOnTop={isOpenChildTopPosOnTopFalse ? false : true}
        type="light"
        parentClassName={`action-tooltip-select-wrap ${selectTooltipParentClassName}`}
        tooltipPosition={selectTooltipPosition}
        childrenClassName={selectTooltipChildrenClassName}
        // isMenuClickedKeepsTooltipOpen={isMenuClickedKeepsTooltipOpen}
        // setIsMenuClickedKeepsTooltipOpen={setIsMenuClickedKeepsTooltipOpen}
      >
        {label}
      </ActionTooltip>
    </>
  );
};

export default SelectWithActionTooltip;
