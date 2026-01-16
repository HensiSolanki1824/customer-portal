import { ArrowLeft, Copy05 } from '@untitled-ui/icons-react/build/cjs';
import { debounce } from 'lodash';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import AdditionalServiceInfoModal from 'src/app/AddressBook/Modals/AdditionalServiceInfoModal';
import AvatarGroup from 'src/components/AvatarGroup';
import BadgeCmp from 'src/components/BadgeCmp';
import ButtonCmp from 'src/components/ButtonCmp';
import ChatSidebarBlockCmp from 'src/components/ChatSidebarBlockCmp';
import PageSectionLayout from 'src/components/PageSectionLayout';
import Header from 'src/components/PageSectionLayout/Header/Header';
import {
  getBadgeLabelByQuoteStatus,
  getBadgeTypeByQuoteStatus,
  STATUS,
} from 'src/constants/common';
import { PATH } from 'src/constants/path';
import useAddressDetails from 'src/hooks/useAddressDetails';
import {
  setAddressDetails,
  setDimensions,
  setIsShowQuoteDetailModal,
  setIsViewQuote,
  setActiveTabQuote,
  setServices,
  isShowQuoteDetailModalData,
} from 'src/redux/Quoting.slice';
import { RootState } from 'src/redux/store';
import { getActiveQuotes, getQuote } from 'src/services/QuoteService';
import WalToast from 'src/utils/WalToast';

import {
  QuoteSubmitted,
  SelectQuoteBlock,
  TermsAndConditions,
} from '../Component';
import MapRouteBlock from '../Component/MapRouteBlock';
import QuoteDetailModal from '../Modals/QuoteDetailModal';

import BookOrderModal from './BookOrderModal';
import SuccessBookOrder from './BookOrderModal/SuccessBookOrder';
import QuoteDetailMetaDataTable from './QuoteDetailMetaDataTable';

