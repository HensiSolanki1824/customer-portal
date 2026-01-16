import React, { useRef } from 'react';

import { useStepperForm } from './context';
import QuoteStepper from './QuoteStepper/QuoteStepper';
import StepWrapper from './QuoteStepper/StepWrapper';
import StepDimensions from './steps/StepDimensions';
import StepQuoteDetails from './steps/StepQuoteDetails';
import StepShipmentDetails from './steps/StepShipmentDetails';
import StepShipperConsignee from './steps/StepShipperConsignee';

const CreateQuoteForm = () => {
  const { state, actions } = useStepperForm();
  const { currentStep, completedSteps, steps, formData } = state;

  const handleNextAndBack = (isBack?: boolean) => {
    // Simplified navigation for static design
    if (actions?.validateStep()) {
      if (isBack) {
        actions?.prevStep();
      } else {
        actions?.nextStep();
      }
    }
  };

  const functionRef = useRef<any>(null);
  const headerBtnFunctionRef = useRef<any>(null);

  const handleDataFromChild = (handleSubmit?: any) => {
    if (handleSubmit) {
      functionRef.current = handleSubmit;
    } else {
      functionRef.current = null;
    }
  };

  const handleSubmit = () => {
    if (functionRef?.current) {
      functionRef
        ?.current?.()?.()
        .then(() => {
          handleNextAndBack();
        })
        .catch(() => {
          handleNextAndBack();
        });
    } else {
      handleNextAndBack();
    }
  };

  const headerBtnFunction = (fucn: any) => {
    if (fucn) {
      headerBtnFunctionRef.current = fucn;
    } else {
      headerBtnFunctionRef.current = null;
    }
  };

  const extraBack = () => {};

  // Map step components
  const stepComponents: { [key: number]: React.ComponentType<any> } = {
    1: StepQuoteDetails,
    2: StepShipperConsignee,
    3: StepDimensions,
    4: StepShipmentDetails,
  };

  const CurrentStepComponent =
    stepComponents[currentStep] || StepShipperConsignee;

  return (
    <>
      <StepWrapper
        title={steps[currentStep - 1].formTitile}
        description={steps[currentStep - 1].formDescription}
        onBack={() => {
          handleNextAndBack(true);
        }}
        onNext={() => {
          if (functionRef?.current) {
            handleSubmit();
          } else {
            handleNextAndBack();
          }
        }}
        canGoBack={actions.canGoBack()}
        canGoNext={actions.canGoNext()}
        headerBtn={steps[currentStep - 1].headerBtn}
        headerBtnFunction={() => headerBtnFunctionRef?.current()}
        stepper={
          <QuoteStepper
            currentStep={currentStep}
            completedSteps={completedSteps}
          />
        }
        nextButtonText={steps.length === currentStep ? 'Create Quote' : 'Next'}
      >
        <CurrentStepComponent
          onNext={handleDataFromChild}
          onBack={extraBack}
          quoteFormData={formData}
          setQuoteFormData={actions.setFormData}
          headerBtnFunction={headerBtnFunction}
        />
      </StepWrapper>
    </>
  );
};

export default CreateQuoteForm;
