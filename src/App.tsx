import 'moment-timezone';
import './i18n/config';

import { GoogleOAuthProvider } from '@react-oauth/google';
import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

// eslint-disable-next-line import/order
import './assets/css/app.css';
import './assets/css/prosemirror.css';
import './assets/scss/app.scss';
import './assets/scss/customer-portal.scss';
// eslint-disable-next-line import/no-extraneous-dependencies
import 'react-photo-view/dist/react-photo-view.css';
import 'react-toastify/dist/ReactToastify.css';

import Loader from './components/Loader';
import useKeyboardAdjustments from './hooks/useKeyboardAdjustments';
import { store, persistor } from './redux/store';
import Routes from './routes';
import { loadGoogleMapsScript } from './utils/CommonFunctions';
// moment.tz.setDefault(TIMEZONE);

function App() {
  useKeyboardAdjustments();

  useEffect(() => {
    if (window.GOOGLE_API_KEY && !window.google?.maps?.places) {
      loadGoogleMapsScript(window.GOOGLE_API_KEY);
    }
  }, []);

  return (
    <Provider store={store}>
      <PersistGate loading={<Loader />} persistor={persistor}>
        <GoogleOAuthProvider clientId={`${window.GOOGLE_SIGNIN_CLIENT_ID}`}>
          <Routes />
        </GoogleOAuthProvider>
      </PersistGate>
    </Provider>
  );
}

export default App;
