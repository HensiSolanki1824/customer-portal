import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import checkCircle from 'src/assets/icons/filled-icons/check-circle.svg';

import { QUOTE_STEPS } from './createQuote.const';
import { IStepNew } from './createQuote.interface';
import {
  completedSteps as completedStepsSelector,
  setCreateQuoteStep,
} from './CreateQuote.slice';

const Sidebar: FC<{
  currentStep: IStepNew;
}> = ({ currentStep }) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const completedSteps = useSelector(completedStepsSelector);

  const handleStepClick = (step: IStepNew) => () => {
    // Only allow navigation to steps before or equal to current step
    // Prevent going forward beyond current active step
    const isPreviousOrCurrentStep = step.step <= currentStep.step;
    const isClickable = isPreviousOrCurrentStep;

    if (isClickable && step.step !== currentStep.step) {
      dispatch(setCreateQuoteStep(step.key));
    }
  };

  return (
    <>
      <ul className="stepper-sidebar-wrap space-y-2">
        {QUOTE_STEPS(t).map((step, index) => {
          const isActive = currentStep.step === step.step && true;
          const isPreviousOrCurrentStep = step.step <= currentStep.step;
          const isClickable = isPreviousOrCurrentStep;
          const Icon = step.icon;

          return (
            <li
              key={index}
              className={`vertical-secondary-tab-item ${
                isActive && 'vertical-secondary-tab-item-active'
              } ${isClickable && !isActive ? 'cursor-pointer' : ''}
              `}
              onClick={handleStepClick(step)}
              style={{
                cursor: isClickable && !isActive ? 'pointer' : 'default',
              }}
            >
              <div className={`vertical-secondary-tab-item-icon-wrap`}>
                <Icon className="vertical-secondary-tab-item-icon" />
              </div>

              {/* Content */}

              <h3 className={`vertical-secondary-tab-item-title`}>
                {step.title}
              </h3>

              {/* {errorSteps.includes(step.id) && (
              <div>
                <InfoCircle className="vertical-primary-tab-item-status-icon" />
              </div>
            )} */}

              {completedSteps.includes(step.key) && (
                <div>
                  <img
                    src={checkCircle}
                    alt="check"
                    className="vertical-secondary-tab-item-status-icon"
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

export default Sidebar;
