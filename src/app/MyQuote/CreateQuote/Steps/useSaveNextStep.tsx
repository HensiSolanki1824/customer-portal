import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QUOTE_CLASSIFICATION } from 'src/constants/common';
import { PATH } from 'src/constants/path';
import { useAppDispatch, useAppSelector } from 'src/redux/hooks';
import { createQuote } from 'src/services/QuoteService';
import WalToast from 'src/utils/WalToast';

import {
  consigneeFormKeys,
  shipperFormKeys,
} from '../../Modals/quoteDetailModal.const';
import { QUOTE_KEYS } from '../createQuote.const';
import {
  setCreateQuoteData,
  setCreateQuoteStep,
  setCompletedStep,
  resetCreateQuoteData,
  createQuoteData as createQuoteDataSelector,
  quoteDetails as quoteDetailsSelectorSelector,
  shipperConsigneeDetails as shipperConsigneeDetailsSelector,
  dimensionsDetails as dimensionsDetailsSelector,
} from '../CreateQuote.slice';

import { createAddressPayload } from './Steps.helper';

export const useSaveNextStep = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const createQuoteData = useAppSelector(createQuoteDataSelector);
  const dimensionsDetails = useAppSelector(dimensionsDetailsSelector);
  const quoteDetails = useAppSelector(quoteDetailsSelectorSelector);
  const shipperConsigneeDetails = useAppSelector(
    shipperConsigneeDetailsSelector
  );

  const createApiPayload = useCallback(
    (data: any) => {
      const shipperAddress = createAddressPayload(
        shipperConsigneeDetails?.shipperAddress,
        shipperFormKeys
      );
      const consigneeAddress = createAddressPayload(
        shipperConsigneeDetails?.consigneeAddress,
        consigneeFormKeys
      );
      const additionalServices = dimensionsDetails?.additionalServices;

      const getDimensions = () => {
        if (
          !dimensionsDetails ||
          dimensionsDetails?.dimensions?.length === 0 ||
          quoteDetails?.classification === QUOTE_CLASSIFICATION?.FTL
        ) {
          return [];
        }

        if (dimensionsDetails?.dimensions?.length === 1) {
          const dimension = dimensionsDetails?.dimensions[0];
          const hasValidValue =
            (dimension.weight && dimension.weight >= 1) ||
            (dimension.itemLength && dimension.itemLength >= 1) ||
            (dimension.width && dimension.width >= 1) ||
            (dimension.height && dimension.height >= 1) ||
            (dimension.totalWeight && dimension.totalWeight >= 1);

          if (!hasValidValue) {
            return [];
          }
        }

        return dimensionsDetails?.dimensions.map((dimension: any) => ({
          id: dimension.id,
          handlingUnit: dimension.handlingUnit,
          handlingUnitNo: dimension.handlingUnitNo,
          weight: dimension.weight,
          itemLength: dimension.itemLength,
          width: dimension.width,
          height: dimension.height,
          totalWeight: dimension.totalWeight,
          isStack: dimension.isStack,
          weightMeasurement: dimensionsDetails.weightMeasurement,
          lengthMeasurement: dimensionsDetails.lengthMeasurement,
          description: dimension.description,
          freightClass: dimension.freightClass,
          commodity: dimension.commodity,
          itemClassForDayross: dimension.itemClassForDayross,
        }));
      };

      return {
        address: {
          ...shipperAddress,
          ...consigneeAddress,
          shipperId: shipperConsigneeDetails?.shipperId,
          consigneeId: shipperConsigneeDetails?.consigneeId,
          customerMasterId: createQuoteData?.customerDetails?.id,
          divisionId: createQuoteData?.divisionId,
          customerBillingAccountId: createQuoteData?.customerBillingAccountId,
          hubCustomerId: createQuoteData?.hubSpotCustomerDetails?.hubCustomerId,
          hubCustomerName:
            createQuoteData?.hubSpotCustomerDetails?.hubCustomerName,
          ...quoteDetails,
          ...data,
          linearFootage: dimensionsDetails?.linearFootage,
          totalWeight: dimensionsDetails?.totalWeight,
        },
        dimensions: getDimensions(),
        services: {
          serviceId: additionalServices?.serviceId?.join(','),

          //limited access
          limitedAccess: additionalServices?.limitedAccess,
          ...(additionalServices?.limitedAccess && {
            limitedAccessType: additionalServices?.limitedAccessType,
            limitedAccessOther: additionalServices?.limitedAccessOther,
          }),

          // inbond
          inbond: additionalServices?.inbond,
          ...(additionalServices?.inbond && {
            inbondType: additionalServices?.inbondType,
            inbondName: additionalServices?.inbondName,
            inbondAddress: additionalServices?.inbondAddress,
            inbondContactMethod: additionalServices?.inbondContactMethod,
            inbondContactValue: additionalServices?.inbondContactValue,
          }),

          // dangerous goods
          dangerousGoods: additionalServices?.dangerousGoods,
          ...(additionalServices?.dangerousGoods && {
            dangerGoodsType: additionalServices?.dangerGoodsType,
            unitedNationsNumber: additionalServices?.unitedNationsNumber,
            packagingGroup: additionalServices?.packagingGroup,
            goodsClass: additionalServices?.goodsClass,
            description: additionalServices?.description,
            emergencyContactName: additionalServices?.emergencyContactName,
            emergencyContactNumber: additionalServices?.emergencyContactNumber,
            emergencyContactExt: additionalServices?.emergencyContactExt,
            emergencyEapnbr: additionalServices?.emergencyEapnbr,
          }),
        },
      };
    },
    [shipperConsigneeDetails, dimensionsDetails, quoteDetails, createQuoteData]
  );

  const onSaveNext = useCallback(
    async (data: any, currentStep: string) => {
      switch (currentStep) {
        case QUOTE_KEYS.QUOTE_DETAILS:
          dispatch(setCreateQuoteData({ data: { quoteDetails: data } }));
          dispatch(setCompletedStep(QUOTE_KEYS.QUOTE_DETAILS));
          dispatch(setCreateQuoteStep(QUOTE_KEYS.SHIPPER_CONSIGNEE_DETAILS));
          break;
        case QUOTE_KEYS.SHIPPER_CONSIGNEE_DETAILS:
          dispatch(
            setCreateQuoteData({ data: { shipperConsigneeDetails: data } })
          );
          dispatch(setCompletedStep(QUOTE_KEYS.SHIPPER_CONSIGNEE_DETAILS));
          dispatch(setCreateQuoteStep(QUOTE_KEYS.DIMENSIONS));
          break;
        case QUOTE_KEYS.DIMENSIONS:
          dispatch(setCreateQuoteData({ data: { dimensionsDetails: data } }));
          dispatch(setCompletedStep(QUOTE_KEYS.DIMENSIONS));
          dispatch(setCreateQuoteStep(QUOTE_KEYS.SHIPMENT_DETAILS));
          break;

        case QUOTE_KEYS.SHIPMENT_DETAILS: {
          const payload = createApiPayload(data);
          console.log('Final payload to submit:', payload);

          // Save to Redux first
          dispatch(setCreateQuoteData({ data: { shipmentDetails: data } }));
          dispatch(setCompletedStep(QUOTE_KEYS.SHIPMENT_DETAILS));

          // Submit to API
          setIsSubmitting(true);

          try {
            const response = await createQuote(payload);

            if (response?.data) {
              WalToast.success('Quote created successfully!');
              console.log('Quote created:', response.data);

              // Reset the form after successful creation
              dispatch(resetCreateQuoteData());

              navigate(PATH.MY_QUOTE);

              return response.data;
            }
          } catch (error: any) {
            console.error('Error creating quote:', error);
            WalToast.error(
              error?.response?.data?.message ||
                'Failed to create quote. Please try again.'
            );
            throw error;
          } finally {
            setIsSubmitting(false);
          }
          break;
        }
      }
    },
    [dispatch, createApiPayload]
  );

  return { onSaveNext, createApiPayload, isSubmitting };
};
