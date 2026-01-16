import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Outlet, useNavigate } from 'react-router-dom';
import { ROUTES } from 'src/constants/routes';

import Loader from '../../components/Loader';
import ToastBodyContainer from '../../components/ToastContainer';
import { connectSocket } from '../../redux/basic.slice';
import type { AppDispatch, RootState } from '../../redux/store';

import Sidebar from './Sidebar';
import TopHeader from './TopHeader';

const Layout = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const isAuthenticated = useSelector(
    (state: RootState) => state.auth.isAuthenticated
  );
  const currentUser = useSelector((state: RootState) => state.auth.currentUser);
  const loader = useSelector((state: RootState) => state.auth.loader);
  const isSocketConnected = useSelector(
    (state: RootState) => state.basic.isSocketConnected
  );
  const pathsToMatch = [ROUTES.SETUP_ACCOUNT];

  const [isPageReady, setIsPageReady] = useState(false);

  // Initialize sidebar state based on screen size
  const getInitialSidebarState = () => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 768; // Open on large screens, closed on small screens
    }

    return true; // Default fallback
  };

  const [isSidebarOpen, setIsSidebarOpen] = useState(getInitialSidebarState);

  useEffect(() => {
    if (loader) {
      setIsPageReady(false);

      return;
    }

    if (isAuthenticated && !currentUser) {
      setIsPageReady(false);

      return;
    }

    const timer = setTimeout(() => {
      setIsPageReady(true);
    }, 200);

    return () => clearTimeout(timer);
  }, [loader, isAuthenticated, currentUser]);

  useEffect(() => {
    if (currentUser && !currentUser?.isSetBasicDetail) {
      navigate(ROUTES.SETUP_ACCOUNT);
    }
  }, [isAuthenticated, currentUser, navigate]);

  // Connect socket after layout is ready and user is authenticated
  useEffect(() => {
    if (isAuthenticated && currentUser && isPageReady && !isSocketConnected) {
      console.log('🔌 AppLayout: Attempting to connect socket...');
      // Delay to ensure the page is fully rendered
      const socketTimer = setTimeout(() => {
        dispatch(connectSocket() as any);
      }, 1000);

      return () => clearTimeout(socketTimer);
    }
  }, [isAuthenticated, currentUser, isPageReady, isSocketConnected, dispatch]);

  const isSmallScreen = () => window.innerWidth < 768;

  useEffect(() => {
    const handleResize = () => {
      const isLargeScreen = window.innerWidth >= 768;

      if (isLargeScreen && !isSidebarOpen) {
        setIsSidebarOpen(true);
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [isSidebarOpen]);

  const shouldShowLoader =
    loader || !isPageReady || (isAuthenticated && !currentUser);

  if (shouldShowLoader) {
    return <Loader />;
  }

  return (
    <div
      id="app-layout"
      className={` flex flex-col w-full ${
        isAuthenticated && !pathsToMatch?.includes(window.location.pathname)
          ? 'bg-utilityBlack700 '
          : 'h-full p-6 bg-utilityGray100'
      }`}
    >
      {isAuthenticated && !pathsToMatch?.includes(window.location.pathname) ? (
        <>
          <TopHeader
            isSidebarOpen={isSidebarOpen}
            setIsSidebarOpen={setIsSidebarOpen}
          />

          <div
            className={`rounded-t-xl flex-1 custom-scrollbar-main overflow-hidden relative w-full flex flex-col ${
              isSmallScreen() && isSidebarOpen ? 'sidebar-open-overlay' : ''
            }`}
          >
            <Sidebar
              isSidebarOpen={isSidebarOpen}
              setIsSidebarOpen={setIsSidebarOpen}
            />
            <Outlet />
          </div>
        </>
      ) : (
        <Outlet />
      )}
      <ToastBodyContainer />
    </div>
  );
};

export default Layout;
