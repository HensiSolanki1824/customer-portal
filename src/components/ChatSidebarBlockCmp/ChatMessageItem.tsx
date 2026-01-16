import {
  Download01,
  Image01,
  RefreshCw01,
} from '@untitled-ui/icons-react/build/cjs';
import React from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import { PhotoProvider, PhotoView } from 'react-photo-view';
import { useSelector } from 'react-redux';
import defaultFileType from 'src/assets/img/FileTypeIcons/default-lg.svg';
import ButtonCmp from 'src/components/ButtonCmp';
import TooltipCmp from 'src/components/TooltipCmp';
import { RootState } from 'src/redux/store';
import { getShortName, onError } from 'src/utils/CommonFunctions';

import icon from '../../assets/img/Avatar1.png';
import docx from '../../assets/img/doc.png';
import pdf from '../../assets/img/pdf-icon.png';
import txt from '../../assets/img/txt.png';
import xls from '../../assets/img/xls.png';
import xlsx from '../../assets/img/xlsx.png';

import { Message } from './types';

interface ChatMessageItemProps {
  message: Message;
  onResend?: (message: Message) => void;
}

const ChatMessageItem: React.FC<ChatMessageItemProps> = ({
  message,
  onResend,
}) => {
  const isMe = message.sender === 'me';

  // Get customer online status from Redux
  const customerOnlineStatus = useSelector(
    (state: RootState) => state.basic.customerOnlineStatus
  );

  // Determine which image to display
  const senderImageUrl = message.senderImage || icon;

  // Check if file type is an image
  const isImageType = (type?: string, name?: string): boolean => {
    if (!type && !name) return false;

    // Check by MIME type
    if (type) {
      const imageTypes = [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/gif',
        'image/webp',
        'image/svg+xml',
      ];
      const lowerType = type.toLowerCase();

      if (imageTypes.includes(lowerType) || /^image\//.test(lowerType)) {
        return true;
      }
    }

    // Check by file extension as fallback
    if (name) {
      const lowerName = name.toLowerCase();
      const imageExtensions = [
        '.jpg',
        '.jpeg',
        '.png',
        '.gif',
        '.webp',
        '.svg',
      ];

      return imageExtensions.some((ext) => lowerName.endsWith(ext));
    }

    return false;
  };

  // Check if file type is a PDF
  const isPdfType = (type?: string, name?: string): boolean => {
    if (!type && !name) return false;

    // Check by MIME type
    if (type) {
      const lowerType = type.toLowerCase();

      if (lowerType === 'application/pdf' || lowerType === 'pdf') {
        return true;
      }
    }

    // Check by file extension as fallback
    if (name) {
      const lowerName = name.toLowerCase();

      return lowerName.endsWith('.pdf');
    }

    return false;
  };

  // Handle opening PDF in new tab
  const handleOpenPdf = (url: string) => {
    window.open(url, '_blank');
  };

  // Get file extension from filename
  const getFileExtension = (filename?: string): string => {
    if (!filename) return '';
    const parts = filename.split('.');

    return parts.length > 1 ? parts.pop()!.toLowerCase() : '';
  };

  // Format file size
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Get file icon or image based on file type
  const getFileIcon = (
    fileType?: string,
    filename?: string,
    multipleAttachments = false
  ) => {
    // First check fileType
    if (fileType === 'image') {
      return <Image01 className="w-4 h-4" />;
    }

    // Get extension from filename if fileType is not specific
    const extension = getFileExtension(filename);
    const iconSize = multipleAttachments ? 'w-[100px] h-[100px]' : 'w-10 h-10';

    // Check extension for document types
    switch (extension) {
      case 'pdf':
        return (
          <img src={pdf} alt="PDF" className={`object-contain ${iconSize}`} />
        );
      case 'xls':
        return (
          <img src={xls} alt="Excel" className={`object-contain ${iconSize}`} />
        );
      case 'xlsx':
        return (
          <img
            src={xlsx}
            alt="Excel"
            className={`object-contain ${iconSize}`}
          />
        );
      case 'doc':
      case 'docx':
        return (
          <img
            src={docx}
            alt="Word Document"
            className={`object-contain ${iconSize}`}
          />
        );
      case 'csv':
        return (
          <img src={xls} alt="CSV" className={`object-contain ${iconSize}`} />
        );
      case 'txt':
        return (
          <img
            src={txt}
            alt="Text File"
            className={`object-contain ${iconSize}`}
          />
        );
      default:
        // Fallback to fileType if available
        if (fileType === 'pdf') {
          return (
            <img
              src={defaultFileType}
              alt="Text File"
              className={`object-contain ${
                multipleAttachments ? 'w-[100px] h-[100px]' : 'w-10 h-10'
              }`}
            />
          );
        }

        return (
          <img
            src={defaultFileType}
            alt="Text File"
            className={`object-contain ${
              multipleAttachments ? 'w-[100px] h-[100px]' : 'w-10 h-10'
            }`}
          />
        );
    }
  };

  // Handle download
  const handleDownload = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Download failed:', error);
      // Fallback: open in new tab if download fails
      window.open(url, '_blank');
    }
  };

  // Get attachments array (single or multiple)
  const getAttachments = () => {
    if (message.attachments && message.attachments.length > 0) {
      return message.attachments;
    }

    if (message.attachmentData && message.attachmentName) {
      return [
        {
          data: message.attachmentData,
          name: message.attachmentName,
          size: message.attachmentSize
            ? parseFloat(message.attachmentSize) * 1024 * 1024
            : 0,
          type: message.attachmentType || 'file',
        },
      ];
    }

    return [];
  };

  const attachments = getAttachments();
  const hasAttachments = message.isAttachment && attachments.length > 0;
  const multipleAttachments = attachments.length > 1;

  // Determine if we should show sender and date (simplified - can be enhanced later)
  const showSenderAndDate = true; // Can be calculated based on previous message if needed

  return (
    <li
      className={`flex gap-3 ${isMe ? 'justify-end' : 'max-w-[305px]'}`}
      key={message.id}
    >
      {!isMe && showSenderAndDate && (
        <div className="flex gap-2">
          <div className="w-7 h-7 flex-none relative mt-4">
            {senderImageUrl && senderImageUrl !== icon ? (
              <img
                src={senderImageUrl}
                alt={message.senderName}
                className="w-7 h-7 rounded-full uppercase border-gray-200 border-[1px] bg-utilityGray100 text-primary"
                onError={onError}
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-utilityGray100 text-primary flex items-center justify-center uppercase border-gray-200 border-[1px] flex-none mr-2 text-xs">
                {getShortName(message.senderName)}
              </div>
            )}
            <span
              className={`border border-white rounded-full w-2 h-2 absolute bottom-0 right-0 ${
                customerOnlineStatus !== null && customerOnlineStatus
                  ? 'bg-successSecondary'
                  : 'bg-danger500'
              }`}
            ></span>
          </div>
        </div>
      )}

      <div className={isMe ? 'xl:max-w-[336px] max-w-[230px]' : ''}>
        {showSenderAndDate && (
          <div
            className={`flex items-center w-full mb-1.5 mt-4 ${
              isMe ? 'justify-end gap-2' : ''
            }`}
          >
            {!isMe && (
              <p className="text-grayLight600 font-normal text-xs">
                {message.senderName},&nbsp;
              </p>
            )}
            <p className="text-grayLight600 font-normal text-xs">
              {message.timestamp}
            </p>
          </div>
        )}
        <div
          className={`flex items-center gap-2 w-fit max-w-full ${
            isMe ? 'ml-auto' : ''
          }`}
        >
          {isMe && message?.hasError && onResend && (
            <ButtonCmp
              onClick={() => onResend(message)}
              type="button"
              size="none"
              icon={<RefreshCw01 className="w-4 h-4 text-fgErrorPrimary" />}
            >
              <></>
            </ButtonCmp>
          )}
          <div
            className={`rounded-lg ${
              isMe
                ? `rounded-tr-none xl:p-2.5 p-2 font-normal text-xs bg-primary50 text-grayLight900 mb-0.5 overflow-hidden ${
                    message?.hasError ? 'border border-fgErrorPrimary' : ''
                  }`
                : `rounded-tl-none border border-utilityGray200 p-2.5 text-grayLight900 font-normal text-xs mb-0.5 bg-utilityGray100 ${
                    showSenderAndDate ? '' : 'ml-10'
                  } ${message?.hasError ? 'border border-fgErrorPrimary' : ''}`
            }`}
          >
            {message.message && message.message.trim() !== '' && (
              <div className={`word-break ${hasAttachments ? 'mb-2' : ''}`}>
                {message.message}
              </div>
            )}
            {hasAttachments && (
              <PhotoProvider>
                <div
                  className={`flex flex-wrap gap-2 ${
                    attachments.length > 3 ? 'max-w-[208px]' : ''
                  }`}
                >
                  {attachments.map((attachment, index) => {
                    const isImage = isImageType(
                      attachment.type,
                      attachment.name
                    );

                    // Check if attachment is still uploading (optimistic message without server URL)
                    const isUploading =
                      message.isOptimistic &&
                      !message.hasError &&
                      !attachment.mediaUrl &&
                      !attachment.data;

                    // Use blob URL for optimistic messages, otherwise use server URL
                    const imageUrl = attachment._blobUrl || attachment.data;

                    const handleFileClick = () => {
                      if (imageUrl && !isUploading) {
                        if (isPdfType(attachment.type, attachment.name)) {
                          handleOpenPdf(imageUrl);
                        } else {
                          window.open(imageUrl, '_blank');
                        }
                      }
                    };

                    return (
                      <div key={index} className="max-w-full">
                        {isImage && imageUrl ? (
                          <div className="relative group w-[100px] h-[100px] flex items-center justify-center">
                            <PhotoView src={imageUrl}>
                              <img
                                src={imageUrl}
                                alt={attachment.name}
                                className="w-full h-full rounded-lg border border-utilityGray200 cursor-pointer hover:opacity-90 transition-opacity object-cover"
                                onError={onError}
                              />
                            </PhotoView>
                            {isUploading ? (
                              <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 rounded-lg">
                                <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent"></div>
                              </div>
                            ) : (
                              imageUrl && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDownload(imageUrl, attachment.name);
                                  }}
                                  className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center w-[22px] h-[22px] rounded-full bg-white shadow-lgc text-textSecondary hover:text-primary"
                                >
                                  <Download01 className="w-[13px] h-[13px]" />
                                </button>
                              )
                            )}
                          </div>
                        ) : (
                          <TooltipCmp
                            message={
                              multipleAttachments ? attachment.name : null
                            }
                          >
                            <div
                              className={`flex items-center gap-3 relative group ${
                                isUploading
                                  ? 'cursor-wait'
                                  : 'cursor-pointer hover:opacity-90 transition-opacity'
                              }`}
                              onClick={handleFileClick}
                            >
                              <div className="relative">
                                {getFileIcon(
                                  attachment.type,
                                  attachment.name,
                                  multipleAttachments
                                )}
                                {isUploading && multipleAttachments && (
                                  <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-40 rounded-lg">
                                    <div className="animate-spin rounded-full h-8 w-8 border-3 border-white border-t-transparent"></div>
                                  </div>
                                )}
                              </div>
                              {!multipleAttachments && (
                                <div className="flex-1 overflow-hidden">
                                  <p className="text-xs leading-[1.5] font-normal text-grayLight900 truncate">
                                    {attachment.name}
                                  </p>
                                  {attachment.size && !isUploading && (
                                    <p className="text-xs leading-[1.5] text-gray500 font-normal">
                                      {formatFileSize(attachment.size)}
                                    </p>
                                  )}
                                  {isUploading && (
                                    <p className="text-xs leading-[1.5] text-primary font-normal flex items-center gap-1">
                                      <span className="animate-pulse">
                                        Uploading...
                                      </span>
                                    </p>
                                  )}
                                </div>
                              )}
                              {isUploading && !multipleAttachments ? (
                                <div className="flex-none">
                                  <div className="inline-flex items-center justify-center w-8 h-8">
                                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-primary border-t-transparent"></div>
                                  </div>
                                </div>
                              ) : (
                                imageUrl && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDownload(imageUrl, attachment.name);
                                    }}
                                    className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center w-[22px] h-[22px] rounded-full bg-white shadow-lgc text-textSecondary hover:text-primary"
                                  >
                                    <Download01 className="w-[13px] h-[13px]" />
                                  </button>
                                )
                              )}
                            </div>
                          </TooltipCmp>
                        )}
                      </div>
                    );
                  })}
                </div>
              </PhotoProvider>
            )}
          </div>
        </div>
      </div>
    </li>
  );
};

export default ChatMessageItem;
