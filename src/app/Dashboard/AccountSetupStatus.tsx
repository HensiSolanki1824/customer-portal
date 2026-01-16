import {
  ChevronDown,
  LayoutTop,
  NotificationText,
  PackageCheck,
  PackagePlus,
  PlayCircle,
  User01,
  ArrowRight,
  Check,
} from '@untitled-ui/icons-react/build/cjs';
import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import ButtonCmp from 'src/components/ButtonCmp';
import { RootState } from 'src/redux/store';

import videoPlayIcon from '../../assets/img/video-play-btn.png';

import WatchVideoModal from './UpcomingPickupDelivery/WatchVideoModal';

// Define step types
type StepId = 'watch' | 'invite' | 'quote' | 'book' | 'notifications';

interface Step {
  id: StepId;
  contentTitle: string;
  menuTitle: string;
  description: string;
  icon: React.ReactNode;
  status: 'done' | 'active' | 'pending';
  videoUrl?: string;
  videoTitle?: string;
  thumbnailGradient: string;
  primaryAction?: {
    label: string;
    onClick: () => void;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
    disabled?: boolean;
  };
}

interface StepContentProps {
  step: Step;
  onWatch: () => void;
}

const VideoCard: React.FC<StepContentProps> = ({ step, onWatch }) => (
  <div
    className={`rounded-xl bg-gradient-to-r ${step.thumbnailGradient} px-4 py-2.5 max-w-[348px] h-[198px] mx-auto relative cursor-pointer`}
    onClick={onWatch}
  >
    <h6 className="text-white text-sm font-medium opacity-80">How to</h6>
    <p className="text-white text-lg font-bold opacity-80">{step.videoTitle}</p>
    <figure className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
      <img src={videoPlayIcon} alt="Play" className="w-12 h-12" />
    </figure>
  </div>
);

const WatchStepContent: React.FC<StepContentProps> = ({ step, onWatch }) => (
  <>
    <div className="space-y-4 w-1/2 mx-auto self-center">
      <div className="rounded-[10px] border border-utilityGray200 p-3 w-fit">
        <LayoutTop className="w-6 h-6 text-textSecondary" />
      </div>
      <div className="space-y-1 max-w-[389px]">
        <h6 className="text-grayLight900 text-lg font-semibold">
          {step.contentTitle}
        </h6>
        <p className="text-textSecondary text-sm font-normal">
          {step.description}
        </p>
      </div>
      <div className="pt-2 flex gap-x-2">
        <ButtonCmp
          iconSide="right"
          className="btn-outline-primary"
          icon={<PlayCircle className="w-4 h-4" />}
          onClick={onWatch}
        >
          {step.primaryAction?.label}
        </ButtonCmp>
      </div>
    </div>
    <hr className="bg-utilityGray200 h-[70%] w-0.5 self-center" />
    <div className="w-1/2 mx-auto self-center">
      <VideoCard step={step} onWatch={onWatch} />
    </div>
  </>
);

const InviteStepContent: React.FC<StepContentProps> = ({ step, onWatch }) => (
  <>
    <div className="space-y-4 w-1/2 mx-auto self-center">
      <div className="rounded-[10px] border border-utilityGray200 p-3 w-fit">
        <User01 className="w-6 h-6 text-textSecondary" />
      </div>
      <div className="space-y-1 max-w-[389px]">
        <h6 className="text-grayLight900 text-lg font-semibold">
          {step.contentTitle}
        </h6>
        <p className="text-textSecondary text-sm font-normal">
          {step.description}
        </p>
      </div>
      <div className="pt-2">
        <ButtonCmp
          iconSide="right"
          className="btn-outline-primary"
          icon={<ArrowRight className="w-4 h-4" />}
          onClick={step.primaryAction?.onClick}
        >
          {step.primaryAction?.label}
        </ButtonCmp>
      </div>
    </div>
    <hr className="bg-utilityGray200 h-[70%] w-0.5 self-center" />
    <div className="w-1/2 mx-auto self-center">
      <VideoCard step={step} onWatch={onWatch} />
    </div>
  </>
);

