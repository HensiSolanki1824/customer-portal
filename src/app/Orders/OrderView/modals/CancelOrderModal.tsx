import React from 'react';
import CommonModal from 'src/components/CommonModal';
import InputTextArea from 'src/components/InputTextArea';

interface IProps {
  handleClose: any;
}

const CancelOrderModal = ({ handleClose }: IProps) => (
  <>
    <CommonModal
      title={'Cancel Order Request'}
      handleClose={() => handleClose(false)}
      size={'max-w-[688px]'}
      isOverflow={true}
      modalClassName=""
      secondaryBtnOnClick={handleClose}
      secondaryBtnText="Cancel"
      primaryBtnText="Send Request"
    >
      <div className="p-5 space-y-3">
        <InputTextArea
          inputName="specilInstructions"
          label={'Describe reason for cancellation'}
          placeholder={'Add a reason for cancellation'}
          value={''}
          onChangeFunc={() => {}}
          labelClassName="block mb-1.5"
          className="h-[208px]"
        />
      </div>
    </CommonModal>
  </>
);

export default CancelOrderModal;
