import {
  Download01,
  Trash01,
  Upload01,
} from '@untitled-ui/icons-react/build/cjs';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import UploadOrderPodModal from 'src/app/Orders/Common/modals/UploadOrderPodModal';
import { ORDER_DOCUMENT_TYPE } from 'src/app/Orders/order.const';
import pdfGary from 'src/assets/img/pdf-v2-gray.svg';
import pdf from 'src/assets/img/pdf-v2.svg';
import DeleteModal from 'src/components/DeleteModal';
import TruncateTextCmp from 'src/components/TruncateText';
import { convertToGBMBKB, downloadPdf } from 'src/utils/CommonFunctions';

export const initAction = {
  mode: null as string | null,
  type: null as string | null,
  documentId: null as string | null,
};

interface IProps {
  currentLegData?: any;
  isMasterOrder: boolean;
  iconClass?: string;
  title: string;
  isPrimary: boolean;
  fileSize: string;
  onClick: () => void;
  isLoading: boolean;
  deleteDocument: () => void;
}

const DocumentItem = ({
  // iconClass,
  title,
  isPrimary = false,
  fileSize,
  onClick,
  isLoading,
  deleteDocument,
}: IProps) => {
  const fileNameRef = useRef<HTMLParagraphElement>(null);
  const uploadInfoRef = useRef<HTMLParagraphElement>(null);

  return (
    <li className="xxl:p-1.5 p-1 w-1/3">
      <div
        className={`rounded-xl border px-3 py-3 flex items-center gap-3 cursor-pointer min-h-[82px] hover:shadow-sm ${
          title === 'Upload New Documents'
            ? 'border-dashed border-borderPrimary'
            : 'border-utilityGray200 bg-white '
        } ${isLoading ? 'custom-loading' : ''}`}
        onClick={() => {
          onClick();
        }}
      >
        <div className="flex items-center gap-3 w-full min-w-0">
          {title !== 'Upload New Documents' ? (
            <>
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div className={`h-[34px] flex-none w-[34px] items-start`}>
                  {isPrimary ? (
                    <img src={pdf} className="w-full h-full object-contain" />
                  ) : (
                    <img
                      src={pdfGary}
                      className="w-full h-full object-contain"
                    />
                  )}
                </div>

                <div className="flex-1 overflow-hidden">
                  <TruncateTextCmp
                    refName={fileNameRef}
                    tooltipType="action"
                    message={title}
                  >
                    <p
                      className={`text-sm font-medium truncate ${
                        isPrimary ? 'text-primary700' : 'text-textSecondary'
                      }`}
                      ref={fileNameRef}
                    >
                      {title}
                    </p>
                  </TruncateTextCmp>
                  {isPrimary && (
                    <TruncateTextCmp
                      refName={uploadInfoRef}
                      tooltipType="action"
                      message="By Jon Doe 23rd Jun 2025 at 4:16PM"
                    >
                      <p
                        className="text-grayLight600 text-[11px] leading-[18px] font-normal truncate"
                        ref={uploadInfoRef}
                      >
                        By Jon Doe 23rd Jun 2025 at 4:16PM
                      </p>
                    </TruncateTextCmp>
                  )}
                  <p
                    className={`text-[11px] leading-[18px] font-normal text-grayLight600`}
                  >
                    {isPrimary ? convertToGBMBKB(fileSize) : 'No Upload'}
                  </p>
                </div>
              </div>
              {isPrimary && (
                <Trash01
                  className="w-4 h-4 min-w-[16px] min-h-[16px] text-grayLight900 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteDocument();
                  }}
                />
              )}
              {isPrimary ? (
                <Download01 className="w-4 h-4 min-w-[16px] min-h-[16px] text-grayLight900 cursor-pointer" />
              ) : (
                <Upload01 className="w-4 h-4 min-w-[16px] min-h-[16px] text-grayLight900 cursor-pointer" />
              )}
            </>
          ) : (
            <div className="text-primary700 text-sm font-medium cursor-pointer flex items-center justify-center gap-5 w-full">
              <Upload01 className="w-4 h-4" />
              <p>Upload Document</p>
            </div>
          )}
        </div>
      </div>
    </li>
  );
};