const QuoteStepContent: React.FC<StepContentProps> = ({ step, onWatch }) => (
  <>
    <div className="space-y-4 w-1/2 mx-auto self-center">
      <div className="rounded-[10px] border border-utilityGray200 p-3 w-fit">
        <PackagePlus className="w-6 h-6 text-textSecondary" />
      </div>
      <div className="space-y-1 max-w-[389px]">
        <h6 className="text-grayLight900 text-lg font-semibold">
          {step.contentTitle}
        </h6>
        <p className="text-textSecondary text-sm font-normal">
          {step.description}
        </p>
      </div>
      <div className="pt-2">
        <ButtonCmp
          iconSide="right"
          className="btn-outline-primary"
          icon={<ArrowRight className="w-4 h-4" />}
          onClick={step.primaryAction?.onClick}
        >
          {step.primaryAction?.label}
        </ButtonCmp>
      </div>
    </div>
    <hr className="bg-utilityGray200 h-[70%] w-0.5 self-center" />
    <div className="w-1/2 mx-auto self-center">
      <VideoCard step={step} onWatch={onWatch} />
    </div>
  </>
);

const BookOrderStepContent: React.FC<StepContentProps> = ({
  step,
  onWatch,
}) => (
  <>
    <div className="space-y-4 w-1/2 mx-auto self-center">
      <div className="rounded-[10px] border border-utilityGray200 p-3 w-fit">
        <PackageCheck className="w-6 h-6 text-textSecondary" />
      </div>
      <div className="space-y-1 max-w-[389px]">
        <h6 className="text-grayLight900 text-lg font-semibold">
          {step.contentTitle}
        </h6>
        <p className="text-textSecondary text-sm font-normal">
          {step?.description}
        </p>
      </div>
      <div className="pt-2">
        <ButtonCmp
          iconSide="right"
          className="btn-outline-primary"
          icon={<ArrowRight className="w-4 h-4" />}
          onClick={step.primaryAction?.onClick}
        >
          {step.primaryAction?.label}
        </ButtonCmp>
      </div>
    </div>
    <hr className="bg-utilityGray200 h-[70%] w-0.5 self-center" />
    <div className="w-1/2 mx-auto self-center">
      <VideoCard step={step} onWatch={onWatch} />
    </div>
  </>
);

const NotificationsStepContent: React.FC<StepContentProps> = ({
  step,
  onWatch,
}) => (
  <>
    <div className="space-y-4 w-1/2 mx-auto self-center">
      <div className="rounded-[10px] border border-utilityGray200 p-3 w-fit">
        <NotificationText className="w-6 h-6 text-textSecondary" />
      </div>
      <div className="space-y-1 max-w-[389px]">
        <h6 className="text-grayLight900 text-lg font-semibold">
          {step.contentTitle}
        </h6>
        <p className="text-textSecondary text-sm font-normal">
          {step.description}
        </p>
      </div>
      <div className="pt-2 flex gap-x-2">
        <ButtonCmp
          iconSide="right"
          className="btn-outline-primary"
          onClick={step.primaryAction?.onClick}
        >
          {step.primaryAction?.label}
        </ButtonCmp>
        {step.secondaryAction && (
          <ButtonCmp
            iconSide="right"
            className="btn-outline-primary"
            onClick={step.secondaryAction.onClick}
            disabled={step.secondaryAction.disabled}
          >
            {step.secondaryAction.label}
          </ButtonCmp>
        )}
      </div>
    </div>
    <hr className="bg-utilityGray200 h-[70%] w-0.5 self-center" />
    <div className="w-1/2 mx-auto self-center">
      <VideoCard step={step} onWatch={onWatch} />
    </div>
  </>
);

const StepContent: React.FC<StepContentProps> = ({ step, onWatch }) => {
  switch (step.id) {
    case 'watch':
      return <WatchStepContent step={step} onWatch={onWatch} />;
    case 'invite':
      return <InviteStepContent step={step} onWatch={onWatch} />;
    case 'quote':
      return <QuoteStepContent step={step} onWatch={onWatch} />;
    case 'book':
      return <BookOrderStepContent step={step} onWatch={onWatch} />;
    case 'notifications':
      return <NotificationsStepContent step={step} onWatch={onWatch} />;
    default:
      return null;
  }
};

