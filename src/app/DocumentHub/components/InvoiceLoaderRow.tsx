import React from 'react';

interface InvoiceLoaderRowProps {
  index?: number;
}

const InvoiceLoaderRow: React.FC<InvoiceLoaderRowProps> = () => (
  <>
    {/* File Name */}
    <td className="px-5 w-[210px] min-w-[210px] max-w-[210px]">
      <div className="items-center flex">
        <div className="text-xs font-medium max-w-32 custom-loading">
          <div className="text-grayLight900 font-medium leading-tight truncate custom-loading flex">
            Lorem Ipsum Lorem Ipsum
          </div>
        </div>
      </div>
    </td>

    {/* Status */}
    <td className="px-5 w-[170px] min-w-[170px] max-w-[170px]">
      <div className="items-center flex ">
        <div className="custom-loading flex rounded-md">Lorem Ipsum</div>
      </div>
    </td>

    {/* Order ID */}
    <td className="px-5 w-[182px] min-w-[182px] max-w-[182px]">
      <div className="items-center flex ">
        <div className="custom-loading flex">Lorem Ipsum Lorem </div>
      </div>
    </td>

    {/* Date Invoiced */}
    <td className="px-5 w-[185px] min-w-[185px] max-w-[185px]">
      <div className="items-center flex ">
        <div className="custom-loading flex">Lorem Ipsum Lorem</div>
      </div>
    </td>

    {/* Last Updated */}
    <td className="px-5 w-[185px] min-w-[185px] max-w-[185px]">
      <div className="items-center flex ">
        <div className="custom-loading flex">Lorem Ipsum Lorem</div>
      </div>
    </td>

    {/* Total Price */}
    <td className="px-5 w-[170px] min-w-[170px] max-w-[170px]">
      <div className="items-center flex ">
        <div className="custom-loading flex">Lorem Ipsum Lorem</div>
      </div>
    </td>

    {/* Payment Terms */}
    <td className="px-5 w-[170px] min-w-[170px] max-w-[170px]">
      <div className="items-center flex ">
        <div className="custom-loading flex">Lorem Ipsum Lorem</div>
      </div>
    </td>

    {/* Days Pending */}
    <td className="px-5 w-[150px] min-w-[150px] max-w-[150px]">
      <div className="items-center flex ">
        <div className="custom-loading flex">Lorem Ipsum Lorem</div>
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

export default InvoiceLoaderRow;