const QuoteDetail = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const location = useLocation();
  const { id } = useParams();
  const dispatch = useDispatch();

  const {
    serviceTypes,
    isServiceLoading,
    handleSearchShipper: setSearchShipper,
    vehicleTypeOptions,
    handlingUnitOptions,
    isVehicleTypeLoading,
    isHandlingUnitLoading,
    googleMapStatus,
  } = useAddressDetails();
  const {
    isShipperLoading,
    shippers,
    consignees,
    shipperOptions,
    consigneeOptions,
  } = useSelector((state: RootState) => state?.addresses);
  const { currentUser } = useSelector((state: RootState) => state?.auth);
  const isShowQuoteDetailModal = useSelector(isShowQuoteDetailModalData);
  const quoteId = location?.state?.id;
  const [isShowBookOrderModal, setIsShowBookOrderModal] = useState(false);
  const [quotingDetails, setQuotingDetails] = useState<any>({});
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('address');
  const [quoteConnectedUsers, setQuoteConnectedUsers] = useState<
    { src: string; alt: string }[]
  >([]);
  const [
    isShowAdditionalServiceInfoModal,
    setIsShowAdditionalServiceInfoModal,
  ] = useState<boolean>(false);

  const [isShowSuccessBookOrderModal, setIsShowSuccessBookOrderModal] =
    useState(false);
  const [activeQuotes, setActiveQuotes] = useState<any[]>([]);
  const [isChangedByCustomer, setIsChangedByCustomer] =
    useState<boolean>(false);
  const [isLoadingActiveQuotes, setIsLoadingActiveQuotes] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const rightScrollContainerRef = useRef<HTMLDivElement>(null);

  const getQuoteDetails = async (quotingId: number) => {
    setQuotingDetails({}); // Clear data first to show loader
    setIsLoading(true);

    const response = await getQuote(quotingId);

    if (response?.data && response?.status) {
      setQuotingDetails(response?.data);
      setIsLoading(false);
    }
  };

  const fetchActiveQuotes = async (quoteIdParam: string | number) => {
    if (!quoteIdParam) {
      return;
    }

    try {
      setIsLoadingActiveQuotes(true);
      const response = await getActiveQuotes(Number(quoteIdParam));

      if (response?.data && !response?.data?.isChangedByCustomer) {
        const quotesData = Array.isArray(response.data?.activeQuote)
          ? response.data?.activeQuote
          : [];
        setActiveQuotes(quotesData);
      } else {
        setIsChangedByCustomer(response?.data?.isChangedByCustomer);
      }
    } catch (error: any) {
      console.error('Error fetching active quotes:', error);
      setActiveQuotes([]);
    } finally {
      setIsLoadingActiveQuotes(false);
    }
  };

  const copyDebounce = useCallback(
    debounce((copyQuote: string) => {
      navigator.clipboard.writeText(copyQuote);
      WalToast.copy(t('Common.Copied_to_clipboard'), '', 'copy-msg');
    }, 0),

    []
  );

  useEffect(() => {
    if (!quoteId && id) {
      getQuoteDetails(Number(id));
    }
  }, [id]);

  useEffect(() => {
    const currentQuoteId = quoteId || id;

    if (currentQuoteId) {
      fetchActiveQuotes(currentQuoteId);
    }
  }, [quoteId, id]);

  useEffect(() => {
    if (location?.state?.id) {
      setQuotingDetails(location?.state);
    }

    if (location?.state?.code) {
      setCode(location?.state?.code);
    }

    if (location?.state?.userData) {
      const user = location?.state?.userData;
      console.log('user', user);
      setQuoteConnectedUsers([
        {
          src: user?.image?.includes('http')
            ? user?.image
            : user?.imageUrl + user?.image,
          alt:
            user?.firstName && user?.lastName
              ? `${user?.firstName} ${user?.lastName}`
              : `${user?.firstName}`,
        },
      ]);
    }

    if (location?.state) {
      const quote = location?.state;
      delete quote?.sourcePage;

      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location?.state]);

  const handleCloseModal = () => {
    setIsShowBookOrderModal(false);
  };

  const handleOpenQuoteDetailModal = (
    quoteData: any,
    tab: string = 'address'
  ) => {
    if (quoteData) {
      const { dimensions, selectedServices, ...rest } = quoteData;
      dispatch(setAddressDetails({ ...rest }));
      dispatch(setDimensions(dimensions || []));
      dispatch(setServices(selectedServices || []));
      dispatch(setIsViewQuote(false));
      dispatch(setActiveTabQuote(tab));
      dispatch(setIsShowQuoteDetailModal(true));
    }
  };

  useEffect(() => {
    console.log('isLoading', isLoading, quotingDetails);
  }, [isLoading]);

  // Scroll to top when component mounts, quote ID changes, or content finishes loading
  useEffect(() => {
    const scrollToTop = () => {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }

      if (rightScrollContainerRef.current) {
        rightScrollContainerRef.current.scrollTop = 0;
      }
    };

    // Scroll immediately
    scrollToTop();

    // Also scroll after a small delay to ensure content has rendered
    const timeoutId = setTimeout(scrollToTop, 100);

    return () => clearTimeout(timeoutId);
  }, [quoteId, id, isLoading, isLoadingActiveQuotes]);

  return (
    <PageSectionLayout
      headerClassName="stepper-container w-full"
      contentClassName="stepper-container overflow-hidden"
      header={
        <Header
          title={
            <div className="flex items-center md:gap-2 gap-1">
              <ButtonCmp
                className="btn_secondary_black"
                size="square-sm"
                onClick={() => {
                  navigate(PATH.MY_QUOTE, { replace: true });
                }}
              >
                <ArrowLeft className="w-4 h-4" />
              </ButtonCmp>
              <span
                className={
                  !code && !quotingDetails?.code && isLoading
                    ? 'custom-loading'
                    : ''
                }
              >
                {code
                  ? `#${code}`
                  : quotingDetails?.code
                  ? `#${quotingDetails.code}`
                  : isLoading
                  ? 'SQ-NK-200352'
                  : ''}
              </span>
            </div>
          }
          leftContent={
            <>
              <Copy05
                className={`w-5 h-5 text-primary cursor-pointer font-bold`}
                onClick={() => {
                  copyDebounce(code || quotingDetails?.code || '');
                }}
              />

              {isLoading && !quotingDetails?.code ? (
                <>
                  <div className="flex items-center [&>div:not(:first-child)>div>div]:border-white [&>div:not(:first-child)>div>div]:border-[1.5px] [&>div:not(:first-child)]:-ml-2">
                    <div className="table-profile-user-circle-sm  custom-loading">
                      LE
                    </div>
                  </div>
                </>
              ) : (
                <AvatarGroup avatars={quoteConnectedUsers} maxVisible={4} />
              )}
              {isLoadingActiveQuotes || !quotingDetails?.code ? (
                <div className="flex h-6 w-20 border justify-center items-center border-gray300 rounded-lg gap-1 custom-loading">
                  <span className="rounded-full p-1 bg-warning500"></span>
                  <span className="text-xs">
                    {t('QuotingHub.QuotingRequest.To_Quote')}{' '}
                  </span>
                </div>
              ) : (
                quotingDetails?.status && (
                  <BadgeCmp
                    style="modern"
                    type={getBadgeTypeByQuoteStatus(quotingDetails?.status)}
                  >
                    {getBadgeLabelByQuoteStatus(quotingDetails?.status)}
                  </BadgeCmp>
                )
              )}
            </>
          }
          mainContainerClassName="xls:!flex-nowrap !flex-wrap mdm:!flex-row md:!flex-col sm:!flex-row flex-col mdm:!items-center !items-start"
          rightClassName="mdm:min-w-fit md:min-w-full sm:min-w-fit min-w-full !w-fit"
        />
      }
    >
      <div className="flex h-full flex-col w-full min-h-0">
        <div className="sticky top-[0px] z-10 pb-4">
          <QuoteDetailMetaDataTable
            dataList={quotingDetails?.id ? [quotingDetails] : []}
            setIsShowQuoteDetailModal={(isOpen: boolean) => {
              if (isOpen) {
                handleOpenQuoteDetailModal(quotingDetails, activeTab);
              } else {
                dispatch(setIsShowQuoteDetailModal(false));
              }
            }}
            setActiveTab={setActiveTab}
            isLoading={isLoading}
          />
        </div>
        <div className="w-full flex h-full min-h-0 overflow-hidden">
          <div
            ref={scrollContainerRef}
            className="w-[calc(100%-416px)] h-[-webkit-fill-available] flex-1 flex flex-col space-y-4 overflow-y-auto custom-scrollbar-v2 pr-4 mr-4 border-r border-utilityGray200 min-h-0"
          >
            {isLoadingActiveQuotes ||
            isLoading ||
            (activeQuotes.length > 0 &&
              activeQuotes.some(
                (q) => q.status === STATUS.ACTIVE || q.status === STATUS.TO_BOOK
              )) ? (
              <SelectQuoteBlock
                quoteId={quoteId || id}
                onBookOrder={() => setIsShowBookOrderModal(true)}
                isLoading={isLoadingActiveQuotes || isLoading}
                isToBookStatus={activeQuotes.some(
                  (q) => q.status === STATUS.TO_BOOK
                )}
              />
            ) : (
              <>
                <QuoteSubmitted
                  agentName={currentUser?.salesRep?.salesrepname}
                  agentImage={currentUser?.salesRep?.image}
                  isChangedByCustomer={isChangedByCustomer}
                />
              </>
            )}
            <ChatSidebarBlockCmp />
          </div>
          <div
            ref={rightScrollContainerRef}
            className="w-[400px] space-y-4 flex flex-col overflow-y-auto custom-scrollbar-v2 scrollbar-hide min-h-0"
          >
            <MapRouteBlock />
            <TermsAndConditions />
          </div>
        </div>
      </div>
      {isShowBookOrderModal && (
        <BookOrderModal
          handleClose={handleCloseModal}
          isServiceLoading={isServiceLoading}
          setIsShowAdditionalServiceInfoModal={
            setIsShowAdditionalServiceInfoModal
          }
          modalData={{
            shippers,
            consignees,
            shipperOptions,
            consigneeOptions,
            isShipperLoading,
            serviceTypes,
            quotingDetails,
            vehicleTypeOptions,
            handlingUnitOptions,
            isVehicleTypeLoading,
            isHandlingUnitLoading,
            googleMapStatus,
          }}
          setSearchShipper={setSearchShipper}
          setIsShowSuccessBookOrderModal={setIsShowSuccessBookOrderModal}
        />
      )}
      {isShowQuoteDetailModal && (
        <QuoteDetailModal
          handleUpdate={() => {
            if (quoteId || id) {
              getQuoteDetails(Number(quoteId || id));
            }
          }}
          setActiveQuotes={setActiveQuotes}
          setChangedByCustomer={setIsChangedByCustomer}
        />
      )}
      {isShowAdditionalServiceInfoModal && (
        <AdditionalServiceInfoModal
          handleClose={() => setIsShowAdditionalServiceInfoModal(false)}
          services={serviceTypes?.PICKUP || []}
          title={t('AddressBook.Pickup_Additional_Services')}
        />
      )}

      {isShowSuccessBookOrderModal && (
        <SuccessBookOrder
          handleClose={() => setIsShowSuccessBookOrderModal(false)}
        />
      )}
    </PageSectionLayout>
  );
};
export default QuoteDetail;
