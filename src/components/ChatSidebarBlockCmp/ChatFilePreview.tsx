import { XClose } from '@untitled-ui/icons-react/build/cjs';
import React, { useState, useEffect } from 'react';

import pdf from '../../assets/img/pdf-icon.webp';

interface ChatFilePreviewProps {
  file: File;
  onRemove: () => void;
  showBorder?: boolean;
}

const ChatFilePreview: React.FC<ChatFilePreviewProps> = ({
  file,
  onRemove,
  showBorder = true,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const isImage = file.type.startsWith('image/');
  const isPdf =
    file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

  useEffect(() => {
    if (isImage) {
      const reader = new FileReader();

      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPreviewUrl(null);
    }
  }, [file, isImage]);

  return (
    <div
      className={`${
        showBorder ? 'border-t border-utilityGray200' : ''
      } px-4 py-2 bg-gray50`}
    >
      {isImage && previewUrl ? (
        // Display image preview
        <div className="relative p-2 bg-white rounded-lg border border-utilityGray200">
          <div className="relative group">
            <img
              src={previewUrl}
              alt={file.name}
              className="w-full max-h-48 object-contain rounded"
            />
            <button
              type="button"
              onClick={onRemove}
              className="absolute top-2 right-2 p-1 bg-black bg-opacity-60 hover:bg-opacity-80 rounded-full transition-opacity"
            >
              <XClose className="w-4 h-4 text-white" />
            </button>
          </div>
          <div className="mt-2">
            <p className="text-textSecondary text-xs font-medium truncate">
              {file.name}
            </p>
            <p className="text-grayLight600 text-xs font-normal">
              {(file.size / (1024 * 1024)).toFixed(2)} MB
            </p>
          </div>
        </div>
      ) : (
        // Display file icon for non-images
        <div className="flex items-center gap-x-2 p-2 bg-white rounded-lg border border-utilityGray200">
          <img
            src={isPdf ? pdf : pdf}
            alt="file"
            className="w-8 h-8 object-contain flex-none"
          />
          <div className="flex-1 min-w-0">
            <p className="text-textSecondary text-xs font-medium truncate">
              {file.name}
            </p>
            <p className="text-grayLight600 text-xs font-normal">
              {(file.size / (1024 * 1024)).toFixed(2)} MB
            </p>
          </div>
          <button
            type="button"
            onClick={onRemove}
            className="flex-none p-1 hover:bg-utilityGray100 rounded cursor-pointer"
          >
            <XClose className="w-4 h-4 text-grayLight600" />
          </button>
        </div>
      )}
    </div>
  );
};

export default ChatFilePreview;
