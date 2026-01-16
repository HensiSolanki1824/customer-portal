import React from 'react';
import CommonModal from 'src/components/CommonModal';
import InputTextArea from 'src/components/InputTextArea';
import SelectBox from 'src/components/SelectBox/SelectBox';

interface IProps {
  handleClose: any;
}

const EditOrderModal = ({ handleClose }: IProps) => (
  <>
    <CommonModal
      title={'Edit Order'}
      handleClose={() => handleClose(false)}
      size={'max-w-[688px]'}
      isOverflow={true}
      modalClassName=""
      secondaryBtnOnClick={handleClose}
      secondaryBtnText="Cancel"
      primaryBtnText="Send Request"
    >
      <div className="p-5 space-y-3">
        <SelectBox
          value={''}
          options={[]}
          label="Select Edit Option"
          labelClassName="form_label block mb-1.5"
        />
        <InputTextArea
          inputName="specilInstructions"
          label={'Description'}
          placeholder={'Add special instructions'}
          value={''}
          onChangeFunc={() => {}}
          labelClassName="block mb-1.5"
          className="h-[104px]"
        />
      </div>
    </CommonModal>
  </>
);

export default EditOrderModal;
