import React from 'react';
import ButtonCmp from 'src/components/ButtonCmp';

interface StepWrapperProps {
  title: string;
  description: string;
  children: React.ReactNode;
  stepper: any;
  onBack: () => void;
  onNext: () => void;
  canGoBack: boolean;
  canGoNext: boolean;
  backButtonText?: string;
  nextButtonText?: string;
  icon?: React.ReactNode;
  headerBtnFunction?: () => void;
  headerBtn?: {
    text: string;
    icon?: any;
  };
}

const StepWrapper: React.FC<StepWrapperProps> = ({
  title,
  description,
  children,
  stepper,
  onBack,
  onNext,
  canGoBack,
  canGoNext,
  backButtonText = 'Back',
  nextButtonText = 'Next',
  headerBtnFunction,
  headerBtn,
}) => (
  <div className="stepper-box-wrap">
    {stepper}

    {/* Right Content Panel */}
    <div className="flex-1 overflow-auto scrollbar-hide bg-inherit stepper-content-wrap">
      {/* Step Header */}
      <div className="pb-3 border-b border-utilityGray200 sticky bg-inherit top-0 z-[3] stepper-content-header">
        <div className={`flex justify-between items-center gap-x-2`}>
          <div className="flex flex-col">
            <h6 className="text-grayLight900 text-base font-semibold">
              {title}
            </h6>
            <p className="text-grayLight600 text-xs leading-[1.5] font-normal">
              {description}
            </p>
          </div>
          <div className="flex items-center gap-x-2 justify-end">
            {headerBtn?.text && (
              <ButtonCmp
                type="button"
                size="md"
                className="btn-outline-primary"
                onClick={() => headerBtnFunction?.()}
                disabled={!canGoBack}
                icon={
                  headerBtn?.icon &&
                  React.createElement(headerBtn?.icon, {
                    className: 'w-4 h-4 ',
                  })
                }
              >
                {headerBtn?.text}
              </ButtonCmp>
            )}
            <ButtonCmp
              type="button"
              size="md"
              className="btn_secondary_black"
              onClick={onBack}
              disabled={!canGoBack}
            >
              {backButtonText}
            </ButtonCmp>
            <ButtonCmp
              type="button"
              size="md"
              className="btn-outline-primary"
              onClick={onNext}
              disabled={!canGoNext}
            >
              {nextButtonText}
            </ButtonCmp>
          </div>
        </div>
      </div>

      <div className="space-y-5 [&>*]:pt-5 pb-6">{children}</div>
    </div>
  </div>
);

export default StepWrapper;
