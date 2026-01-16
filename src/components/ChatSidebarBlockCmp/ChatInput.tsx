import { Attachment01, Send01, X } from '@untitled-ui/icons-react/build/cjs';
import React, { useRef, useState, useEffect } from 'react';

import ButtonCmp from '../ButtonCmp';
import InputText from '../InputText/InputText';

interface ChatInputProps {
  messageInput: string;
  selectedFiles: File[];
  onMessageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFileRemove: (index: number) => void;
  onRemoveAll: () => void;
  onSend: (e?: React.FormEvent) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

const ChatInput: React.FC<ChatInputProps> = ({
  messageInput,
  selectedFiles,
  onMessageChange,
  onFileSelect,
  onFileRemove,
  onRemoveAll,
  onSend,
  onKeyDown,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [filePreviews, setFilePreviews] = useState<
    Array<{ file: File; preview: string | null }>
  >([]);

  useEffect(() => {
    selectedFiles.forEach((file) => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();

        reader.onloadend = () => {
          setFilePreviews((prev) => {
            const existing = prev.find((p) => p.file === file);
            if (existing) return prev;

            return [...prev, { file, preview: reader.result as string }];
          });
        };
        reader.readAsDataURL(file);
      } else {
        setFilePreviews((prev) => {
          const existing = prev.find((p) => p.file === file);
          if (existing) return prev;

          return [...prev, { file, preview: null }];
        });
      }
    });

    // Remove previews for files that are no longer selected
    setFilePreviews((prev) =>
      prev.filter((p) => selectedFiles.includes(p.file))
    );
  }, [selectedFiles]);

  const handleAttachmentClick = () => {
    fileInputRef.current?.click();
  };

  const getPreview = (file: File) =>
    filePreviews.find((p) => p.file === file)?.preview || null;

  return (
    <form onSubmit={onSend} className="flex-none">
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        onChange={onFileSelect}
        accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv"
        multiple
      />
      {selectedFiles.length > 0 && (
        <div className="border-t border-utilityGray200 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs text-grayLight600">
              {selectedFiles.length} file(s) selected
            </p>
            <ButtonCmp
              type="button"
              size="none"
              onClick={onRemoveAll}
              className="!shadow-none btn-link-outline-primary !text-danger700"
            >
              Remove All
            </ButtonCmp>
          </div>
          <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto custom-scrollbar-v2">
            {selectedFiles.map((file, index) => {
              const preview = getPreview(file);
              const isImage = file.type.startsWith('image/');

              return (
                <div
                  key={`${file.name}-${index}`}
                  className="px-3.5 py-2 bg-utilityGray100 rounded-lg relative"
                >
                  {preview && isImage ? (
                    <div className="space-y-1">
                      <div className="relative">
                        <img
                          src={preview}
                          alt={file.name}
                          className="w-full h-24 object-cover rounded border border-utilityGray200"
                        />
                        <ButtonCmp
                          type="button"
                          size="none"
                          onClick={() => onFileRemove(index)}
                          className="absolute top-1 right-1 bg-white rounded-full p-0.5 shadow-md text-grayLight600 hover:text-danger500"
                        >
                          <X className="w-3 h-3" />
                        </ButtonCmp>
                      </div>
                      <p className="text-xs text-grayLight600 truncate">
                        {file.name}
                      </p>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Attachment01 className="w-4 h-4 text-primary flex-shrink-0" />
                      <span className="text-xs text-grayLight900 flex-1 truncate">
                        {file.name}
                      </span>
                      <ButtonCmp
                        type="button"
                        size="none"
                        onClick={() => onFileRemove(index)}
                        className="text-grayLight600 hover:text-danger500"
                      >
                        <X className="w-3 h-3" />
                      </ButtonCmp>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
      <div className="border-t border-utilityGray200 px-4 py-3 flex gap-x-1.5">
        <InputText
          inputName="message"
          placeholder={'Message'}
          id="chatInput"
          className=""
          maxLength={500}
          value={messageInput}
          onChangeFunc={onMessageChange}
          handleKeyDown={onKeyDown}
          parentClassName="flex-1"
          disabled={false}
        />

        <ButtonCmp
          type="button"
          className="btn-default btn-square-md btn_secondary_black"
          icon={<Attachment01 className="w-4 h-4" />}
          onClick={handleAttachmentClick}
          disabled={false}
        >
          <></>
        </ButtonCmp>
        <ButtonCmp
          type="submit"
          className="btn-default btn-square-md btn_secondary_black"
          icon={<Send01 className="w-4 h-4" />}
          disabled={!messageInput.trim() && selectedFiles.length === 0}
        >
          <></>
        </ButtonCmp>
      </div>
    </form>
  );
};

export default ChatInput;
