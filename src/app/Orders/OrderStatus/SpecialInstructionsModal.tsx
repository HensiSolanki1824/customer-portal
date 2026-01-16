import React from 'react';
import CommonModal from 'src/components/CommonModal';
import InputTextArea from 'src/components/InputTextArea';

interface IProps {
  handleClose: any;
}

const SpecialInstructionsModal = ({ handleClose }: IProps) => (
  <CommonModal
    title={'Add Special Instructions'}
    handleClose={() => handleClose(false)}
    size={'max-w-[600px]'}
    isOverflow={true}
    modalClassName=""
    secondaryBtnText="Cancel"
    primaryBtnText="Add"
  >
    <div className="p-5">
      <InputTextArea
        inputName="specilInstructions"
        label={'Enter Any Special Instructions for this shipment.'}
        placeholder={'Add special instructions'}
        value={''}
        onChangeFunc={() => {}}
        labelClassName="block mb-1.5"
        className="h-[170px]"
      />
    </div>
  </CommonModal>
);

export default SpecialInstructionsModal;
