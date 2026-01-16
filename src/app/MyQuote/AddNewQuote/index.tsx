import { ArrowLeft } from '@untitled-ui/icons-react/build/cjs';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import ButtonCmp from 'src/components/ButtonCmp';
import PageSectionLayout from 'src/components/PageSectionLayout';
import Header from 'src/components/PageSectionLayout/Header/Header';
import { PATH } from 'src/constants/path';

import { StepperFormProvider } from './context';
import CreateQuoteForm from './CreateQuoteForm';

const AddNewQuote = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <PageSectionLayout
      headerClassName="stepper-container"
      contentClassName="stepper-container overflow-y-auto"
      header={
        <Header
          title={
            <div className="flex items-center gap-x-2.5">
              <ButtonCmp
                className="btn_secondary_black"
                size="square-sm"
                onClick={() => {
                  navigate(PATH.MY_QUOTE, { replace: true });
                }}
              >
                <ArrowLeft className="w-4 h-4" />
              </ButtonCmp>
              {t('QuotingHub.Common.New_Quote')}
            </div>
          }
          isShowNotificationBox
        />
      }
    >
      <StepperFormProvider>
        <CreateQuoteForm />
      </StepperFormProvider>
    </PageSectionLayout>
  );
};

export default AddNewQuote;
