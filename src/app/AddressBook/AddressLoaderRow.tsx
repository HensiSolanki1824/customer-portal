import React from 'react';

const AddressLoaderRow = () => (
  <div className="overflow-x-auto custom-scrollbar scrollbar-hide rounded-xl bg-white border border-utilityGray200 w-full flex-1">
    <div className="flex items-center gap-x-6 justify-between px-5 py-[18px] w-full">
      <div className="w-[170px] min-w-[170px] max-w-[170px] xlm:w-[180px] xlm:min-w-[180px] xlm:max-w-[180px] xxl:w-[190px] xxl:min-w-[190px] xxl:max-w-[190px]">
        <h6 className="text-gray500 text-[12px] leading-[18px] font-medium mb-1">
          Name
        </h6>
        <div className="overflow-hidden max-w-[280px] min-h-[22px]">
          <p className="text-textSecondary text-sm font-medium block max-w-[240px] truncate custom-loading">
            lorem ipsum dolor sit amet
          </p>
        </div>
      </div>
      <div className="w-[150px] min-w-[150px] max-w-[150px] xlm:w-[160px] xlm:min-w-[160px] xlm:max-w-[160px] xxl:w-[180px] xxl:min-w-[180px] xxl:max-w-[180px]">
        <h6 className="text-gray500 text-[12px] leading-[18px] font-medium mb-1">
          Address Type
        </h6>
        <div className="flex items-center gap-x-1 min-h-[22px]">
          <span className="text-[10px] leading-[20px]  custom-loading rounded-md">
            lorem ipsum dolor
          </span>
        </div>
      </div>
      <div className="w-[230px] min-w-[230px] max-w-[230px] xlm:w-[250px] xlm:min-w-[250px] xlm:max-w-[250px] xxl:w-[300px] xxl:min-w-[300px] xxl:max-w-[300px]">
        <h6 className="text-gray500 text-[12px] leading-[18px] font-medium mb-1">
          Address
        </h6>
        <div className="overflow-hidden block max-w-[280px] min-h-[22px]">
          <p className="text-textSecondary text-sm font-medium truncate block max-w-[280px] custom-loading">
            lorem ipsum dolor sit amet
          </p>
        </div>
      </div>
      <div className="w-[180px] min-w-[180px] max-w-[180px] xlm:w-[200px] xlm:min-w-[200px] xlm:max-w-[200px] xxl:w-[220px] xxl:min-w-[220px] xxl:max-w-[220px]">
        <h6 className="text-gray500 text-[12px] leading-[18px] font-medium mb-1">
          Contact Name
        </h6>
        <div className="overflow-hidden block max-w-[240px] min-h-[22px]">
          <p className="text-textSecondary text-sm font-medium truncate block max-w-[240px] custom-loading">
            lorem ipsum dolor sit amet
          </p>
        </div>
      </div>
      <div className="w-[150px] min-w-[150px] max-w-[150px] xlm:w-[160px] xlm:min-w-[160px] xlm:max-w-[160px] xxl:w-[170px] xxl:min-w-[170px] xxl:max-w-[170px]">
        <h6 className="text-gray500 text-[12px] leading-[18px] font-medium mb-1">
          Phone Number
        </h6>
        <div className="flex items-center flex-row gap-x-1.5 min-h-[22px] ">
          <p className="text-textSecondary text-sm font-medium text-nowrap custom-loading">
            lorem ipsum dolor sit amet
          </p>
        </div>
      </div>
      <div className="w-[90px] min-w-[90px] max-w-[90px] xxl:w-[105px] xxl:min-w-[105px] xxl:max-w-[105px]">
        <div className="flex items-center gap-x-2 justify-end min-h-[22px]">
          <p className="text-textSecondary text-sm font-medium text-nowrap custom-loading">
            lorem ip
          </p>
        </div>
      </div>
    </div>
  </div>
);

export default AddressLoaderRow;
