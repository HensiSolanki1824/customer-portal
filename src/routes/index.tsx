import React from 'react';
import { useTranslation } from 'react-i18next';
import { BrowserRouter, Route, Routes as ReactRoutes } from 'react-router-dom';
import AddressBook from 'src/app/AddressBook';
import Dashboard from 'src/app/Dashboard';
import DocumentHub from 'src/app/DocumentHub';
import Integration from 'src/app/Integration';
import ForgotPassword from 'src/app/Login/ForgotPassword';
import MyQuote from 'src/app/MyQuote';
import AddNewQuote from 'src/app/MyQuote/AddNewQuote';
import CreateQuote from 'src/app/MyQuote/CreateQuote/NewCreateQuote';
import QuoteDetail from 'src/app/MyQuote/QuoteDetail';
import Orders from 'src/app/Orders';
import OrderView from 'src/app/Orders/OrderView';
import Organization from 'src/app/Organization';
import Radar from 'src/app/Radar';
import SetPassword from 'src/app/SetPassword';
import CreatePassword from 'src/app/SetPassword/CreatePassword';
import AccountSettings from 'src/app/Settings';
import Verification from 'src/app/Verification';

import AppLayout from '../app/AppLayout';
import Callback from '../app/Callback';
import PageNotFound from '../app/Errors/404';
import Login from '../app/Login';
import MicrosoftCallback from '../app/MicrosoftCallback';
import SetupAccount from '../app/SetupAccount';
import AuthCheck from '../components/AuthCheck';
import { PERMISSION } from '../constants/common';
import { ROUTES } from '../constants/routes';

import OnboardingRoute from './OnboardingRoute';
import PrivateRoute from './PrivateRoute';
import PublicRoute from './PublicRoute';

const Routes = () => {
  const { t } = useTranslation();

  return (
    <BrowserRouter>
      <AuthCheck>
        <ReactRoutes>
          <Route path={ROUTES.HOME} element={<AppLayout />}>
            <Route
              path={ROUTES.LOGIN}
              element={
                <PublicRoute component={Login} title={t('RoutesTitle.Login')} />
              }
            />

            <Route
              path={ROUTES.SET_PASSWORD}
              element={
                <PublicRoute
                  component={SetPassword}
                  title={t('RoutesTitle.SetPassword')}
                />
              }
            />
            <Route
              path={ROUTES.ACCEPT_INVITE}
              element={
                <PublicRoute
                  component={Verification}
                  title={t('RoutesTitle.Verification')}
                />
              }
            />

            <Route
              path={ROUTES.FORGOT_PASSWORD}
              element={
                <PublicRoute
                  component={ForgotPassword}
                  title={t('RoutesTitle.ForgotPassword')}
                />
              }
            />

            <Route
              path={ROUTES.SETUP_ACCOUNT}
              element={
                <OnboardingRoute
                  component={SetupAccount}
                  title={t('RoutesTitle.SetupAccount')}
                />
              }
            />

            <Route
              path={ROUTES.CREATE_PASSWORD}
              element={
                <PublicRoute
                  component={CreatePassword}
                  title={t('RoutesTitle.CreatePassword')}
                />
              }
            />
            <Route
              index
              path={ROUTES.HOME}
              element={
                <PrivateRoute
                  component={Dashboard}
                  title={t('RoutesTitle.Dashboard')}
                />
              }
            />
            <Route
              index
              path={ROUTES.ORGANIZATION}
              element={
                <PrivateRoute
                  component={Organization}
                  title={t('RoutesTitle.Organization')}
                />
              }
            />
            <Route
              index
              path={ROUTES.DOCUMENTATION_HUB}
              element={
                <PrivateRoute
                  component={DocumentHub}
                  title={t('RoutesTitle.DocumentHub')}
                />
              }
            />
            <Route
              index
              path={ROUTES.MY_QUOTE}
              element={
                <PrivateRoute
                  component={MyQuote}
                  title={t('RoutesTitle.SmartQuote')}
                  permission={PERMISSION.VIEW_SMART_QUOTE}
                />
              }
            />
            <Route
              index
              path={ROUTES.QUOTE_DETAILS}
              element={
                <PrivateRoute
                  component={QuoteDetail}
                  title={t('RoutesTitle.MyQuote')}
                />
              }
            />
            {/* <Route
              index
              path={ROUTES.ADDRESS_DETAILS}
              element={
                <PrivateRoute
                  component={CreateQuote}
                  title={t('RoutesTitle.AddressDetails')}
                />
              }
            /> */}
            <Route
              index
              path={ROUTES.ADD_NEW_QUOTE}
              element={
                <PrivateRoute
                  component={AddNewQuote}
                  title={t('RoutesTitle.AddNewQuote')}
                />
              }
            />
            <Route
              index
              path={ROUTES.CREATE_QUOTE}
              element={
                <PrivateRoute
                  component={CreateQuote}
                  title={t('RoutesTitle.AddNewQuote')}
                />
              }
            />
            <Route
              path={ROUTES.SETTING}
              element={
                <PrivateRoute
                  component={AccountSettings}
                  title={t('RoutesTitle.AccountSettings')}
                  permission={true}
                />
              }
            />
            <Route
              index
              path={ROUTES.ORDERS}
              element={
                <PrivateRoute
                  component={Orders}
                  title={t('RoutesTitle.Orders')}
                  permission={true}
                />
              }
            />

            <Route
              path={ROUTES.ORDER_DETAILS_VIEW}
              element={
                <PrivateRoute
                  component={OrderView}
                  title={t('RoutesTitle.OrderDetails')}
                />
              }
            />

            <Route
              path={ROUTES.RADAR}
              element={
                <PrivateRoute
                  component={Radar}
                  title={t('RoutesTitle.Radar')}
                  permission={PERMISSION.RADAR}
                />
              }
            />
            <Route
              path={ROUTES.INTEGRATION}
              element={
                <PrivateRoute
                  component={Integration}
                  title={t('RoutesTitle.Integrations')}
                />
              }
            />
            <Route
              path={ROUTES.ADDRESS_BOOK}
              element={
                <PrivateRoute
                  component={AddressBook}
                  title={t('RoutesTitle.AddressBook')}
                />
              }
            />
          </Route>

          <Route path={'/'}>
            <Route path={ROUTES.CALLBACK} element={<Callback />} />
            <Route
              index
              path={ROUTES.MICROSOFT_CALLBACK}
              element={<MicrosoftCallback />}
            />
          </Route>

          <Route path="*" element={<PageNotFound />} />
        </ReactRoutes>
      </AuthCheck>
    </BrowserRouter>
  );
};

export default Routes;