const DocumentDetailsTab = ({
  currentLegData,
  isMasterOrder,
  isLoading,
}: IProps) => {
  const { t } = useTranslation();

  const [action, setAction] = useState(initAction);
  const [documents, setDocuments] = useState<any>([]);
  const [modalTitle, setModalTitle] = useState<string>('Upload Document');
  const [documentType, setDocumentType] = useState<string | null>(null);
  const [isDocumentDeleteLoading, setIsDocumentDeleteLoading] =
    useState<any>(false);
  const downloadControllerRef = useRef<AbortController | null>(null);
  const cachedVersions = useRef<Record<string, string>>({});

  useEffect(() => {
    if (currentLegData?.documents && currentLegData?.documents?.length > 0) {
      setDocuments(currentLegData?.documents);
    }
  }, [currentLegData]);

  useEffect(
    () => () => {
      downloadControllerRef.current?.abort();
    },
    []
  );

  const handleDocumentClick = (type: string) => {
    if (type === 'POD') {
      setModalTitle(t('Orders.Upload_POD'));
      setDocumentType('POD');
      setAction((old: any) => ({
        ...old,
        mode: 'upload-document',
        type: 'POD',
      }));
    } else if (type === 'BOL') {
      setModalTitle(t('Orders.Upload_Bill_of_Lading'));
      setDocumentType('BOL');
      setAction((old: any) => ({
        ...old,
        mode: 'upload-document',
        type: 'Bill of Lading',
      }));
    } else if (type === 'rate_confirmation') {
      setModalTitle(t('Orders.Upload_Rate_Confirmation'));
      setDocumentType('rate_confirmation');
      setAction((old: any) => ({
        ...old,
        mode: 'upload-document',
        type: 'Rate Confirmation',
      }));
    } else if (type === 'customer_quote') {
      setModalTitle(t('Orders.Upload_Customer_Quote'));
      setDocumentType('customer_quote');
      setAction((old: any) => ({
        ...old,
        mode: 'upload-document',
        type: 'Customer Quote',
      }));
    } else if (type === 'commercial_invoice') {
      setModalTitle(t('Orders.Upload_Commercial_Invoice'));
      setDocumentType('commercial_invoice');
      setAction((old: any) => ({
        ...old,
        mode: 'upload-document',
        type: 'Commercial Invoice',
      }));
    } else if (type === 'new_documents') {
      setModalTitle(t('Orders.Upload_New_Documents'));
      setDocumentType('new_documents');
      setAction((old: any) => ({
        ...old,
        mode: 'upload-document',
        type: 'Upload New Documents',
      }));
    } else if (type === 'other') {
      setModalTitle(t('Orders.Upload_Other_Documents'));
      setDocumentType('other');

      setAction((old: any) => ({
        ...old,
        mode: 'upload-document',
        type: 'Other',
      }));
    }
  };

  const handleDocumentDownload = (docType: string) => {
    // Abort any in-flight download before starting a new one
    downloadControllerRef.current?.abort();
    downloadControllerRef.current = new AbortController();
    const signal = downloadControllerRef.current.signal;
    console.log('🚀 ~ handleDocumentDownload ~ signal:', signal);

    const docs =
      documents && documents?.length > 0
        ? documents?.filter((doc: any) => doc?.documentType === docType)
        : [];

    if (docs && docs.length > 0) {
      const doc = docs[0];

      const currentVersion = doc.updatedAt || doc.lastModified || 'unknown';
      const fileUrl = doc.file ? `${doc.fileUrl}${doc.file}` : doc.fileUrl;
      const fileName = doc.file || `${doc.documentType}.pdf`;

      // Create a unique key for this specific file URL + version
      const cacheKey = `${fileUrl}::${currentVersion}`;
      const isCached = cachedVersions.current[cacheKey];

      // Only bypass cache if this specific version hasn't been downloaded before
      const shouldBypassCache = !isCached;

      downloadPdf(fileUrl, fileName);

      // Mark this version as cached after download
      if (shouldBypassCache) {
        cachedVersions.current[cacheKey] = 'true';
      }
    } else {
      handleDocumentClick(docType);
    }
  };

  const handleDeleteModalClose = useCallback(
    (status: boolean) => () => {
      if (status) {
        setIsDocumentDeleteLoading(true);
      } else {
        setAction(initAction);
      }
    },
    [action.documentId]
  );

  const getDocumentItemProps = (docType: string) => {
    const hasDocument = documents?.some(
      (doc: any) => doc?.documentType === docType
    );

    const documentDetails = documents?.find(
      (doc: any) => doc?.documentType === docType
    );

    const onClickHandler = () => {
      if (hasDocument) {
        handleDocumentDownload(docType);
      } else {
        handleDocumentClick(docType);
      }
    };

    return {
      iconClass: hasDocument ? 'text-primary' : 'text-textSecondary',
      isPrimary: hasDocument,
      onClick: onClickHandler,
      documentId: documentDetails?.id,
      fileSize: documentDetails?.fileSize,
    };
  };

  const documentItems = [
    {
      title: t('Orders.Bill_of_Lading'),
      ...getDocumentItemProps('BOL'),
    },
    {
      title: t('Orders.Rate_Confirmation'),
      ...getDocumentItemProps('rate_confirmation'),
    },
    {
      title: t('Orders.Customer_Quote'),
      ...getDocumentItemProps('customer_quote'),
    },
    {
      title: t('Orders.Commercial_Invoice'),
      ...getDocumentItemProps('commercial_invoice'),
    },
    {
      title: t('Orders.POD'),
      ...getDocumentItemProps('POD'),
    },
    {
      title: t('Orders.POP'),
      ...getDocumentItemProps('POP'),
    },
    {
      title: t('Orders.Customer_Invoice'),
      ...getDocumentItemProps(ORDER_DOCUMENT_TYPE.CUSTOMER_INVOICE),
    },
    {
      title: t('Orders.Upload_New_Documents'),
      ...getDocumentItemProps('new_documents'),
    },
  ];

  const legDocumentItems = [
    {
      title: t('Orders.Leg_BOL'),
      ...getDocumentItemProps('BOL'),
    },
    {
      title: t('Orders.Leg_Rate_Confirmation'),
      ...getDocumentItemProps('rate_confirmation'),
    },
    {
      title: t('Orders.Leg_POD'),
      ...getDocumentItemProps('POD'),
    },
    {
      title: t('Orders.Commercial_Invoice'),
      ...getDocumentItemProps('commercial_invoice'),
    },
    {
      title: t('Orders.Upload_New_Documents'),
      ...getDocumentItemProps('new_documents'),
    },
  ];

  const documentList = isMasterOrder ? documentItems : legDocumentItems;

  return (
    <>
      <div className="bg-gray25 rounded-lg">
        <ul className=" flex flex-wrap xxl:-m-1.5 -m-1">
          {documentList.map((item, index) => (
            <DocumentItem
              key={index}
              isMasterOrder={isMasterOrder}
              iconClass={item.iconClass}
              title={item.title}
              isPrimary={item.isPrimary}
              fileSize={item.fileSize}
              onClick={() => {
                item.onClick();
              }}
              isLoading={isLoading}
              deleteDocument={() => {
                setAction((old: any) => ({
                  ...old,
                  mode: 'delete-document',
                  documentId: item.documentId,
                }));
              }}
            />
          ))}
        </ul>
      </div>

      {action.mode === 'upload-document' && documentType && (
        <UploadOrderPodModal
          handleClose={() => {
            setAction(initAction);
            setDocumentType(null);
          }}
          orderLegId={currentLegData?.id}
          title={modalTitle}
          fileStorePath={null}
          documentType={documentType}
          isShowTitle={false}
          handleOnSubmit={(documentData: any) => {
            if (documentData) {
              setDocuments((prevDocs: any[]) => [
                ...prevDocs,
                { ...documentData },
              ]);
            }
            setAction(initAction);
          }}
        />
      )}

      {action.mode === 'delete-document' && (
        <DeleteModal
          moduleTitle={t('Orders.Delete_Document')}
          moduleDeleteModalContent={t(
            'Orders.You_will_no_longer_see_this_document_here'
          )}
          handleClose={handleDeleteModalClose}
          dangerBtnText={t('Common.Delete')}
          isDeleteLoading={isDocumentDeleteLoading}
        />
      )}
    </>
  );
};

export default DocumentDetailsTab;
