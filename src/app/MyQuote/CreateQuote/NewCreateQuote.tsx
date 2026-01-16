import { ArrowLeft } from '@untitled-ui/icons-react/build/cjs';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import ButtonCmp from 'src/components/ButtonCmp';
import PageSectionLayout from 'src/components/PageSectionLayout';
import Header from 'src/components/PageSectionLayout/Header/Header';
import StepperLayout from 'src/components/StepperLayout/StepperLayout';
import { PATH } from 'src/constants/path';
import { useAppDispatch, useAppSelector } from 'src/redux/hooks';
import WalToast from 'src/utils/WalToast';

import { QUOTE_STEPS } from './createQuote.const';
import { IStepNew } from './createQuote.interface';
import {
  createQuoteCurrentStep,
  resetCreateQuoteData,
  divisionId,
  customerBillingAccountId,
} from './CreateQuote.slice';
import Sidebar from './Sidebar';
import AddDimensions from './Steps/Dimension';
import QuoteDetails from './Steps/QuoteDetails';
import ShipmentDetails from './Steps/ShipmentDetails';
import ShipperConsignee from './Steps/ShipperConsignee';

const NewCreateQuote = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const stepInfo = useAppSelector(createQuoteCurrentStep);
  const selectedDivisionId = useAppSelector(divisionId);
  const selectedCustomerBillingAccountId = useAppSelector(
    customerBillingAccountId
  );
  const [currentStep, setCurrentStep] = useState<IStepNew>(QUOTE_STEPS(t)[0]);
  const [headerChildren, setHeaderChildren] = useState<React.ReactNode>(null);

  useEffect(() => {
    const step = QUOTE_STEPS(t)?.find((s) => s.key === stepInfo);

    if (step) {
      setCurrentStep(step);
    }
  }, [stepInfo]);

  useEffect(() => {
    if (!selectedDivisionId || !selectedCustomerBillingAccountId) {
      WalToast.error(
        'Please select a division and billing account to create a quote'
      );
      navigate(PATH.MY_QUOTE, { replace: true });
    }
  }, []);

  const renderStepComponent = () => {
    switch (currentStep.step) {
      case 1:
        return <QuoteDetails setHeaderChildren={setHeaderChildren} />;
      case 2:
        return <ShipperConsignee setHeaderChildren={setHeaderChildren} />;
      case 3:
        return <AddDimensions setHeaderChildren={setHeaderChildren} />;
      case 4:
        return <ShipmentDetails setHeaderChildren={setHeaderChildren} />;
      default:
        return null;
    }
  };

  const handleBack = () => {
    dispatch(resetCreateQuoteData());
    navigate(PATH.MY_QUOTE, { replace: true });
  };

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
                onClick={handleBack}
              >
                <ArrowLeft className="w-4 h-4" />
              </ButtonCmp>
              {t('QuotingHub.Common.New_Quote')}
            </div>
          }
        />
      }
    >
      <StepperLayout
        Sidebar={<Sidebar currentStep={currentStep} />}
        title={currentStep.screenTitle}
        description={currentStep.screenDescription}
        headerChildren={headerChildren}
      >
        {renderStepComponent()}
      </StepperLayout>
    </PageSectionLayout>
  );
};

export default NewCreateQuote;
