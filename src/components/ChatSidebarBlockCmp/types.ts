export interface Message {
  id: string;
  sender: string;
  senderName: string;
  senderImage?: string; // Full URL to sender's profile image
  message: string;
  timestamp: string;
  isAttachment?: boolean;
  attachmentName?: string;
  attachmentSize?: string;
  attachmentType?: string;
  attachmentData?: string; // Base64 data URL for images/files
  attachments?: Array<{
    data: string;
    name: string;
    size: number;
    type: string;
    mediaUrl?: string; // Server URL once uploaded
    _blobUrl?: string; // Temporary blob URL for image preview
  }>; // Multiple attachments
  isOptimistic?: boolean; // True when message is pending socket confirmation
  hasError?: boolean; // True if there was an error sending
  _fileObjects?: File[]; // Store original File objects for resending
}

export interface ChatDay {
  date: string;
  messages: Message[];
}
