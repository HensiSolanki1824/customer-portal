import React from 'react';

const NewOrderLoaderRow = () => (
  <>
    {/* User Column */}
    <td className="!pr-2 min-w-[11rem] w-[11rem] max-w-[11rem]">
      <div className="flex items-center">
        <div className="text-xs font-medium truncate custom-loading">
          <div className="text-grayLight900 font-medium leading-[1.5] truncate">
            Lorem Ipsum dolor
          </div>
        </div>
      </div>
    </td>

    {/* Status Column */}
    <td className="min-w-[125px] max-w-[125px] w-[125px]">
      <span className="custom-loading rounded-md">Lorem Ipsum</span>
    </td>

    {/* Type/Customer Column */}
    <td className="min-w-[115px] max-w-[115px] w-[115px]">
      <div className="truncate custom-loading">Unicon Concrete</div>
    </td>

    {/* From Address Column */}
    <td className="xxl:max-w-[170px] xxl:w-[170px] xxl:min-w-[170px] w-40 max-w-40 min-w-40">
      <p className="flex ">
        <span className="font-medium truncate max-w-[150px] custom-loading">
          Etobicoke, ON
        </span>
      </p>
    </td>

    {/* To Address Column */}
    <td className="xxl:max-w-[170px] xxl:w-[170px] xxl:min-w-[170px] w-40 max-w-40 min-w-40">
      <p className="flex custom-loading">
        <span className="font-medium truncate max-w-[150px]">
          Still water, OK
        </span>
      </p>
    </td>

    {/* Created Date Column */}
    <td className="min-w-[165px] w-[165px] max-w-[165px]">
      <span className="custom-loading">
        Dec 23<sup>rd</sup>, 06:43 PM
      </span>
    </td>

    {/* Handling Unit Column */}
    <td className="min-w-[155px] w-[155px] max-w-[155px]">
      <span className="custom-loading">Lorem Ipsum</span>
    </td>

    {/* Total Weight Column */}
    <td className="min-w-[155px] w-[155px] max-w-[155px]">
      <span className="custom-loading">Lorem Ipsum</span>
    </td>

    {/* Total Cost Column */}
    <td className="min-w-[140px] w-[140px] max-w-[140px]">
      <span className="custom-loading">Lorem Ipssum</span>
    </td>
  </>
);

export default NewOrderLoaderRow;
