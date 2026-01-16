import { Check } from '@untitled-ui/icons-react/build/cjs';
import React from 'react';

const ProgressItem = ({
  progressValue,
  status,
  loader,
  iconClass = '',
  progressClass = 'bg-utilityGray200 progress-success',
  labelClass = 'text-grayLight600 text-xs font-normal mb-2.5',
  isActive,
}: {
  progressValue: number;
  status: string;
  loader?: boolean;
  iconClass?: string;
  progressClass?: string;
  labelClass?: string;
  isActive?: boolean;
}) => (
  <li className="flex-1">
    <div className={`flex items-center gap-x-1 ${labelClass}`}>
      {!isActive && (progressValue === 100 || progressValue === 0) ? (
        <div
          className={`rounded-xl ${iconClass} w-3.5 h-3.5 flex items-center justify-center ${
            loader ? 'custom-loading !border-0' : ''
          }`}
        >
          {loader ? (
            <Check className="w-2.5 h-2.5 text-white" />
          ) : (
            progressValue === 100 && (
              <Check className="w-2.5 h-2.5 text-white" />
            )
          )}
        </div>
      ) : (
        <p
          className={`loading loading-spinner text-primary w-3.5 h-3.5 ${
            loader ? 'custom-loading rounded-md' : ''
          }`}
        ></p>
      )}

      <span className={`${loader ? 'custom-loading' : ''}`}>{status}</span>
    </div>
    <progress
      className={`progress max-w-full h-[5px] flex ${progressClass} ${
        loader ? 'custom-loading' : ''
      }`}
      value={progressValue}
      max="100"
    ></progress>
  </li>
);

interface IProps {
  isProgressLoading: boolean;
  progressData: any;
}

const ProgressList = ({ isProgressLoading, progressData }: IProps) => (
  <>
    <ul className="flex flex-wrap flex-1 xxl:gap-x-8 gap-x-5">
      <ProgressItem
        progressValue={progressData.Booked ?? 0}
        status="Booked"
        loader={isProgressLoading}
        iconClass={
          !isProgressLoading
            ? progressData.Booked === 100
              ? 'bg-fgSuccessPrimary'
              : progressData.Booked === 0
              ? 'border-2 border-utilityGray200'
              : 'radial-progress text-primary'
            : ''
        }
        isActive={progressData?.BookedInProgress}
      />
      <ProgressItem
        progressValue={progressData.Dispatched ?? 0}
        status="Dispatched"
        loader={isProgressLoading}
        iconClass={
          !isProgressLoading
            ? progressData.Dispatched === 100
              ? 'bg-fgSuccessPrimary'
              : progressData.Dispatched === 0
              ? 'border-2 border-utilityGray200'
              : 'radial-progress text-primary'
            : ''
        }
        progressClass="bg-utilityGray200 progress-success"
        isActive={progressData?.DispatchedInProgress}
      />
      <ProgressItem
        progressValue={progressData.InTransit ?? 0}
        loader={isProgressLoading}
        status="In-Transit"
        iconClass={
          !isProgressLoading
            ? progressData.InTransit === 100
              ? 'bg-fgSuccessPrimary'
              : progressData.InTransit === 0
              ? 'border-2 border-utilityGray200'
              : 'radial-progress text-primary'
            : ''
        }
        isActive={progressData?.InTransitInProgress}
      />
      <ProgressItem
        progressValue={progressData.Delivered ?? progressData.Delivery ?? 0}
        loader={isProgressLoading}
        status={progressData.Delivered ? 'Delivery' : 'Delivered'}
        iconClass={
          !isProgressLoading
            ? (progressData.Delivered ?? progressData.Delivery) === 100
              ? 'bg-fgSuccessPrimary'
              : (progressData.Delivered ?? progressData.Delivery) === 0
              ? 'border-2 border-utilityGray200'
              : 'radial-progress text-primary'
            : ''
        }
        isActive={
          progressData?.DeliveredInProgress ?? progressData?.DeliveryInProgress
        }
      />
      <ProgressItem
        progressValue={progressData.Completed ?? 0}
        loader={isProgressLoading}
        status="Completed"
        iconClass={
          !isProgressLoading
            ? progressData.Completed === 100
              ? 'bg-fgSuccessPrimary'
              : progressData.Completed === 0
              ? 'border-2 border-utilityGray200'
              : 'radial-progress text-primary'
            : ''
        }
        isActive={progressData?.CompletedInProgress}
      />
    </ul>
  </>
);

export default ProgressList;
