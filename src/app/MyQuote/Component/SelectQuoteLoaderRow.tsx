import React from 'react';

const SelectQuoteLoaderRow = () => (
  <>
    <td className="p-4 w-[120px] min-w-[120px] max-w-[120px] xxl:min-w-[160px] xxl:max-w-[160px] xxl:w-[160px]">
      <div className="flex items-center gap-x-2">
        <div className="flex-none">
          <div className="table-profile-user-circle-sm rounded-md custom-loading">
            CA
          </div>
        </div>
        <div className="custom-loading rounded-md max-w-[120px]">
          Lorem Ipsum
        </div>
      </div>
    </td>
    <td className="p-4 w-[120px] min-w-[120px] max-w-[120px] xxl:min-w-[150px] xxl:max-w-[150px] xxl:w-[150px]">
      <div className="custom-loading rounded-md w-fit">Lorem Ipsum</div>
    </td>
    <td className="p-4 w-[120px] min-w-[120px] max-w-[120px] xxl:min-w-[160px] xxl:max-w-[160px] xxl:w-[160px]">
      <p className="text-textSecondary font-medium custom-loading">
        Lorem Ipsum
      </p>
    </td>
    <td className="p-4 w-[150px] min-w-[150px] max-w-[150px] xxl:min-w-[170px] xxl:max-w-[170px] xxl:w-[170px]">
      <p className="text-textSecondary font-medium custom-loading">
        Lorem Ipsum
      </p>
    </td>
    <td className="p-4 w-[114px] min-w-[114px] max-w-[114px] xxl:min-w-[130px] xxl:max-w-[130px] xxl:w-[130px]">
      <p className="text-textSecondary font-medium custom-loading">
        Lorem Ipsum
      </p>
    </td>
    <td className="p-4 min-w-[100px] max-w-[100px] w-[100px]">
      <div className="custom-loading w-fit">Lorem Ipsum</div>
    </td>
  </>
);

export default SelectQuoteLoaderRow;
