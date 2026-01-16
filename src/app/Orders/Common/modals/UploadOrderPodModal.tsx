import { yupResolver } from '@hookform/resolvers/yup';
import {
  Eye,
  Trash01,
  UploadCloud02,
} from '@untitled-ui/icons-react/build/cjs';
import React, { useCallback, useRef, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import ViewOrderPodModal from 'src/app/Orders/OrderView/modals/ViewOrderPodModal';
import ImageIcon from 'src/assets/img/image-icon.svg';
import CommonModal from 'src/components/CommonModal';
import InputText from 'src/components/InputText/InputText';
import {
  checkFileTypeValidation,
  convertBase64ToFile,
  convertToGBMBKB,
} from 'src/utils/CommonFunctions';
import * as Yup from 'yup';

import pdf from '../../../../assets/img/pdf-icon.png';

const createSchema = (isShowTitle: boolean) =>
  Yup.object().shape({
    title: isShowTitle
      ? Yup.string().required('Title is required')
      : Yup.string().notRequired(),
    file: Yup.mixed().required('File is required'),
  });

interface IProps {
  orderLegId: any;
  handleClose: any;
  title: any;
  viewPDFTitle?: any;
  fileStorePath: any;
  documentType: any;
  documents?: any;
  handleOnSubmit: any;
  isShowTitle: any;
}

const UploadOrderPodModal = ({
  orderLegId,
  handleClose,
  title = 'Upload POD',
  viewPDFTitle,
  fileStorePath,
  documentType,
  documents,

  isShowTitle = true,
}: IProps) => {
  const [isShowViewOrderPodModal, setIsShowViewOrderPodModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState<any>('');
  const [displayDocument, setDisplayDocument] = useState<any>('');
  const [fileName, setFileName] = useState<any>('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [fileSize, setFileSize] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { t } = useTranslation();

  const fileInput = useRef<HTMLInputElement>(null);
  const schema = createSchema(isShowTitle);

  const {
    control,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm({
    resolver: yupResolver<any>(schema),
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];

    setErrorMessage('');
    clearErrors('file');

    if (file?.type?.match('image') || file?.type?.match('application/pdf')) {
      const { result } = checkFileTypeValidation(acceptedFiles, [
        'image/svg+xml',
        'image/png',
        'image/jpeg',
        'application/pdf',
      ]) as any;

      if (result) {
        const reader = new FileReader();

        reader.onloadstart = () => {
          setDisplayDocument('');
          setErrorMessage('');
          setFileName('');
          setValue('file', '');
          setFileSize(0);
          setUploadProgress(0);
        };

        reader.onloadend = () => {
          setFileName(file.name);
          setFileSize(file.size);
          setDisplayDocument(reader.result as any);
          setUploadProgress(100);
          setValue('file', file);
        };

        reader.readAsDataURL(file);
      } else {
        setErrorMessage('File type is invalid');
      }
    } else {
      setErrorMessage('File type is invalid');
    }
  }, []);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    maxFiles: 1,
    multiple: false,
    accept: {
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/svg+xml': ['.svg'],
      'application/pdf': ['.pdf'],
    },
  });

  const resetDocument = () => {
    setDisplayDocument('');
    setFileName('');
    setErrorMessage('');
    setValue('file', null);

    if (fileInput.current) {
      fileInput.current.value = '';
    }
  };

  const onSubmit = (formData: any) => {
    const { convertedFile }: any = convertBase64ToFile(displayDocument);

    const appendFormData: any = new FormData();

    if (fileStorePath) {
      appendFormData.append('fileStorePath', fileStorePath);
    }

    if (formData?.title) {
      appendFormData.append('title', formData?.title);
    }
    appendFormData.append('documentType', documentType);
    appendFormData.append('orderLegId', orderLegId);
    appendFormData.append('fileOriginalName', fileName);
    appendFormData.append('size', fileSize);
    appendFormData.append('file', convertedFile);

    setIsLoading(false);
  };

  return (
    <>
      <CommonModal
        title={title}
        handleClose={handleClose}
        size={'max-w-[600px]'}
        primaryBtnText={t('Orders.Attach_Files')}
        secondaryBtnText={t('Common.Cancel')}
        secondaryBtnOnClick={handleClose}
        primaryBtnOnClick={handleSubmit(onSubmit)}
        primaryBtnDisabled={isLoading}
        primaryBtnLoading={isLoading}
      >
        <div className="p-5 flex flex-col gap-y-4">
          {isShowTitle && (
            <Controller
              name="title"
              control={control}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <InputText
                  label={t('Common.Title')}
                  className={`form_control ${
                    error ? 'border border-red-500 border-solid' : ''
                  }`}
                  labelClassName="block mb-1.5"
                  placeholder={t('Common.Enter_title')}
                  value={value}
                  onChangeFunc={onChange}
                  required
                />
              )}
            />
          )}
          <div>
            {!displayDocument && (
              <>
                <div className="flex justify-between">
                  <h6 className="form_label block mb-1.5">
                    {t('Orders.Upload_attachment')}
                    <span className={`text-red-600 ms-[2px] leading-4 text-xs`}>
                      *
                    </span>
                  </h6>

                  {viewPDFTitle && (
                    <div
                      className={`flex gap-x-1 text-primary text-xs font-medium cursor-pointer  ${
                        documents && documents?.length > 0
                          ? ''
                          : 'opacity-50 pointer-events-none'
                      }`}
                      onClick={() => setIsShowViewOrderPodModal(true)}
                    >
                      <Eye className="w-4 h-4" />
                      <p>{viewPDFTitle}</p>
                    </div>
                  )}
                </div>
                <div className="flex gap-4" {...getRootProps()}>
                  <label
                    className={`cursor-pointer flex-auto rounded-xl border border-gray100 py-3.5 px-5 text-center bg-white ${
                      errors?.file || errorMessage
                        ? 'border border-red-500 border-solid'
                        : ''
                    }`}
                    htmlFor="fileSelect"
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
                      <p className="text-[11px] leading-[18px]">
                        {t('Common.File_type_With_PDF')}
                      </p>
                    </div>
                  </label>

                  <input
                    type="file"
                    name="image"
                    id="fileSelect11"
                    className="hidden"
                    accept=".png,.jpg,.jpeg,.svg,.pdf"
                    ref={fileInput}
                    {...getInputProps()}
                  />
                </div>
              </>
            )}

            {displayDocument && (
              <div className="rounded-xl border border-utilityGray200 p-4 flex gap-x-3 ">
                <div>
                  {fileName.endsWith('.pdf') ? (
                    <img
                      src={pdf}
                      className="w-10 object-contain"
                      alt="PDF Icon"
                    />
                  ) : (
                    <img
                      src={ImageIcon}
                      className="w-10 object-contain"
                      alt="Image Icon"
                    />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-textSecondary text-sm font-medium">
                    {fileName}
                  </p>
                  <p className="text-grayLight600 text-sm font-normal">
                    {convertToGBMBKB(fileSize)} - {uploadProgress}%{' '}
                    {t('Orders.uploaded')}
                  </p>
                </div>

                <Trash01
                  className="w-4 h-4 cursor-pointer"
                  onClick={() => {
                    resetDocument();
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </CommonModal>
      {isShowViewOrderPodModal && (
        <ViewOrderPodModal
          handleClose={() => setIsShowViewOrderPodModal(false)}
          title={
            documentType === 'POD'
              ? t('Orders.View_POD')
              : t('Orders.View_Custom_Documents')
          }
          isShowButtons={false}
          contentTitle={
            documentType === 'POD'
              ? t('Orders.View_PODs')
              : t('Orders.View_Custom_Documents')
          }
          documents={documents}
          orderLegId={orderLegId}
        />
      )}
    </>
  );
};
export default UploadOrderPodModal;
