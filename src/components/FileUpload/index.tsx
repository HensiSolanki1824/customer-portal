'use client';

import { ImagePlus, UploadCloud02 } from '@untitled-ui/icons-react/build/cjs';
import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useTranslation } from 'react-i18next';
import { checkFileTypeValidation, onError } from 'src/utils/CommonFunctions';
import WalToast from 'src/utils/WalToast';

import CropOrganizationImage from '../CropperModal/CropperModal';
import ErrorMsg from '../errorMsg';

type FileUploadProps = {
  data: any;
  setUpload: (val: boolean) => void;
  setImage: (img: string) => void;
  maxFiles?: number;
  multiple?: boolean;
  accept?: { [key: string]: string[] };
  uploadText?: string;
  cropperModelTitle?: string;
  isCropperModelOpen?: boolean;
  imageUpload: (data: string) => void;
  isCropType?: boolean;
  defaultCropType?: 'Rectangular' | 'Square';
  setIsCloseCropCancel: () => void;
  setCroppedImage: (data: string) => void;
  croppedImage: string;
};

const defaultAccept = {
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/svg+xml': ['.svg'],
  'image/gif': ['.gif'],
};

const FileUpload: React.FC<FileUploadProps> = ({
  data,
  setUpload,
  setImage,
  maxFiles = 1,
  multiple = false,
  accept = defaultAccept,
  uploadText = 'SVG, PNG, JPG or GIF (max. 800x400px)',
  cropperModelTitle = 'Edit Image',
  isCropperModelOpen = false,
  imageUpload,
  isCropType = false,
  defaultCropType = 'Square',
  setIsCloseCropCancel,
  setCroppedImage,
  croppedImage,
}) => {
  const { t } = useTranslation();
  const imgUrl =
    data?.imageUrl && data?.image
      ? `${data.imageUrl}${data.image}`
      : croppedImage
      ? croppedImage
      : '';

  const [isImageValid, setIsImageValid] = useState(true);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      const [{ result, message }] = checkFileTypeValidation(acceptedFiles);

      if (!result) {
        setIsImageValid(false);
        WalToast.error(message);

        return;
      }

      setIsImageValid(true);
      // setDisplayImage(null);

      const reader = new FileReader();

      reader.onloadstart = () => {
        setImage('');
        setUpload(false);
      };

      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImage(base64);
        setUpload(true);
      };

      reader.readAsDataURL(file);
    },
    [setImage, setUpload]
  );

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    maxFiles,
    multiple,
    accept,
  });

  const renderPreview = () => (
    <>
      <label className="cursor-pointer rounded-xl border border-borderPrimary shadow-xs w-[58px] h-[58px] overflow-hidden">
        {imgUrl ? (
          <>
            <img
              className="w-full h-full object-contain"
              src={imgUrl}
              alt={data?.imgAlt || 'preview'}
              title={data?.imgTitle}
            />
          </>
        ) : data?.image ? (
          <img
            className="w-full h-full object-contain"
            src={imgUrl}
            alt={`${data?.name}1`}
            title={data?.firstName}
            onError={onError}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-utilityGray100 ">
            <ImagePlus className="text-grayDark500 w-7 h-7" />
          </div>
        )}
      </label>
    </>
  );

  return (
    <>
      <div className="w-full">
        <div className="flex gap-4 items-start">
          {renderPreview()}

          <label
            className="cursor-pointer flex-auto rounded-xl border border-gray100 py-3.5 px-5 text-center bg-white"
            {...getRootProps()}
          >
            <div className="mx-auto mb-3 w-9 h-9 flex items-center justify-center rounded-lg border border-utilityGray200 shadow">
              <UploadCloud02 className="w-4 h-4 text-textSecondary" />
            </div>
            <div className="text-grayLight600 text-xs font-normal">
              <p>
                <span className="text-[#2422DD] font-semibold pr-1">
                  {t('Common.Click_to_upload')}
                </span>
                {t('Common.or_drag_and_drop')}
              </p>
              <p className="text-[11px] leading-[18px]">{uploadText}</p>
            </div>
          </label>

          <input type="file" className="hidden" {...getInputProps()} />
        </div>

        {!isImageValid && (
          <ErrorMsg errorText={t('Common.Image_Type_Is_Invalid')} />
        )}
      </div>
      {isCropperModelOpen && (
        <CropOrganizationImage
          modalTitle={cropperModelTitle}
          imageUpload={(img: any) => imageUpload(img)}
          imageUrl={croppedImage || imgUrl}
          setUpload={setUpload}
          setCropData={setCroppedImage}
          defaultImage=""
          isCropType={isCropType}
          defaultCropType={defaultCropType}
          setIsCloseCancel={setIsCloseCropCancel}
        />
      )}
    </>
  );
};

export default FileUpload;
