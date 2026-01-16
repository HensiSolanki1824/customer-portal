import React, { useRef, useState, useEffect, useLayoutEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useParams } from 'react-router-dom';
import { setCustomerOnlineStatus } from 'src/redux/basic.slice';
import { RootState } from 'src/redux/store';
import { getChatMessages } from 'src/services/ChatService';
import WalToast from 'src/utils/WalToast';

import ChatHeader from './ChatHeader';
import ChatInput from './ChatInput';
import ChatMessageList from './ChatMessageList';
import { Message, ChatDay } from './types';
import { groupMessagesByDate, formatTime, MESSAGES_PER_PAGE } from './utils';

interface ChatSidebarBlockCmpProps {
  quoteId?: number | string;
}

const ChatSidebarBlockCmp = ({
  quoteId: quoteIdProp,
}: ChatSidebarBlockCmpProps = {}) => {
  const location = useLocation();
  const { id } = useParams();
  const dispatch = useDispatch();

  // Get quoteId from prop, location state, or route params
  const quoteId = quoteIdProp || location?.state?.id || id;
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const shouldScrollToBottomRef = useRef(true);

  // Get socket from Redux state
  const {
    socketIo,
    isSocketConnected,
    customerOnlineStatus,
    isUserRoomJoined,
  } = useSelector((state: RootState) => state.basic);

  const { currentUser } = useSelector((state: RootState) => state.auth);

  // Calculate if chat is disabled (not connected or not joined room)
  const isChatDisabled = !isSocketConnected || !isUserRoomJoined;

  const [messageInput, setMessageInput] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatDays, setChatDays] = useState<ChatDay[]>([]);
  const [chatGroupId, setChatGroupId] = useState<string>('');
  const [lastId, setLastId] = useState<string | null>(null);

  const hasMoreMessagesRef = useRef(true);
  const currentPageRef = useRef(1);
  const isLoadingMoreRef = useRef(false);
  const lastIdRef = useRef<string | null>(null);

  useEffect(() => {
    hasMoreMessagesRef.current = hasMoreMessages;
  }, [hasMoreMessages]);

  useEffect(() => {
    currentPageRef.current = currentPage;
  }, [currentPage]);

  useEffect(() => {
    isLoadingMoreRef.current = isLoadingMore;
  }, [isLoadingMore]);

  useEffect(() => {
    lastIdRef.current = lastId;
  }, [lastId]);

  const scrollToBottom = (instant = false) => {
    if (instant) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
    } else {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const normalizeFileType = (type?: string, fileName?: string): string => {
    if (!type && !fileName) return 'file';

    if (type && type.includes('/')) {
      return type;
    }

    const extension = fileName
      ? fileName.split('.').pop()?.toLowerCase()
      : type?.toLowerCase();

    if (!extension) return type || 'file';

    const mimeTypeMap: { [key: string]: string } = {
      // Images
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp',
      svg: 'image/svg+xml',
      bmp: 'image/bmp',
      ico: 'image/x-icon',

      // Documents
      pdf: 'application/pdf',
      doc: 'application/msword',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      xls: 'application/vnd.ms-excel',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      ppt: 'application/vnd.ms-powerpoint',
      pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      txt: 'text/plain',
      csv: 'text/csv',
    };

    return mimeTypeMap[extension] || type || 'file';
  };

  const transformApiMessage = (apiMessage: any): Message => {
    // Extract message text - handle both string and object formats
    let messageText = '';

    if (
      typeof apiMessage?.content === 'object' &&
      apiMessage?.content !== null
    ) {
      messageText = apiMessage?.content?.message || '';
    } else {
      messageText = apiMessage?.content || apiMessage?.message || '';
    }

    const senderId = apiMessage?.senderId;

    const sender = apiMessage?.sender || apiMessage?.userInfo;
    let senderName = 'Other';
    let senderImage: string | undefined;

    if (sender) {
      if (sender.firstName && sender.lastName) {
        senderName = `${sender.firstName} ${sender.lastName}`;
      } else if (sender.firstName) {
        senderName = sender.firstName;
      } else if (sender.lastName) {
        senderName = sender.lastName;
      } else if (sender.displayName || sender.name) {
        senderName = sender.displayName || sender.name;
      }

      if (sender.image) {
        if (
          sender.image.startsWith('http://') ||
          sender.image.startsWith('https://')
        ) {
          senderImage = sender.image;
        } else if (sender.imageUrl) {
          senderImage = `${sender.imageUrl}${sender.image}`;
        }
      }
    } else {
      senderName = apiMessage?.senderName || 'Other';
    }

    const messageId = apiMessage?.id?.toString() || Date.now().toString();

    // Use updatedAt if available, otherwise createdAt
    const timestamp = apiMessage?.updatedAt
      ? formatTime(new Date(apiMessage.updatedAt))
      : apiMessage?.createdAt
      ? formatTime(new Date(apiMessage.createdAt))
      : formatTime();

    // Check if message is from current user
    const senderType = apiMessage?.senderType;
    const isFromMe =
      (senderId === currentUser?.id ||
        senderId?.toString() === currentUser?.id?.toString()) &&
      senderType === 'customer';

    // Check if message has attachment
    const isAttachment =
      apiMessage?.messageType !== 'text' ||
      !!apiMessage?.metadata ||
      !!apiMessage?.attachment ||
      !!apiMessage?.attachments ||
      !!apiMessage?.fileData;

    // Process attachments
    let attachmentsData:
      | Array<{
          data: string;
          name: string;
          size: number;
          type: string;
        }>
      | undefined;

    if (apiMessage?.attachments && Array.isArray(apiMessage.attachments)) {
      attachmentsData = apiMessage.attachments.map((att: any, idx: number) => {
        const fileName =
          att.name ||
          att.orignalName ||
          att.fileName ||
          apiMessage?.metadataArray?.[idx]?.fileName ||
          'file';
        const rawType =
          att.mimeType ||
          att.type ||
          att.fileType ||
          apiMessage?.metadataArray?.[idx]?.fileType ||
          'file';

        let attachmentData = '';

        if (att.mediaUrl && att.media) {
          attachmentData = `${att.mediaUrl}/${att.media}`;
        } else {
          attachmentData =
            att.data ||
            att.base64 ||
            apiMessage?.fileData?.[idx]?.data ||
            apiMessage?.fileData?.[idx]?.base64 ||
            '';
        }

        return {
          data: attachmentData,
          name: fileName,
          size:
            parseInt(att.fileSize) ||
            att.size ||
            att.fileSizeNumber ||
            apiMessage?.metadataArray?.[idx]?.fileSize ||
            0,
          type: normalizeFileType(rawType, fileName),
        };
      });
    } else if (
      apiMessage?.attachment ||
      apiMessage?.metadata ||
      apiMessage?.fileData
    ) {
      const att = apiMessage.attachment || apiMessage.fileData || {};
      const fileName =
        att.name ||
        att.orignalName ||
        att.fileName ||
        apiMessage?.metadata?.fileName ||
        'file';
      const rawType =
        att.mimeType ||
        att.type ||
        att.fileType ||
        apiMessage?.metadata?.fileType ||
        apiMessage?.messageType ||
        'file';

      let attachmentData = '';

      if (att.mediaUrl && att.media) {
        attachmentData = `${att.mediaUrl}/${att.media}`;
      } else {
        attachmentData =
          att.data ||
          att.base64 ||
          apiMessage?.attachment?.data ||
          apiMessage?.attachment?.base64 ||
          apiMessage?.attachment ||
          apiMessage?.fileData?.data ||
          apiMessage?.fileData?.base64 ||
          apiMessage?.fileData ||
          '';
      }

      attachmentsData = [
        {
          data: attachmentData,
          name: fileName,
          size:
            parseInt(att.fileSize) ||
            att.size ||
            att.fileSizeNumber ||
            apiMessage?.metadata?.fileSize ||
            0,
          type: normalizeFileType(rawType, fileName),
        },
      ];
    }

    return {
      id: messageId,
      sender: isFromMe ? 'me' : 'other',
      senderName: isFromMe ? 'You' : senderName,
      senderImage: isFromMe ? undefined : senderImage,
      message: messageText,
      timestamp: timestamp,
      isAttachment: isAttachment,
      attachmentName:
        apiMessage?.metadata?.fileName ||
        apiMessage?.attachment?.name ||
        (attachmentsData && attachmentsData.length === 1
          ? attachmentsData[0].name
          : undefined),
      attachmentSize: apiMessage?.metadata?.fileSize
        ? `${(apiMessage.metadata.fileSize / (1024 * 1024)).toFixed(2)} MB`
        : apiMessage?.attachment?.size
        ? `${(apiMessage.attachment.size / (1024 * 1024)).toFixed(2)} MB`
        : attachmentsData && attachmentsData.length === 1
        ? `${(attachmentsData[0].size / (1024 * 1024)).toFixed(2)} MB`
        : undefined,
      attachmentType:
        apiMessage?.metadata?.fileType ||
        apiMessage?.attachment?.type ||
        apiMessage?.messageType ||
        (attachmentsData && attachmentsData.length === 1
          ? attachmentsData[0].type
          : undefined),
      attachmentData:
        attachmentsData && attachmentsData.length === 1
          ? attachmentsData[0].data
          : undefined,
      attachments: attachmentsData,
      isOptimistic: false,
      hasError: false,
    };
  };

  useEffect(() => {
    const fetchMessages = async () => {
      if (!quoteId) {
        setIsLoadingInitial(false);

        return;
      }

      try {
        setIsLoadingInitial(true);
        const response = await getChatMessages(quoteId, {
          page: 1,
          limit: MESSAGES_PER_PAGE,
        });

        const messagesData =
          response?.data?.data?.messages || response?.data?.messages || [];
        const pagination =
          response?.data?.data?.pagination || response?.data?.pagination || {};

        const chatGroupIdValue =
          response?.data?.data?.chatGroupId || response?.data?.chatGroupId;

        if (chatGroupIdValue) {
          setChatGroupId(chatGroupIdValue);
        }

        const hasMore = pagination.hasMore || pagination.hasNextPage || false;
        const transformedMessages: Message[] =
          messagesData.map(transformApiMessage);

        transformedMessages.sort((a, b) => parseInt(a.id) - parseInt(b.id));

        setMessages(transformedMessages);
        setCurrentPage(1);
        currentPageRef.current = 1;

        const initialLastId =
          pagination.nextCursor ||
          pagination.lastId ||
          (transformedMessages.length > 0 ? transformedMessages[0].id : null);

        if (initialLastId) {
          setLastId(initialLastId);
          lastIdRef.current = initialLastId;
        }

        setHasMoreMessages(hasMore);
        hasMoreMessagesRef.current = hasMore;

        const initialDays = groupMessagesByDate(transformedMessages);
        setChatDays(initialDays);
      } catch (error: any) {
        console.error('Error fetching messages:', error);
        setMessages([]);
        setChatDays([]);
        setHasMoreMessages(false);
      } finally {
        setIsLoadingInitial(false);
      }
    };

    fetchMessages();
  }, [quoteId, currentUser]);

  // Use useLayoutEffect to scroll to bottom synchronously before paint
  // This prevents the visible "jump" from top to bottom on initial load
  useLayoutEffect(() => {
    if (!isLoadingInitial && chatDays.length > 0) {
      const container = messagesContainerRef.current;

      if (container) {
        container.scrollTop = container.scrollHeight;
      }
    }
  }, [isLoadingInitial, chatDays.length]);

  // Use useLayoutEffect to scroll synchronously when new messages arrive
  useLayoutEffect(() => {
    if (shouldScrollToBottomRef.current && !isLoadingInitial) {
      scrollToBottom(true);
      shouldScrollToBottomRef.current = false;
    }
  }, [chatDays, isLoadingInitial]);

  const pendingMessageRef = useRef<{ tempId: string; content: string } | null>(
    null
  );

  const loadMoreMessages = React.useCallback(async () => {
    if (isLoadingMoreRef.current || !hasMoreMessagesRef.current || !quoteId) {
      return;
    }

    setIsLoadingMore(true);
    isLoadingMoreRef.current = true;
    shouldScrollToBottomRef.current = false;

    try {
      const container = messagesContainerRef.current;
      const previousScrollHeight = container?.scrollHeight || 0;

      const nextPage = currentPageRef.current + 1;

      const apiParams: any = {
        page: nextPage,
        limit: MESSAGES_PER_PAGE,
      };

      if (lastIdRef.current) {
        apiParams.lastId = lastIdRef.current;
      }

      const response = await getChatMessages(quoteId, apiParams);

      const messagesData =
        response?.data?.data?.messages || response?.data?.messages || [];
      const pagination =
        response?.data?.data?.pagination || response?.data?.pagination || {};

      const chatGroupIdFromResponse =
        response?.data?.data?.chatGroupId || response?.data?.chatGroupId;

      if (chatGroupIdFromResponse && !chatGroupId) {
        setChatGroupId(chatGroupIdFromResponse);
      }

      const hasMore = pagination.hasMore || pagination.hasNextPage || false;

      const newMessages: Message[] = messagesData.map(transformApiMessage);

      newMessages.sort((a, b) => parseInt(a.id) - parseInt(b.id));
      setMessages((prev) => {
        const existingIds = new Set(prev.map((msg) => msg.id));
        const uniqueNewMessages = newMessages.filter(
          (msg) => !existingIds.has(msg.id)
        );

        console.log('Unique new messages to add:', uniqueNewMessages.length);

        const updated = [...uniqueNewMessages, ...prev];

        updated.sort((a, b) => parseInt(a.id) - parseInt(b.id));

        const newLastId =
          pagination.nextCursor ||
          pagination.lastId ||
          (updated.length > 0 ? updated[0].id : null);

        if (newLastId) {
          setLastId(newLastId);
          lastIdRef.current = newLastId;
          console.log('Updated lastId to:', newLastId);
        }

        const updatedDays = groupMessagesByDate(updated);
        setChatDays(updatedDays);

        const shouldHaveMore = hasMore;

        setHasMoreMessages(shouldHaveMore);
        hasMoreMessagesRef.current = shouldHaveMore;

        setCurrentPage(nextPage);
        currentPageRef.current = nextPage;

        setTimeout(() => {
          if (container) {
            const newScrollHeight = container.scrollHeight;
            const scrollDifference = newScrollHeight - previousScrollHeight;
            container.scrollTop = scrollDifference;
          }
          setIsLoadingMore(false);
          isLoadingMoreRef.current = false;
        }, 50);

        return updated;
      });
    } catch (error: any) {
      console.error('Error loading more messages:', error);
      setIsLoadingMore(false);
      isLoadingMoreRef.current = false;
      setHasMoreMessages(false);
      hasMoreMessagesRef.current = false;
    }
  }, [quoteId, currentUser, transformApiMessage]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!messageInput.trim() && selectedFiles.length === 0) return;

    const messageText = messageInput.trim();
    const filesToSend = [...selectedFiles];

    // Clear input and files immediately
    setMessageInput('');
    setSelectedFiles([]);

    // Create optimistic message ID
    const tempId = `temp-${Date.now()}`;
    let attachmentsData:
      | Array<{
          data: string;
          name: string;
          size: number;
          type: string;
          _blobUrl?: string;
        }>
      | undefined;

    // Process files for optimistic message preview
    if (filesToSend.length > 0) {
      attachmentsData = filesToSend.map((file) => {
        const isImage = file.type.startsWith('image/');
        const blobUrl = isImage ? URL.createObjectURL(file) : undefined;

        return {
          data: '',
          name: file.name,
          size: file.size,
          type: file.type,
          _blobUrl: blobUrl,
        };
      });
    }

    // Check if chat is disabled BEFORE creating the message
    // This ensures the message shows with error state immediately
    const shouldShowError = isChatDisabled;

    // Create optimistic message with correct error state from the start
    const optimisticMessage: Message = {
      id: tempId,
      sender: 'me',
      senderName: 'You',
      message: messageText,
      timestamp: formatTime(),
      isAttachment: filesToSend.length > 0,
      attachments: attachmentsData,
      isOptimistic: true,
      hasError: shouldShowError,
      _fileObjects: filesToSend,
    };

    setMessages((prev) => {
      const updated = [...prev, optimisticMessage];
      const updatedDays = groupMessagesByDate(updated);
      setChatDays(updatedDays);

      return updated;
    });

    pendingMessageRef.current = { tempId, content: messageText };
    shouldScrollToBottomRef.current = true;

    // If chat is disabled, don't proceed with sending
    if (isChatDisabled) {
      return;
    }

    const fileAttachments: Array<{
      base64: string;
      metadata: { fileName: string; fileSize: number; fileType: string };
    }> = [];

    if (filesToSend.length > 0) {
      try {
        const filePromises = filesToSend.map(
          (file): Promise<{ base64: string; metadata: any }> =>
            new Promise((resolve, reject) => {
              const reader = new FileReader();

              reader.onload = () => {
                const result = reader.result as string;
                const dataUrl = result;

                const fileName = file.name;
                const fileSize = file.size;
                const fileType =
                  file.type ||
                  fileName.split('.').pop()?.toLowerCase() ||
                  'file';

                resolve({
                  base64: dataUrl,
                  metadata: {
                    fileName: fileName,
                    fileSize: fileSize,
                    fileType: fileType,
                  },
                });
              };
              reader.onerror = reject;
              reader.readAsDataURL(file);
            })
        );

        const results = await Promise.all(filePromises);
        fileAttachments.push(...results);
      } catch (error) {
        console.error('Error reading files:', error);

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === tempId
              ? { ...msg, hasError: true, isOptimistic: true }
              : msg
          )
        );

        WalToast.error(
          'File upload failed',
          'Failed to read files. Please try again.'
        );

        return;
      }
    }

    const messageType =
      filesToSend.length > 0
        ? fileAttachments[0]?.metadata?.fileType || 'file'
        : 'text';

    // Chat is enabled, send via socket
    if (socketIo && quoteId) {
      const socketPayload: any = {
        quoteId: Number(quoteId),
        content: {
          message: messageText,
        },
        participantType: 'customer',
        senderId: currentUser?.id || '',
        groupId: chatGroupId || '',
        chatType: 'customer',
        messageType: messageType,
      };

      if (fileAttachments.length > 0) {
        socketPayload.attachments = fileAttachments.map((f) => ({
          data: f.base64,
          name: f.metadata.fileName,
          size: f.metadata.fileSize,
          type: f.metadata.fileType,
        }));
      }

      socketIo._raw.emit('sendChatMessage', socketPayload, (response: any) => {
        if (response?.error || !response?.success) {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === tempId
                ? { ...msg, hasError: true, isOptimistic: true }
                : msg
            )
          );
        }
      });
    }
  };

  useEffect(() => {
    if (socketIo && quoteId) {
      socketIo.request(
        {
          method: 'POST',
          url: '/subscribe/joinRoom',
          data: {
            roomNames: [`quote_customer_${quoteId}`],
          },
        },
        (response: any) => {
          console.log('✅ Socket Response joinRoom:', response);
        }
      );

      const handleMessageReceived = (data2: any) => {
        console.log('📨 Message received from socket:', data2);

        const newMessage = transformApiMessage(data2);

        const isFromCurrentUser =
          data2.senderId === currentUser?.id ||
          data2.senderId?.toString() === currentUser?.id?.toString();

        setMessages((prev) => {
          const existingMessageById = prev.find(
            (msg) => msg.id === newMessage.id
          );

          if (existingMessageById) {
            if (existingMessageById.isOptimistic) {
              const updated = prev.map((msg) => {
                if (msg.id === newMessage.id) {
                  return newMessage;
                }

                return msg;
              });

              if (
                pendingMessageRef.current?.tempId === existingMessageById.id
              ) {
                pendingMessageRef.current = null;
              }

              const updatedDays = groupMessagesByDate(updated);
              setChatDays(updatedDays);

              return updated;
            }

            return prev;
          }

          if (isFromCurrentUser) {
            const messageContent = newMessage.message.trim().toLowerCase();
            let matchingOptimistic = null;

            if (pendingMessageRef.current) {
              matchingOptimistic = prev.find(
                (msg) =>
                  msg.id === pendingMessageRef.current?.tempId &&
                  msg.isOptimistic &&
                  msg.sender === 'me'
              );
            }

            if (!matchingOptimistic) {
              matchingOptimistic = prev.find((msg) => {
                if (!msg.isOptimistic || msg.sender !== 'me') {
                  return false;
                }

                const msgContent = msg.message?.trim().toLowerCase() || '';
                const contentMatches =
                  msgContent === messageContent ||
                  (msgContent === '' &&
                    data2.attachments?.length > 0 &&
                    msg.attachments?.length > 0);

                return contentMatches;
              });
            }

            if (matchingOptimistic) {
              if (pendingMessageRef.current?.tempId === matchingOptimistic.id) {
                pendingMessageRef.current = null;
              }

              const updated = prev.map((msg) => {
                if (msg.id === matchingOptimistic.id) {
                  return newMessage;
                }

                return msg;
              });

              const updatedDays = groupMessagesByDate(updated);
              setChatDays(updatedDays);

              return updated;
            } else {
              console.log('❌ No matching optimistic message found');
            }
          }

          const updated = [...prev, newMessage];

          const updatedDays = groupMessagesByDate(updated);
          setChatDays(updatedDays);

          return updated;
        });

        shouldScrollToBottomRef.current = true;
      };

      socketIo.on('message', handleMessageReceived);

      return () => {
        if (socketIo) {
          socketIo.off('message', handleMessageReceived);
        }
      };
    }
  }, [socketIo, currentUser, quoteId]);

  useEffect(() => {
    if (socketIo) {
      const handleStatusUpdate = (data: any) => {
        console.log('Status update received:', data);

        const status =
          data?.onlineStatus || data?.status || data?.isOnline || data?.online;
        // const userId = data?.userId || data?.id;

        // if (userId) {
        const isOnline =
          process.env.REACT_APP_FORCE_ONLINE === 'true' ||
          status === 'online' ||
          status === true ||
          status === 'Online';
        dispatch(setCustomerOnlineStatus(isOnline));
        // }
      };

      socketIo.on('userStatusUpdate', handleStatusUpdate);

      // Also listen for connect/disconnect to update status
      const handleConnect = () => {
        dispatch(setCustomerOnlineStatus(true));
      };

      const handleDisconnect = () => {
        console.log('Socket disconnected - setting status to offline');
        dispatch(setCustomerOnlineStatus(false));
      };

      socketIo.on('connect', handleConnect);
      socketIo.on('disconnect', handleDisconnect);

      // Set initial status based on socket connection
      if (isSocketConnected) {
        dispatch(setCustomerOnlineStatus(true));
      }

      // Cleanup: remove event listeners when component unmounts or socketIo changes
      return () => {
        if (socketIo) {
          socketIo.off('customerStatusUpdate', handleStatusUpdate);
          socketIo.off('userStatusUpdate', handleStatusUpdate);
          socketIo.off('connect', handleConnect);
          socketIo.off('disconnect', handleDisconnect);
        }
      };
    }
  }, [socketIo, isSocketConnected, currentUser, dispatch]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;

    if (!files || files.length === 0) return;

    const MAX_FILES = 4;
    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

    // Check if adding new files would exceed the limit
    const remainingSlots = MAX_FILES - selectedFiles.length;

    if (remainingSlots <= 0) {
      WalToast.error(
        'File Limit Reached',
        `You can only attach up to ${MAX_FILES} files at a time.`
      );
      e.target.value = '';

      return;
    }

    if (files.length > remainingSlots) {
      WalToast.error(
        'File Limit Exceeded',
        `You can only add ${remainingSlots} more file(s). Maximum ${MAX_FILES} files allowed.`
      );
    }

    // Only process files up to the remaining slots
    const filesToProcess = Array.from(files).slice(0, remainingSlots);

    const ALLOWED_TYPES = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/webp',
      'image/svg+xml',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/plain',
      'text/csv',
    ];

    const validFiles: File[] = [];
    const invalidFiles: string[] = [];
    const invalidTypeFiles: string[] = [];

    filesToProcess.forEach((file) => {
      // Validate file type first
      if (!ALLOWED_TYPES.includes(file.type)) {
        invalidTypeFiles.push(file.name);

        return;
      }

      // Validate file size
      if (file.size > MAX_FILE_SIZE) {
        invalidFiles.push(
          `${file.name} (${(file.size / (1024 * 1024)).toFixed(2)} MB)`
        );

        return;
      }

      validFiles.push(file);
    });

    // Show error message if there are invalid file types
    if (invalidTypeFiles.length > 0) {
      WalToast.error(
        'Invalid File Type',
        `The following file(s) are not allowed: ${invalidTypeFiles.join(
          ', '
        )}. Only images and documents (PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT, CSV) are allowed.`
      );
    }

    // Show error message if there are invalid files (size)
    if (invalidFiles.length > 0) {
      WalToast.error(
        'File Size Limit Exceeded',
        `The following file(s) exceed the 5 MB limit: ${invalidFiles.join(
          ', '
        )}. Please select files smaller than 5 MB.`
      );
    }

    // Add only valid files
    if (validFiles.length > 0) {
      setSelectedFiles((prev) => [...prev, ...validFiles]);
    }

    // Reset input to allow selecting the same file again
    e.target.value = '';
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRemoveAllFiles = () => {
    setSelectedFiles([]);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageInput(e.target.value);
  };

  const handleResendMessage = async (failedMessage: Message) => {
    // Create a new temp ID
    const tempId = `temp-${Date.now()}`;
    const filesToResend = failedMessage._fileObjects || [];

    // Recreate blob URLs for image previews if files exist
    let updatedAttachments = failedMessage.attachments;

    if (filesToResend.length > 0 && updatedAttachments) {
      updatedAttachments = updatedAttachments.map((att, index) => {
        const file = filesToResend[index];

        if (file && file.type.startsWith('image/')) {
          const blobUrl = URL.createObjectURL(file);

          return {
            ...att,
            _blobUrl: blobUrl,
          };
        }

        return att;
      });
    }

    // Check if chat is disabled BEFORE updating the message
    const shouldShowError = isChatDisabled;

    // Update the message with correct error state from the start
    setMessages((prev) => {
      const updated = prev.map((msg) =>
        msg.id === failedMessage.id
          ? {
              ...msg,
              id: tempId,
              hasError: shouldShowError,
              isOptimistic: true,
              attachments: updatedAttachments,
              _fileObjects: filesToResend,
            }
          : msg
      );
      const updatedDays = groupMessagesByDate(updated);
      setChatDays(updatedDays);

      return updated;
    });

    pendingMessageRef.current = { tempId, content: failedMessage.message };

    // If chat is disabled, don't proceed with sending
    if (isChatDisabled) {
      return;
    }

    // Prepare file attachments
    const fileAttachments: Array<{
      base64: string;
      metadata: { fileName: string; fileSize: number; fileType: string };
    }> = [];

    if (filesToResend.length > 0) {
      try {
        const filePromises = filesToResend.map(
          (file): Promise<{ base64: string; metadata: any }> =>
            new Promise((resolve, reject) => {
              const reader = new FileReader();

              reader.onload = () => {
                const result = reader.result as string;

                resolve({
                  base64: result,
                  metadata: {
                    fileName: file.name,
                    fileSize: file.size,
                    fileType:
                      file.type ||
                      file.name.split('.').pop()?.toLowerCase() ||
                      'file',
                  },
                });
              };
              reader.onerror = reject;
              reader.readAsDataURL(file);
            })
        );

        const results = await Promise.all(filePromises);
        fileAttachments.push(...results);
      } catch (error) {
        console.error('Error reading files:', error);

        // Mark as failed again
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === tempId
              ? { ...msg, hasError: true, isOptimistic: true }
              : msg
          )
        );

        WalToast.error(
          'File upload failed',
          'Failed to read files. Please try again.'
        );

        return;
      }
    }

    const messageType =
      filesToResend.length > 0
        ? fileAttachments[0]?.metadata?.fileType || 'file'
        : 'text';

    if (socketIo && quoteId) {
      const socketPayload: any = {
        quoteId: Number(quoteId),
        content: {
          message: failedMessage.message,
        },
        participantType: 'customer',
        senderId: currentUser?.id || '',
        groupId: chatGroupId || '',
        chatType: 'customer',
        messageType: messageType,
      };

      if (fileAttachments.length > 0) {
        socketPayload.attachments = fileAttachments.map((f) => ({
          data: f.base64,
          name: f.metadata.fileName,
          size: f.metadata.fileSize,
          type: f.metadata.fileType,
        }));
      }

      socketIo._raw.emit('sendChatMessage', socketPayload, (response: any) => {
        console.log('✅ Socket Response (Resend):', response);

        // Check if there was an error
        if (response?.error || !response?.success) {
          // Mark as failed - user can resend again
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === tempId
                ? { ...msg, hasError: true, isOptimistic: true }
                : msg
            )
          );
        }
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      <div className="w-full rounded-xl border border-gray100 bg-gray25 flex flex-col h-full min-h-[400px] max-h-[calc(100vh-200px)]">
        <ChatHeader
          userName={
            currentUser?.salesRep?.salesrepname
              ? `Chat with ${currentUser.salesRep.salesrepname}`
              : 'Chat with Nour'
          }
          userImage={currentUser?.salesRep?.image}
          isOnline={
            customerOnlineStatus !== null ? customerOnlineStatus : false
          }
        />
        <ChatMessageList
          chatDays={chatDays}
          isLoadingMore={isLoadingMore}
          isLoadingInitial={isLoadingInitial}
          onLoadMore={loadMoreMessages}
          messagesContainerRef={messagesContainerRef}
          messagesEndRef={messagesEndRef}
          onResend={handleResendMessage}
        />
        <ChatInput
          messageInput={messageInput}
          selectedFiles={selectedFiles}
          onMessageChange={handleInputChange}
          onFileSelect={handleFileChange}
          onFileRemove={handleRemoveFile}
          onRemoveAll={handleRemoveAllFiles}
          onSend={handleSendMessage}
          onKeyDown={handleKeyDown}
        />
      </div>
    </>
  );
};

export default ChatSidebarBlockCmp;
