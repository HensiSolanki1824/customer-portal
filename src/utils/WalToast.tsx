import React from 'react';
import { toast, cssTransition, ToastTransition } from 'react-toastify';
import ToastComp from 'src/components/ToastComp';

const slideInZoomOut: ToastTransition = cssTransition({
  enter: 'Toastify__slide-enter',
  exit: 'Toastify__slide-exit',
});

const success = (
  title: string,
  subTitle: string = '',
  className: string = '',
  isShowDismissBtn?: boolean,
  isShowPrimaryBtn?: boolean,
  primaryBtnText?: string,
  onPrimaryBtnClick?: () => void
) => {
  toast.success(
    <ToastComp
      title={title}
      desc={subTitle}
      type="success"
      isShowPrimaryBtn={isShowPrimaryBtn}
      isShowDismissBtn={isShowDismissBtn}
      primaryBtnText={primaryBtnText}
      onPrimaryBtnClick={onPrimaryBtnClick}
    />,
    {
      className: `${className} !absolute sm:w-96 w-screen sm:bottom-4 sm:right-4 bottom-0 right-0 !shadow-lg !p-4 border border-utilityBlack900 !bg-[#161B26] !mb-0`,
      icon: false,
      hideProgressBar: true,
      theme: 'dark',
    }
  );
};

const copy = (
  title: string,
  subTitle: string = '',
  className: string = '',
  position: (typeof toast.POSITION)[keyof typeof toast.POSITION] = toast
    .POSITION.TOP_CENTER
) => {
  toast.dismiss('copy-msg');

  toast.success(
    <ToastComp title={title} desc={subTitle} type="success" isIcon={false} />,
    {
      toastId: 'copy-msg',
      className: `${className} w-[180px] mx-auto !bg-primary500 !text-white !min-h-fit !pl-2 !pr-3 top-2 !mb-3 !shadow-lg`,
      icon: false,
      hideProgressBar: true,
      position: position,
      transition: slideInZoomOut,
    }
  );
};

const error = (
  title: string,
  subTitle: string = '',
  className: string = '',
  isShowDismissBtn?: boolean,
  isShowPrimaryBtn?: boolean,
  primaryBtnText?: string,
  onPrimaryBtnClick?: () => void
) => {
  toast.error(
    <ToastComp
      title={title}
      desc={subTitle}
      type="error"
      isShowDismissBtn={isShowDismissBtn}
      isShowPrimaryBtn={isShowPrimaryBtn}
      primaryBtnText={primaryBtnText}
      onPrimaryBtnClick={onPrimaryBtnClick}
    />,
    {
      className: `${className} test-toast !absolute sm:w-96 w-screen sm:bottom-4 sm:right-4 bottom-0 right-0 !shadow-lg !p-4 border border-utilityBlack900 !bg-[#161B26] !mb-0`,
      icon: false,
      hideProgressBar: true,
      theme: 'dark',
    }
  );
};

const info = (
  title: string,
  subTitle: string = '',
  className: string = '',
  isShowDismissBtn?: boolean,
  isShowPrimaryBtn?: boolean,
  primaryBtnText?: string,
  onPrimaryBtnClick?: () => void
) => {
  toast.info(
    <ToastComp
      title={title}
      desc={subTitle}
      type="info"
      isShowPrimaryBtn={isShowPrimaryBtn}
      isShowDismissBtn={isShowDismissBtn}
      primaryBtnText={primaryBtnText}
      onPrimaryBtnClick={onPrimaryBtnClick}
    />,
    {
      className: `${className} !absolute sm:w-96 w-screen sm:bottom-4 sm:right-4 bottom-0 right-0 !shadow-lg !p-4 border border-utilityBlack900 !bg-[#161B26] !mb-0`,
      icon: false,
      hideProgressBar: true,
      autoClose: false,
      theme: 'dark',
    }
  );
};

const WalToast = { success, error, info, copy };

export default WalToast;
