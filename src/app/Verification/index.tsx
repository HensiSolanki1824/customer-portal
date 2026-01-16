import { AlertTriangle, CheckCircle } from '@untitled-ui/icons-react/build/cjs';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';
// import Loader from '../../components/Loader';
import NotFoundUI from 'src/components/NotFoundUI';

import { ROUTES } from '../../constants/routes';
import { verify } from '../../services/AuthService';
import AuthWrapper from '../AppLayout/AuthWrapper';

const Verification = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [verifyMessageTitle, setVerifyMessageTitle] = useState<string>('');
  const [verifySubMessage, setVerifySubMessage] = useState<string>('');

  useEffect(() => {
    let data = {
      code: searchParams.get('token'),
    } as any;

    if (data?.code) {
      setIsLoading(true);

      verify(data)
        .then((response) => {
          setIsLoading(false);

          if (response?.status === 'success' && response?.data?.code !== '') {
            localStorage.setItem('verify_code', response?.data?.code);
            setVerifyMessageTitle(t('Auth.Verification.Invitation_Accepted'));
            setVerifySubMessage(t('Auth.Verification.Account_Active'));
            setIsVerified(true);
          }
        })
        .catch((error) => {
          setIsLoading(false);
          setVerifyMessageTitle(
            error?.response?.data?.isAlreadyVerified
              ? t('Auth.Verification.Account_Already_Verified')
              : t('Auth.Verification.Failed_To_Verify')
          );
          setVerifySubMessage(
            error?.response?.data?.message ||
              t('Auth.Verification.Something_Went_Wrong')
          );
        });
    } else {
      navigate(ROUTES.LOGIN);
    }
  }, []);

  const handleRedirect = () => {
    if (isVerified) {
      navigate(`${ROUTES.CREATE_PASSWORD}`);
    } else {
      navigate(ROUTES.LOGIN);
    }
  };

  return (
    <>
      <AuthWrapper>
        {isLoading ? (
          <NotFoundUI
            title={t('Auth.Verification.Please_Hold')}
            desc={t('Auth.Verification.Token_Processing')}
            iconClassName="!hidden"
            iconSecondaryClassName={`!flex custom-loading`}
            iconSecondary={
              <>
                <CheckCircle className="text-primary custom-loading" />{' '}
              </>
            }
            handleActionType={() => true}
            buttonText="Continue button"
            contentClassName="before:!bg-none mb-[38px] !px-0"
            buttonType="btn_primary w-full"
            buttonContainerClassName="w-full"
            containerClassName="!mx-0"
            buttonClassName="w-full"
            btnClass="mx-auto custom-loading"
            titleClassName="!text-lg w-fit mx-auto custom-loading"
            descClass="!text-sm custom-loading mt-1"
            btnIcon={<></>}
          />
        ) : (
          <>
            <NotFoundUI
              title={verifyMessageTitle}
              desc={verifySubMessage}
              iconClassName="!hidden"
              contentClassName="before:!bg-none mb-[38px] !px-0"
              iconSecondaryClassName={`!flex`}
              iconSecondary={
                <>
                  {isVerified ? (
                    <CheckCircle className="text-primary" />
                  ) : (
                    <AlertTriangle className="text-primary" />
                  )}
                </>
              }
              handleActionType={() => handleRedirect()}
              buttonText={
                isVerified
                  ? t('Auth.Verification.Continue')
                  : t('Auth.Verification.Back_To_Login')
              }
              buttonType="btn_primary w-full"
              buttonContainerClassName="w-full"
              containerClassName="!mx-0"
              buttonClassName="w-full"
              btnClass="w-full"
              titleClassName="!text-lg"
              descClass="!text-sm"
              btnIcon={<></>}
            />
          </>
        )}
      </AuthWrapper>
    </>
  );
};

export default Verification;
