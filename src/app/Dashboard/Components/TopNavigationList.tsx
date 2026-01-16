import React from 'react';

interface DashboardCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
}

const TopNavigationList: React.FC<DashboardCardProps> = ({
  icon,
  title,
  description,
  onClick,
}) => (
  <li
    onClick={onClick}
    className="flex-1 rounded-lg border border-utilityGray200 shadow-xs p-3 flex items-start gap-x-3 hover:shadow-md-custom cursor-pointer bg-white"
  >
    <div className="rounded-lg border border-utilityGray200 shadow-xs p-2.5">
      {icon}
    </div>
    <div className="flex-1 mt-0.5">
      <h6 className="text-primary text-sm font-semibold">{title}</h6>
      <p className="text-grayLight600 text-xs leading-[1.5] font-normal">
        {description}
      </p>
    </div>
  </li>
);

export default TopNavigationList;
