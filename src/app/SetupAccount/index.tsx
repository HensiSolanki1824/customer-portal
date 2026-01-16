import { UserCheck01 } from '@untitled-ui/icons-react/build/cjs';
import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from 'src/constants/routes';
import { setCurrentUser, setIsAuthenticated } from 'src/redux/auth.slice';
import { RootState } from 'src/redux/store';

import ButtonCmp from '../../components/ButtonCmp';

import LeftSideDetails from './components/LeftSideDetails';
import PersonalInfo from './steps/PersonalInfo';

const SetupAccount = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const currentUser = useSelector((state: RootState) => state.auth.currentUser);

  const [isLoading, setIsLoading] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);

  const formRefs = {
    personalInfoForm: useRef<HTMLFormElement>(null),
  };

  const [shouldNavigateHome, setShouldNavigateHome] = useState(false);

  useEffect(() => {
    if (shouldNavigateHome) {
      navigate(ROUTES?.HOME, { replace: true });
    }
  }, [shouldNavigateHome, navigate]);

  const handleStepSubmit = async () => {
    try {
      setIsLoading(true);
      localStorage.removeItem('setupAccountStep');
      setShouldNavigateHome(true);

      return;
    } catch (error) {
      console.error('Error in step submission:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrevious = () => {
    localStorage.removeItem('setupAccountStep');
    localStorage.removeItem('token');
    dispatch(setIsAuthenticated(false) as any);
    dispatch(setCurrentUser(null) as any);
    navigate(ROUTES.LOGIN);
  };

  const getCurrentFormRef = () => formRefs.personalInfoForm;

  const handleNextClick = () => {
    const currentFormRef = getCurrentFormRef();

    if (currentFormRef?.current) {
      currentFormRef.current.dispatchEvent(
        new Event('submit', { cancelable: true, bubbles: true })
      );
    }
  };

  return (
    <div className="p-5 pr-0 flex flex-wrap h-full bg-white rounded-[30px] shadow-lg overflow-hidden">
      <LeftSideDetails
        isMainUser={currentUser?.isMainUser}
        currentUser={currentUser}
      />
      <div className="w-[calc(100%-430px)] h-full overflow-auto custom-scrollbar-main">
        <div className="max-w-[714px] mt-[100px] mx-auto flex items-start gap-x-4">
          <div className="rounded-[10px] min-w-[48px] min-h-[48px] border flex items-center justify-center border-utilityGray200 shadow-xs mt-1">
            <UserCheck01 className="w-6 h-6 text-textSecondary object-contain" />
          </div>
          <div className="flex-1">
            <PersonalInfo
              ref={formRefs.personalInfoForm}
              onSubmit={handleStepSubmit}
              setIsLoading={setIsLoading}
              isLoading={isLoading}
              setIsFormValid={setIsFormValid}
            />

            <div className="mt-8 pt-8 border-t border-utilityGray200 flex justify-end gap-x-3 ">
              <ButtonCmp
                onClick={handlePrevious}
                size="md"
                className="btn-outline-primary btn-primary "
                disabled={isLoading}
              >
                {'Back to Login'}
              </ButtonCmp>

              <ButtonCmp
                onClick={handleNextClick}
                size="md"
                className="btn-outline-primary btn-primary"
                disabled={isLoading || !isFormValid}
                loading={isLoading}
              >
                Create Account
              </ButtonCmp>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SetupAccount;
