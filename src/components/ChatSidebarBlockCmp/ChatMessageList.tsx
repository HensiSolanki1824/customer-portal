import { MessageChatCircle } from '@untitled-ui/icons-react/build/cjs';
import React, { useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import NotFoundUI from 'src/components/NotFoundUI';

import ChatMessageItem from './ChatMessageItem';
import ChatSkeletonLoader from './ChatSkeletonLoader';
import { ChatDay, Message } from './types';

interface ChatMessageListProps {
  chatDays: ChatDay[];
  isLoadingMore: boolean;
  isLoadingInitial?: boolean;
  onLoadMore: () => void;
  messagesContainerRef: React.RefObject<HTMLDivElement>;
  messagesEndRef: React.RefObject<HTMLDivElement>;
  onResend?: (message: Message) => void;
}

const ChatMessageList: React.FC<ChatMessageListProps> = ({
  chatDays,
  isLoadingMore,
  isLoadingInitial = false,
  onLoadMore,
  messagesContainerRef,
  messagesEndRef,
  onResend,
}) => {
  const { t } = useTranslation();
  const messagesStartRef = useRef<HTMLDivElement>(null);
  const isInitialScrollCompleteRef = useRef(false);
  const lastScrollTopRef = useRef(0);

  useEffect(() => {
    if (!isLoadingInitial && chatDays.length > 0) {
      const enableScrollDetection = setTimeout(() => {
        isInitialScrollCompleteRef.current = true;
        const container = messagesContainerRef.current;

        if (container) {
          lastScrollTopRef.current = container.scrollTop;
        }
      }, 200);

      return () => clearTimeout(enableScrollDetection);
    } else {
      isInitialScrollCompleteRef.current = false;
    }
  }, [isLoadingInitial, chatDays.length]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container || isLoadingInitial) return;

    if (!isInitialScrollCompleteRef.current && chatDays.length > 0) {
      isInitialScrollCompleteRef.current = true;
      lastScrollTopRef.current = container.scrollTop;
    }

    if (!isInitialScrollCompleteRef.current) return;

    let scrollTimeout: NodeJS.Timeout;

    const handleScroll = () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        if (isLoadingMore) {
          console.log('Skipping - already loading');

          return;
        }

        const scrollTop = container.scrollTop;
        const scrollHeight = container.scrollHeight;
        const clientHeight = container.clientHeight;

        const isScrollingUp = scrollTop < lastScrollTopRef.current;
        lastScrollTopRef.current = scrollTop;

        if (!isScrollingUp) {
          return;
        }

        const TOP_THRESHOLD = 5;
        const isAtTop = scrollTop <= TOP_THRESHOLD;
        const isScrollable = scrollHeight > clientHeight;

        if (isAtTop && isScrollable) {
          onLoadMore();
        }
      }, 100);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      clearTimeout(scrollTimeout);
      container.removeEventListener('scroll', handleScroll);
    };
  }, [
    isLoadingMore,
    isLoadingInitial,
    onLoadMore,
    messagesContainerRef,
    chatDays.length,
  ]);

  if (isLoadingInitial) {
    return <ChatSkeletonLoader />;
  }

  // Empty state when no messages
  if (chatDays.length === 0) {
    return (
      <div
        ref={messagesContainerRef}
        className="px-6 py-4 flex-1 overflow-auto custom-scrollbar-v2 flex flex-col min-h-0"
      >
        <NotFoundUI
          containerClassName="!my-4"
          isEmptyBackground={true}
          iconClassName="!hidden"
          iconSecondaryClassName="!flex"
          iconSecondary={<MessageChatCircle className="w-5 h-5 text-primary" />}
          title={t('QuotingHub.Common.No_Customer_Chat_Available')}
          desc={t('QuotingHub.Common.No_Customer_Chat_Available_desc')}
          descClass="!max-w-[390px]"
        />
        <div ref={messagesEndRef} />
      </div>
    );
  }

  return (
    <div
      ref={messagesContainerRef}
      className="px-6 py-4 flex-1 overflow-auto custom-scrollbar-v2 flex flex-col min-h-0"
    >
      {isLoadingMore && (
        <div className="flex justify-center py-3">
          <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary border-t-transparent"></div>
        </div>
      )}
      <div ref={messagesStartRef} />
      <ul className="w-full mt-auto space-y-3">
        {chatDays.map((day, dayIndex) => (
          <React.Fragment key={dayIndex}>
            <li className="flex items-center my-4">
              <span className="h-[1px] bg-utilityGray200 w-full"></span>
              <p className="text-grayLight600 text-xs text-center px-2 text-nowrap">
                {day.date}
              </p>
              <span className="h-[1px] bg-utilityGray200 w-full"></span>
            </li>
            {day.messages.map((msg) => (
              <ChatMessageItem key={msg.id} message={msg} onResend={onResend} />
            ))}
          </React.Fragment>
        ))}
      </ul>
      <div ref={messagesEndRef} />
    </div>
  );
};

export default ChatMessageList;
