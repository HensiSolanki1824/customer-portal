import { Check } from '@untitled-ui/icons-react/build/cjs';
import React from 'react';

export type ProgressStep = {
  id: string;
  title: string;
  isCompleted: boolean;
  isActive: boolean;
  icon: React.ReactNode;
};

interface ProgressStepsProps {
  steps: ProgressStep[];
  className?: string;
  lineColor?: string;
  activeStepColor?: string;
  completedStepColor?: string;
  inactiveStepColor?: string;
}

const ProgressSteps = ({
  steps,
  className = '',
  lineColor = 'after:bg-primary',
  activeStepColor = 'bg-primary100 border border-utilityBrand200 text-primary',
  completedStepColor = 'bg-primary',
  inactiveStepColor = 'border border-utilityBrand200 bg-white text-textSecondary',
}: ProgressStepsProps) => (
  <div
    className={`mx-5 my-8 bg-gray25 rounded-lg border border-utilityGray200 p-5 overflow-auto custom-scrollbar-v2  ${className}`}
  >
    <ul className="">
      {steps.map((step, index) => (
        <li
          className={`relative flex items-start gap-x-3 pb-5 last:pb-0 overflow-hidden ${
            step.isCompleted ? '' : step.isActive ? '' : 'opacity-50'
          }`}
          key={step.id || index}
        >
          <div
            className={`after:content-[''] after:h-full after:w-[2px] after:rounded-sm after:top-0 after:absolute flex items-center justify-center ${
              step.isCompleted
                ? lineColor
                : step.isActive
                ? 'after:bg-primary100'
                : 'after:bg-utilityGray200'
            } `}
          >
            {step.isCompleted ? (
              <div
                className={`w-5 h-5 rounded-full ${completedStepColor} flex justify-center items-center z-[1]`}
              >
                <Check className="w-3 h-3 text-white" />
              </div>
            ) : (
              <div
                className={`w-5 h-5 rounded-full ${
                  step.isActive ? activeStepColor : inactiveStepColor
                } flex justify-center items-center z-[1]`}
              >
                <div
                  className={`w-3 h-3 ${
                    step.isActive ? 'text-primary' : 'text-textSecondary'
                  } flex items-center justify-center`}
                >
                  {step.icon}
                </div>
              </div>
            )}
          </div>

          <div
            className={`flex-1 ${
              step.isCompleted
                ? 'text-grayLight900'
                : step.isActive
                ? 'text-primary'
                : 'text-grayLight900'
            }`}
          >
            <h4 className="font-medium text-sm">{step.title}</h4>
          </div>
        </li>
      ))}
    </ul>
  </div>
);

export default ProgressSteps;
