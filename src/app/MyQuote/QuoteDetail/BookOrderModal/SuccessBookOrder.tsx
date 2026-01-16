import { CheckCircle, XClose } from '@untitled-ui/icons-react/build/cjs';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import CommonModal from 'src/components/CommonModal';
import NotFoundUI from 'src/components/NotFoundUI';
import { PATH } from 'src/constants/path';

const SuccessBookOrder = ({ handleClose }: any) => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <>
      <CommonModal
        handleClose={() => handleClose(false)}
        size={'max-w-md'}
        isOverflow={false}
        closeOnOutsideClick={true}
        modalClassName="text-center"
      >
        <div className="flex xxl:gap-4 gap-3 md:flex-end justify-end">
          <div
            className={`cursor-pointer [&>svg]:w-4 mr-1 mt-1 [&>svg]:text-grayLight600 bg-transparent hover:bg-[#e5e5e5] transition-all duration-300 h-8 w-8 flex justify-center items-center rounded-full flex-none`}
            onClick={() => handleClose(false)}
          >
            <XClose className="text-gray400 hover:text-textSecondary" />
          </div>
        </div>
        <NotFoundUI
          icon={<CheckCircle className="text-primary" />}
          title={t('BookOrder.Booked_Successfully')}
          buttonText2={'Open Order'}
          desc={t('BookOrder.Booked_Successfully_Desc')}
          handleActionType2={() => navigate(`${PATH.ORDER_DETAILS}/1`)}
          showButtonIcon2={false}
          handleActionType={() => handleClose(false)}
        />
      </CommonModal>
    </>
  );
};

export default SuccessBookOrder;
