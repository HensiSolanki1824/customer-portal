import React from 'react';

const OrderLoaderRow = () => (
  <>
    <td className="px-5 py-4 min-w-48 w-48">
      <div className="flex items-center">
        <div className="table-profile-user-circle-xl custom-loading">J D</div>
        <div className="pl-3 text-xs font-medium max-w-32">
          <h6 className="text-grayLight900 font-medium leading-tight truncate flex gap-1 custom-loading">
            <span className="inline-block max-w-32 truncate">
              XXXXX XXXXXXXX
            </span>
          </h6>
          <p className="text-grayLight600 font-normal leading-tight truncate custom-loading">
            # WAL-TEST-123
          </p>
        </div>
      </div>
    </td>
    <td className="px-5 py-4 min-w-[125px] max-w-[125px] w-[125px] ">
      <span className="custom-loading rounded-md">Lorem Ipsum</span>
    </td>
    <td className="px-5 py-4 max-w-40 min-w-40 w-40">
      <div className="!block truncate max-w-32 custom-loading">
        Unicon Concrete Specialties Ltd
      </div>
    </td>
    <td className="px-5 py-4 max-w-40 min-w-40 w-40 ">
      <div>
        <p className="flex custom-loading">
          <span className="text-gray500 font-normal">From:&nbsp;</span>
          <span className="font-medium truncate max-w-[130px]">
            Etobicoke, ON, Canada
          </span>
        </p>
      </div>
      <div className="max-w-90">
        <p className="flex custom-loading">
          <span className="text-gray500 font-normal">To:&nbsp;</span>
          <span className="font-medium truncate max-w-[130px]">
            {' '}
            Still water, OK 74078, USA
          </span>
        </p>
      </div>
    </td>
    <td className="px-5 py-4 min-w-52 w-52 max-w-52">
      <span className="custom-loading">
        Dec 23<sup>rd</sup> - 2024, 06:43 PM
      </span>
    </td>
    <td className="px-5 py-4 font-normal min-w-36 w-36 max-w-36 ">
      <span className="custom-loading">$ 1234.22</span>
    </td>
    <td className="px-5 py-4 font-normal  min-w-36 w-36 max-w-36 ">
      <span className="custom-loading">$ 134542.22</span>
    </td>
    <td className="px-5 py-4 font-normal min-w-32 max-w-32 w-32">
      <div className="flex gap-1 custom-loading">10.10%</div>
    </td>
    <td className="px-5 py-4 font-semibold min-w-36 max-w-36 w-36">
      <span className="custom-loading">$ 95.26 CAD</span>
    </td>
  </>
);

export default OrderLoaderRow;
