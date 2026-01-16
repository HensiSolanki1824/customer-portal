import React from 'react';
import InputText from 'src/components/InputText/InputText';
// import TabButton from 'src/components/TabButton';

const QuoteDetailLoading = () => (
  // let tabArray = [
  //   {
  //     value: 'general',
  //     name: 'General',
  //   },
  //   {
  //     value: 'contacts',
  //     name: 'Contacts',
  //   },
  //   {
  //     value: 'spot_quote_email',
  //     name: 'Spot Quote Email',
  //   },
  // ];

  <>
    <div className="space-y-1.5 !mt-0">
      <h6 className="text-grayLight900 text-xs font-medium">Quote Details</h6>
      <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25 flex flex-wrap gap-x-2 custom-loading">
        <>
          <InputText
            label="Service Type"
            labelClassName="form_label mb-1.5 block"
            parentClassName="flex-1"
          />
          <InputText
            label="Service Type"
            labelClassName="form_label mb-1.5 block"
            parentClassName="flex-1"
          />
        </>
      </div>
    </div>

    <div className="space-y-1.5">
      <h6 className="text-grayLight900 text-xs font-medium">Equipment Types</h6>
      <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25 space-y-3 custom-loading">
        <InputText
          label="Service Type"
          labelClassName="form_label mb-1.5 block"
          parentClassName="flex-1"
        />

        <InputText
          label="Service Type"
          labelClassName="form_label mb-1.5 block"
          parentClassName="flex-1"
        />
      </div>
    </div>

    {/* {serviceList.length ? ( */}
    <>
      <div className="space-y-1.5">
        Lorem Ipsum
        <div className="rounded-lg border border-utilityGray200 bg-gray25 shadow-sm p-3 custom-loading">
          <InputText
            label="Service Type"
            labelClassName="form_label mb-1.5 block"
            parentClassName="flex-1"
          />
        </div>
      </div>
    </>
    {/* </div> */}
  </>
);
export default QuoteDetailLoading;
