import { AlertCircle, CheckCircle } from '@untitled-ui/icons-react/build/cjs';
import React, { useEffect, useState } from 'react';
import ButtonCmp from 'src/components/ButtonCmp';

interface IProps {
  title: string;
  desc: string;
  isIcon?: boolean;
  type: 'success' | 'error' | 'info';
  primaryBtnText?: string;
  isShowDismissBtn?: boolean;
  isShowPrimaryBtn?: boolean;
  onPrimaryBtnClick?: () => void;
}

const sanitize = (input: string) =>
  input.replace(/<[^>]+(on\w+|script|style)[^>]*>/g, '');

const ToastComp = ({
  title,
  desc,
  type,
  isIcon = true,
  primaryBtnText,
  isShowDismissBtn = false,
  isShowPrimaryBtn = false,
  onPrimaryBtnClick,
}: IProps) => {
  const [textColor, setTextColor] = useState('');
  const [borderColor, setBorderColor] = useState('');

  useEffect(() => {
    if (type === 'success') {
      setTextColor('text-successSecondary');
      setBorderColor('border-successSecondary');
    } else if (type === 'error') {
      setTextColor('text-danger600');
      setBorderColor('border-danger600');
    } else if (type === 'info') {
      setTextColor('text-primary500');
      setBorderColor('border-primary500');
    }
  }, [type]);

  const sanitizedTitle = sanitize(title);
  const sanitizedDesc = sanitize(desc);

  return (
    <div className="flex gap-4">
      {isIcon ? (
        <div>
          <div className="w-5 h-5 relative rounded-full">
            <div
              className={`w-7 h-7 left-[-4px] top-[-4px] absolute opacity-30 rounded-3xl border-2 ${borderColor}`}
            />
            <div
              className={`w-[38px] h-[38px] left-[-9px] top-[-9px] absolute opacity-10 rounded-3xl border-2 ${borderColor}`}
            />
            {type === 'success' ? (
              <CheckCircle className={`${textColor} h-[20px] w-[20px]`} />
            ) : (
              false
            )}
            {type === 'error' ? (
              <AlertCircle className={`${textColor} h-[20px] w-[20px]`} />
            ) : (
              false
            )}
            {type === 'info' ? (
              <AlertCircle className={`${textColor} h-[20px] w-[20px]`} />
            ) : (
              false
            )}
          </div>
        </div>
      ) : (
        ''
      )}
      <div className="">
        <h2
          className="text-white text-sm font-semibold leading-tight"
          dangerouslySetInnerHTML={{ __html: sanitizedTitle }}
        ></h2>
        <p
          className="text-utilityGray600 text-sm font-normal leading-tight mt-1 empty:hidden"
          dangerouslySetInnerHTML={{ __html: sanitizedDesc }}
        ></p>

        {(isShowDismissBtn || isShowPrimaryBtn) && (
          <div className="flex flex-wrap gap-x-3 mt-3">
            {isShowDismissBtn && (
              <ButtonCmp
                type="button"
                className="text-utilityGray700 text-sm font-semibold border-none"
              >
                Dismiss
              </ButtonCmp>
            )}

            {isShowPrimaryBtn && (
              <ButtonCmp
                type="button"
                className="btn-link-custom text-white"
                onClick={() => {
                  if (onPrimaryBtnClick) {
                    onPrimaryBtnClick();
                  }
                }}
              >
                {primaryBtnText}
              </ButtonCmp>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ToastComp;
