import moment from 'moment';
import React, { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import BadgeCmp from 'src/components/BadgeCmp';
import { CLASSIFICATION_BADGE_CONFIG } from 'src/constants/common';
import { formatDateValue } from 'src/utils/CommonFunctions';

import { BookOrderStepProps } from './types';

const InfoRow = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-col sm:flex-row ">{children}</div>
);

const InfoSection = ({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) => (
  <div className={`flex flex-col gap-1.5 p-2 border-b ${className}`}>
    <div className="text-xs font-normal text-[#475467]">{label}</div>
    <div className="text-xs font-medium text-[#344054] break-words">
      {value}
    </div>
  </div>
);

const BookOrderStep4: React.FC<BookOrderStepProps> = ({
  formData,
  appearance,
  browserTimezone,
  totalCost,
  estimatedTransitTime,
  onFormDataChange,
  handlingUnitOptions,
}: any) => {
  const { t } = useTranslation();

  useEffect(() => {
    const acceptTerms =
      formData?.reviewDetails?.acceptTerms ?? formData?.acceptTerms;

    if (!acceptTerms) {
      onFormDataChange({
        acceptTerms: true,
        reviewDetails: {
          ...formData?.reviewDetails,
          acceptTerms: true,
        },
      });
    }
  }, [
    formData?.reviewDetails?.acceptTerms,
    formData?.acceptTerms,
    formData?.reviewDetails,
    onFormDataChange,
  ]);

  const classificationBadge = useMemo(() => {
    const classification =
      formData?.orderDetails?.classification || formData?.classification;
    const config = CLASSIFICATION_BADGE_CONFIG[classification];
    if (!config) return null;

    return (
      <BadgeCmp style="modern" type={config.type}>
        {t(config.label)}
      </BadgeCmp>
    );
  }, [formData?.orderDetails?.classification, formData?.classification, t]);

  // Format dates for display
  const formatDisplayDate = useMemo(
    () => (dateString: string) => {
      if (!dateString) return t('BookOrder.Not_Set');

      try {
        return formatDateValue(
          dateString,
          appearance?.timezone ?? browserTimezone
        );
      } catch (error) {
        return moment(dateString).format('dddd, MMM Do - YYYY');
      }
    },
    [appearance?.timezone, browserTimezone]
  );

  // Get equipment type display name
  const equipmentTypeDisplay = useMemo(
    () =>
      formData?.orderDetails?.equipment?.primary?.fullName ||
      formData?.primaryEquipmentTypeFullName ||
      formData?.orderDetails?.equipment?.primary?.type ||
      formData?.primaryEquipmentType ||
      t('BookOrder.Not_Specified'),
    [
      formData?.orderDetails?.equipment?.primary?.fullName,
      formData?.primaryEquipmentTypeFullName,
      formData?.orderDetails?.equipment?.primary?.type,
      formData?.primaryEquipmentType,
    ]
  );

  // Format weight with unit
  const weightDisplay = useMemo(() => {
    const weight =
      formData?.orderDetails?.specifications?.totalWeight ||
      formData?.totalWeight;
    if (!weight) return t('BookOrder.Not_Specified');

    return `${weight} lbs`;
  }, [
    formData?.orderDetails?.specifications?.totalWeight,
    formData?.totalWeight,
  ]);

  // Format linear footage
  const linearFootageDisplay = useMemo(() => {
    const linearFootage =
      formData?.orderDetails?.specifications?.linearFootage ||
      formData?.linearFootage;
    if (!linearFootage) return t('BookOrder.Not_Specified');

    return `${linearFootage} ft`;
  }, [
    formData?.orderDetails?.specifications?.linearFootage,
    formData?.linearFootage,
  ]);

  // Format pickup and delivery dates
  const pickupDateDisplay = useMemo(
    () =>
      formatDisplayDate(
        formData?.shipperDetails?.pickup?.date || formData?.pickupDate
      ),
    [
      formData?.shipperDetails?.pickup?.date,
      formData?.pickupDate,
      formatDisplayDate,
    ]
  );

  const deliveryDateDisplay = useMemo(
    () =>
      formatDisplayDate(
        formData?.consigneeDetails?.delivery?.date || formData?.deliveryDate
      ),
    [
      formData?.consigneeDetails?.delivery?.date,
      formData?.deliveryDate,
      formatDisplayDate,
    ]
  );

  // Format cost display
  const costDisplay = useMemo(() => {
    if (totalCost) return `$${totalCost}`;

    const commercialValue =
      formData?.orderDetails?.insurance?.commercialValue ||
      formData?.insuranceCommercialValue;

    if (commercialValue) {
      const currency =
        formData?.orderDetails?.insurance?.currencyType ||
        formData?.insuranceCurrencyType ||
        'CAD';

      return `${currency} $${commercialValue}`;
    }

    return t('BookOrder.To_Be_Calculated');
  }, [
    totalCost,
    formData?.orderDetails?.insurance?.commercialValue,
    formData?.insuranceCommercialValue,
    formData?.orderDetails?.insurance?.currencyType,
    formData?.insuranceCurrencyType,
  ]);

  // Format transit time
  const transitTimeDisplay = useMemo(
    () => estimatedTransitTime || t('BookOrder.To_Be_Determined'),
    [estimatedTransitTime]
  );

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h6 className="text-grayLight900 text-xs font-medium">
          {t('BookOrder.Address')}
        </h6>
        <div className="rounded-lg border border-utilityGray200 bg-gray25 flex">
          <div className="w-1/2">
            <div className="px-4 py-3 space-y-1.5">
              <h6 className="text-grayLight600 text-xs font-normal">
                {t('BookOrder.Shipper_Name_Address')}
              </h6>
              <div>
                <p className="text-textSecondary text-xs leading-[1.5] font-medium">
                  {formData?.shipperDetails?.contact?.name ||
                    formData?.shipperName ||
                    '-'}
                </p>
                <p className="text-textSecondary text-xs leading-[1.5] font-medium">
                  {formData?.shipperDetails?.address?.fullAddress ||
                    formData?.shipperFullAddress ||
                    '-'}
                </p>
              </div>
            </div>
          </div>
          <div className="w-1/2">
            <div className="px-4 py-3 space-y-1.5">
              <h6 className="text-grayLight600 text-xs font-normal">
                {t('BookOrder.Consignee_Name_Address')}
              </h6>
              <div>
                <p className="text-textSecondary text-xs leading-[1.5] font-medium">
                  {formData?.consigneeDetails?.contact?.name ||
                    formData?.consigneeName ||
                    '-'}
                </p>
                <p className="text-textSecondary text-xs leading-[1.5] font-medium">
                  {formData?.consigneeDetails?.address?.fullAddress ||
                    formData?.consigneeFullAddress ||
                    '-'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="space-y-1.5">
        <h6 className="text-grayLight900 text-xs font-medium">
          {t('BookOrder.Order_Summary')}
        </h6>
        <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25">
          <InfoRow>
            <div className="flex-1 p-3 border-b">
              <div className="text-xs text-[#475467] mb-1.5">
                {t('BookOrder.Order_Type')}
              </div>
              {classificationBadge}
            </div>
            <InfoSection
              label={t('BookOrder.Equipment_Type')}
              value={equipmentTypeDisplay}
              className="flex-1"
            />
            <InfoSection
              label={t('BookOrder.Linear_Footage')}
              value={linearFootageDisplay}
              className="flex-1"
            />
          </InfoRow>
          <InfoRow>
            <InfoSection
              label={t('BookOrder.Total_Weight')}
              value={weightDisplay}
              className="flex-1"
            />
            <InfoSection
              label={t('BookOrder.Pickup_Date')}
              value={pickupDateDisplay}
              className="flex-1"
            />
            <InfoSection
              label={t('BookOrder.Delivery_Date')}
              value={deliveryDateDisplay}
              className="flex-1"
            />
          </InfoRow>
          <InfoRow>
            <InfoSection
              label={t('BookOrder.Total_Cost')}
              value={costDisplay}
              className="flex-1 border-none"
            />
            <InfoSection
              label={t('BookOrder.Est_Transit_Time')}
              value={transitTimeDisplay}
              className="flex-1 border-none"
            />
            <div className="flex-1" />
          </InfoRow>
        </div>
      </div>
      {(formData?.orderDetails?.classification?.toLowerCase() === 'ltl' ||
        formData?.classification?.toLowerCase() === 'ltl') && (
        <div className="space-y-1.5">
          <h6 className="text-grayLight900 text-xs font-medium">
            {t('BookOrder.Line_Items')}
          </h6>
          <div className="rounded-lg border border-utilityGray200 bg-gray25">
            {(() => {
              const dimensions =
                formData?.orderDetails?.dimensions || formData?.dimensions;

              return dimensions && dimensions.length > 0 ? (
                <div className="divide-y divide-utilityGray200">
                  {/* Header Row */}
                  <div className="grid grid-cols-5 gap-2 p-3 bg-utilityGray50">
                    <div className="text-xs font-medium text-[#475467]">
                      {t('BookOrder.Total_Quantity')}
                    </div>
                    <div className="text-xs font-medium text-[#475467]">
                      {t('BookOrder.Dimensions')}
                    </div>
                    <div className="text-xs font-medium text-[#475467]">
                      {t('BookOrder.Freight_Class')}
                    </div>
                    <div className="text-xs font-medium text-[#475467]">
                      {t('BookOrder.Total_Weight')}
                    </div>
                    <div className="text-xs font-medium text-[#475467]">
                      {t('BookOrder.Description')}
                    </div>
                  </div>
                  {/* Line Items */}
                  {dimensions.map((item: any, index: number) => (
                    <div key={index} className="grid grid-cols-5 gap-2 p-3">
                      <div className="text-xs font-medium text-[#344054] break-words">
                        {item?.handlingUnit || '-'}{' '}
                        {handlingUnitOptions?.find(
                          (option: any) => option?.value === item?.handlingUnit
                        )?.label ||
                          item?.handlingUnitDetails?.name ||
                          ''}
                      </div>
                      <div className="text-xs font-medium text-[#344054] break-words">
                        {item?.itemLength && item?.width && item?.height
                          ? `${item.itemLength}" x ${item.width}" x ${item.height}"`
                          : '-'}
                      </div>
                      <div className="text-xs font-medium text-[#344054] break-words">
                        {item?.freightClass || '-'}
                      </div>
                      <div className="text-xs font-medium text-[#344054] break-words">
                        {item?.totalWeight || item?.weight || '-'}{' '}
                        {item?.weightMeasurement?.toLowerCase() || ''}
                      </div>
                      <div className="text-xs font-medium text-[#344054] break-words">
                        {item?.description || '-'}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center">
                  <div className="text-sm text-[#475467]">
                    {t('BookOrder.No_Line_Items')}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

export default BookOrderStep4;
