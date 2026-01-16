import React from 'react';

import logoBlue from '../../assets/img/logo/Primary-logo-black.svg';
import logoWhite from '../../assets/img/logo/primary-logo-white.svg';

const AuthWrapper = ({
  children,
  authHeading,
  authSubTitle,
  stepNavigation,
  authLogoClass,
  displayLogo = true,
}: any) => (
  <>
    <div className="flex h-full bg-white rounded-[30px] shadow-lg overflow-hidden">
      <div
        className={`w-[35%] px-4 overflow-auto custom-scrollbar-v2 flex flex-col`}
      >
        {displayLogo && (
          <div className={`pt-[44px] pl-[28px] ${authLogoClass}`}>
            <img
              src={logoBlue}
              alt="logo-dark"
              className="max-h-[32px] object-contain"
            />
          </div>
        )}
        <div
          className={`max-w-[360px] mx-auto flex flex-col relative justify-start flex-1 w-full`}
        >
          {(authHeading || authSubTitle) && (
            <div className="flex flex-col gap-y-1 mb-[32px] mt-[108px]">
              {authHeading && (
                <h6 className="text-grayLight900 text-[30px] leading-[38px] font-semibold">
                  {authHeading}
                </h6>
              )}
              {authSubTitle && (
                <p className="text-grayLight600 text-[14px] leading-[20px] font-medium">
                  {authSubTitle}
                </p>
              )}
            </div>
          )}
          {children}
        </div>
        {stepNavigation}
      </div>
      <div className="flex-1 bg-[url('../../assets/img/auth-banner.webp')] bg-cover bg-center bg-no-repeat rounded-[30px] flex items-center justify-center relative overflow-hidden after:content-[''] auth-banner-overlay after:h-full after:w-full after:absolute after:top-0 after:left-0 h-full">
        <figure className="z-[1]">
          <img
            src={logoWhite}
            alt="auth-logo"
            className="xxl:max-w-[460px] max-h-[65px] max-w-[440px] w-full object-contain"
          />
        </figure>
      </div>
    </div>
  </>
);
export default AuthWrapper;
