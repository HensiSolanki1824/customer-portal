import { InfoCircle } from '@untitled-ui/icons-react/build/cjs';
import React from 'react';
import checkCircle from 'src/assets/icons/filled-icons/check-circle.svg';

import { useStepperForm } from '../context';

interface StepperProps {
  currentStep: number;
  completedSteps: number[];
}

const QuoteStepper: React.FC<StepperProps> = ({
  currentStep,
  completedSteps,
}) => {
  const { state, actions } = useStepperForm();
  const { steps, errorSteps } = state;

  return (
    <>
      <ul className="stepper-sidebar-wrap space-y-2">
        {steps.map((step) => {
          const isActive = currentStep === step.id;
          const Icon = step.icon;

          return (
            <li
              key={step.id}
              className={`vertical-secondary-tab-item ${
                isActive && 'vertical-secondary-tab-item-active'
              }
              }`}
              onClick={() => {
                if ([...completedSteps, ...errorSteps].includes(step.id)) {
                  actions.setCurrentStep(step.id);
                }
              }}
            >
              <div className={`vertical-secondary-tab-item-icon-wrap`}>
                <Icon className="vertical-secondary-tab-item-icon" />
              </div>

              {/* Content */}

              <h3 className={`vertical-secondary-tab-item-title`}>
                {step.title}
              </h3>

              {errorSteps.includes(step.id) && (
                <div>
                  <InfoCircle className="vertical-secondary-tab-item-status-icon" />
                </div>
              )}
              {completedSteps.includes(step.id) && (
                <div>
                  <img
                    src={checkCircle}
                    className="vertical-secondary-tab-item-status-icon"
                    alt="check"
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
};

export default QuoteStepper;