const AccountSetupStatus: React.FC = () => {
  const { t } = useTranslation();
  const [isWatchVideoModal, setIsWatchVideoModal] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const currentUser = useSelector((state: RootState) => state.auth.currentUser);

  const steps: Step[] = useMemo(
    () => [
      {
        id: 'watch',
        contentTitle: t('Dashboard.AccountSetupStatus.WatchPlatformOverview'),
        menuTitle: t('Dashboard.AccountSetupStatus.WatchPlatformOverview'),
        description: t(
          'Dashboard.AccountSetupStatus.WatchPlatformOverview_Desc'
        ),
        icon: <LayoutTop className="steps-item-icon" />,
        status: 'active',
        videoUrl: 'https://www.youtube.com/embed/N6ei3iMZzaw',
        videoTitle: t('Dashboard.AccountSetupStatus.PlatformWalkthrough'),
        thumbnailGradient: 'from-[#EEB0DC] to-[#A9C3EF]',
        primaryAction: {
          label: t('Dashboard.AccountSetupStatus.Watch'),
          onClick: () => {}, // Will be set in component
        },
      },
      {
        id: 'invite',
        contentTitle: t('Dashboard.AccountSetupStatus.InviteFirstTeamMember'),
        menuTitle: t('Dashboard.AccountSetupStatus.InviteMember'),
        description: t(
          'Dashboard.AccountSetupStatus.InviteFirstTeamMember_Desc'
        ),
        icon: <User01 className="steps-item-icon" />,
        status:
          currentUser?.organization?.users?.length > 0 ? 'done' : 'pending',
        videoUrl: 'https://www.youtube.com/embed/team-collaboration',
        videoTitle: t('Dashboard.AccountSetupStatus.InviteTeamMember'),
        thumbnailGradient: 'from-[#A9EFD0] to-[#63B3ED]',
        primaryAction: {
          label: t('Dashboard.AccountSetupStatus.InviteMember'),
          onClick: () => {}, // Will be set in component
        },
      },
      {
        id: 'quote',
        contentTitle: t(
          'Dashboard.AccountSetupStatus.CreateFirstCustomerQuote'
        ),
        menuTitle: t('Dashboard.AccountSetupStatus.CreateYourFirstQuote'),
        description: t(
          'Dashboard.AccountSetupStatus.CreateFirstCustomerQuote_Desc'
        ),
        icon: <PackagePlus className="steps-item-icon" />,
        status: 'pending',
        videoUrl: 'https://www.youtube.com/embed/quote-creation',
        videoTitle: t('Dashboard.AccountSetupStatus.CreateFirstQuote'),
        thumbnailGradient: 'from-[#F6AD55] to-[#ED64A6]',
        primaryAction: {
          label: t('Dashboard.AccountSetupStatus.CreateQuote'),
          onClick: () => {}, // Will be set in component
        },
      },
      {
        id: 'book',
        contentTitle: t('Dashboard.AccountSetupStatus.ReviewBookedOrder'),
        menuTitle: t('Dashboard.AccountSetupStatus.BookYourFirstOrder'),
        description: t('Dashboard.AccountSetupStatus.ReviewBookedOrder_Desc'),
        icon: <PackageCheck className="steps-item-icon" />,
        status: 'pending',
        videoUrl: 'https://www.youtube.com/embed/order-booking',
        videoTitle: t('Dashboard.AccountSetupStatus.ReviewYourOrder'),
        thumbnailGradient: 'from-[#9F7AEA] to-[#4FD1C5]',
        primaryAction: {
          label: t('Dashboard.AccountSetupStatus.MyOrders'),
          onClick: () => {}, // Will be set in component
        },
      },
      {
        id: 'notifications',
        contentTitle: t('Dashboard.AccountSetupStatus.EnableTextNotifications'),
        menuTitle: t(
          'Dashboard.AccountSetupStatus.EnableTextNotificationsForOrderUpdates'
        ),
        description: t(
          'Dashboard.AccountSetupStatus.EnableTextNotifications_Desc'
        ),
        icon: <NotificationText className="steps-item-icon" />,
        status: 'pending',
        videoUrl: 'https://www.youtube.com/embed/notifications-setup',
        videoTitle: t('Dashboard.AccountSetupStatus.EnableTextNotifications'),
        thumbnailGradient: 'from-[#F687B3] to-[#68D391]',
        primaryAction: {
          label: t('Dashboard.AccountSetupStatus.EnableNotifications'),
          onClick: () => {}, // Will be set in component
        },
        secondaryAction: {
          label: t('Dashboard.AccountSetupStatus.MaybeLater'),
          onClick: () => {},
          disabled: true,
        },
      },
    ],
    [currentUser?.organization?.users?.length]
  );

  // Find the first non-completed step to set as initial active step
  const getInitialActiveStep = () => {
    const firstPendingStep = steps.find((step) => step.status === 'pending');

    return firstPendingStep?.id || 'watch';
  };

  // Track step statuses separately from the steps array
  const [stepStatuses, setStepStatuses] = useState<
    Record<StepId, 'done' | 'active' | 'pending'>
  >(() => {
    // Initialize statuses based on initial steps
    const initialStatuses: Record<StepId, 'done' | 'active' | 'pending'> = {
      watch: 'active',
      invite: 'pending',
      quote: 'pending',
      book: 'pending',
      notifications: 'pending',
    };
    // Override with actual statuses from steps
    steps.forEach((step) => {
      initialStatuses[step.id] = step.status;
    });

    return initialStatuses;
  });

  const [selectedStep, setSelectedStep] = useState<StepId>(
    getInitialActiveStep()
  );

  // Create steps with current statuses
  const currentSteps = useMemo(
    () =>
      steps.map((step) => ({
        ...step,
        status: stepStatuses[step.id],
      })),
    [steps, stepStatuses]
  );

  const currentStep =
    currentSteps.find((step) => step.id === selectedStep) || currentSteps[0];

  const handleStepClick = (stepId: StepId) => {
    setSelectedStep(stepId);

    // Update statuses immutably
    setStepStatuses((prevStatuses) => {
      const newStatuses = { ...prevStatuses };

      // Update status only for non-completed steps
      Object.keys(newStatuses).forEach((id) => {
        if (newStatuses[id as StepId] !== 'done') {
          newStatuses[id as StepId] = id === stepId ? 'active' : 'pending';
        }
      });

      return newStatuses;
    });
  };

  const completedSteps =
    currentSteps.filter((step) => step.status === 'done').length + 1;
  const totalSteps = currentSteps.length;

  return (
    <div className="rounded-xl border border-utilityGray200 overflow-hidden bg-white">
      <div
        className="p-4 flex items-center justify-between cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-x-2">
          <h6 className="text-grayLight900 text-lg font-semibold">
            {t('Dashboard.AccountSetupStatus.FinishYourAccountSetup')}
          </h6>
          <div
            className="radial-progress text-[10px] text-primary"
            style={
              {
                '--value': (completedSteps / totalSteps) * 100,
                '--size': '28px',
                '--thickness': '3px',
              } as React.CSSProperties
            }
            role="progressbar"
          >
            <span className="text-textSecondary text-[9px] font-semibold">
              {completedSteps}/{totalSteps}
            </span>
          </div>
        </div>
        <ChevronDown
          className={`w-5 h-5 text-grayLight900 transform transition-transform ${
            isExpanded ? 'rotate-180' : ''
          }`}
        />
      </div>
      {isExpanded && (
        <div className="flex border-t border-utilityGray200">
          <div className="p-8 bg-gray25 w-[450px]">
            <ul>
              {currentSteps.map((step) => (
                <li
                  key={step.id}
                  className={`steps-item steps-item-${step.status} cursor-pointer`}
                  onClick={() => handleStepClick(step.id)}
                >
                  <div className="steps-item-icon-main">
                    <div className="steps-item-icon-wrap">
                      {step.status === 'done' ? (
                        <Check className="w-6 h-6 text-primary" />
                      ) : (
                        step.icon
                      )}
                    </div>
                  </div>
                  <div className="steps-item-name-wrap">{step.menuTitle}</div>
                </li>
              ))}
            </ul>
          </div>
          <div className="p-8 flex flex-1">
            <StepContent
              step={currentStep}
              onWatch={() => setIsWatchVideoModal(true)}
            />
          </div>
        </div>
      )}
      {isWatchVideoModal && (
        <WatchVideoModal
          handleClose={() => setIsWatchVideoModal(false)}
          videoUrl={currentStep.videoUrl}
          videoTitle={currentStep.videoTitle}
        />
      )}
    </div>
  );
};

export default AccountSetupStatus;
