import React from 'react';

interface PodLoaderRowProps {
  index?: number;
}

const PodLoaderRow: React.FC<PodLoaderRowProps> = () => (
  <>
    {/* File Name */}
    <td className="px-5 w-[240px] min-w-[240px] max-w-[240px]">
      <div className="flex items-center ">
        <div className="text-xs font-medium max-w-32 custom-loading">
          <div className="text-grayLight900 font-medium leading-tight truncate skeleton-loading flex">
            Lorem Ipsum lorem ipsum
          </div>
        </div>
      </div>
    </td>

    {/* Order ID */}
    <td className="px-5 w-[200px] min-w-[200px] max-w-[200px]">
      <div className="items-center flex">
        <div className="custom-loading flex">Lorem Ipsum lorem ipsum</div>
      </div>
    </td>

    {/* Date uploaded */}
    <td className="px-5 w-[200px] min-w-[200px] max-w-[200px]">
      <div className="items-center flex">
        <div className="custom-loading flex">Lorem Ipsum lorem ipsum</div>
      </div>
    </td>

    {/* Actions */}
    <td className="px-5 w-[50px] min-w-[50px] max-w-[50px]">
      <div className="items-center flex gap-3 justify-end">
        <div className="custom-loading flex">Lorem</div>
      </div>
    </td>
  </>
);

export default PodLoaderRow;
