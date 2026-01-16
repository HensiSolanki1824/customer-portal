import React from 'react';

const CustomerLoaderRow = () => (
  <>
    <td className="px-5 py-4 w-[240px] min-w-[240px] max-w-[240px]">
      <div className="flex items-center gap-2">
        <span className="truncate block max-w-[240px] text-grayLight900 font-semibold leading-[18px] custom-loading">
          lorem ipsum dolor sit amet
        </span>
      </div>
    </td>
    <td className="px-5 py-4 w-[200px] max-w-[200px] min-w-[200px]">
      <span className="custom-loading rounded-md">Lorem ipsum</span>
    </td>
    <td className="px-5 py-4 w-[210px] min-w-[210px] max-w-[210px]">
      <div className="custom-loading w-fit">Lorem ipsum dolor sit</div>
    </td>
    <td className="px-5 py-4 w-[200px] min-w-[200px] max-w-[200px]">
      <p className="custom-loading w-fit">Lorem ipsum dolor sit</p>
    </td>
    <td className="px-5 py-4 w-[170px] min-w-[170px] max-w-[170px]">
      <span className="custom-loading w-fit rounded-md">Lorem ipsum</span>
    </td>
    <td className="px-5 py-4 w-[84px] min-w-[84px] max-w-[84px]">
      <div className="items-center flex gap-2 flex-row justify-end">
        <span className="custom-loading w-fit">Lorem</span>
      </div>
    </td>
  </>
);

export default CustomerLoaderRow;
