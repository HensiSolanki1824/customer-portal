import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import { ROUTES } from '../../constants/routes';
import {
  fetchUserData,
  resetAuth,
  clearRedirectToLogin,
} from '../../redux/auth.slice';
import { AppDispatch } from '../../redux/store';

interface Props {
  children: React.ReactNode;
}

const AuthCheck: React.FC<Props> = ({ children }) => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const shouldRedirectToLogin = useSelector(
    (state: any) => state.auth.shouldRedirectToLogin
  );

  useEffect(() => {
    if (localStorage.getItem('token')) {
      dispatch(fetchUserData());
    } else {
      dispatch(resetAuth());
    }
  }, []);

  useEffect(() => {
    if (shouldRedirectToLogin) {
      navigate(ROUTES.LOGIN);
      dispatch(clearRedirectToLogin());
    }
  }, [shouldRedirectToLogin, navigate]);

  return <>{children}</>;
};

export default AuthCheck;
