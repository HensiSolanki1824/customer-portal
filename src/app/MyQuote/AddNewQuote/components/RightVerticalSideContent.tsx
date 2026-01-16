import { DotsVertical } from '@untitled-ui/icons-react/build/cjs';
import React from 'react';
import ActionTooltip from 'src/components/ActionTooltip';

const RightVerticalSideContent = ({
  content,
}: {
  content: {
    label: string;
    onclick: () => void;
  }[];
}) => {
  const tooltipItems = (
    <ul className="action-tooltip-select min-w-[200px]">
      {content.map((item) => (
        <li
          className="action-tooltip-select-item"
          onClick={item.onclick}
          key={item.label}
        >
          <p className="action-tooltip-select-item-title"> {item.label}</p>
        </li>
      ))}
    </ul>
  );

  return (
    <div
      className={`flex flex-wrap sm:flex-row flex-col md:justify-end lg:gap-4 gap-3 flex-none md:w-auto w-full`}
    >
      <ActionTooltip message={tooltipItems} type="light" tooltipPosition="left">
        <DotsVertical className="w-4 h-4 text-gray400" />
      </ActionTooltip>
    </div>
  );
};

export default RightVerticalSideContent;
