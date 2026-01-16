import React from 'react';
import { useTranslation } from 'react-i18next';
import { classOptions } from 'src/app/Orders/order.const';
import BadgeCmp from 'src/components/BadgeCmp';
import {
  getFormattedDate,
  getDateWithSuffixFormat,
} from 'src/utils/CommonFunctions';

interface IProps {
  isLoading: boolean;
  currentLegData: Record<string, any>;
  order: any;
  weightMeasurement: string;
}

const RenderOrderSection = ({
  isLoading,
  currentLegData,
  order,
  weightMeasurement,
}: IProps) => {
  const { t } = useTranslation();

  return (
    <>
      <h6 className="text-grayLight900 text-sm font-medium uppercase">
        {t('Orders.Order_Details')}
      </h6>

      <ul className="rounded-lg border border-utilityGray200 bg-white flex flex-wrap overflow-hidden [&>li]:relative [&>li]:before:content-[''] [&>li]:before:h-px [&>li]:before:w-[90vw] [&>li]:before:bg-utilityGray200 [&>li]:before:-top-px [&>li]:before:left-0 [&>li]:before:absolute">
        <li className="px-4 py-3 w-1/4 space-y-1 ">
          <h6 className="text-gray500 text-[11px] leading-[1.2] font-normal uppercase">
            {t('Orders.Order_Type')}
          </h6>
          <BadgeCmp
            style="modern"
            type="success"
            mainClassName={`${isLoading ? 'custom-loading' : ''}`}
          >
            {classOptions.find(
              (option: any) => option.value === order?.orderType
            )?.label || 'Volume LTL'}
          </BadgeCmp>
        </li>
        <li className="px-4 py-3 w-1/4 space-y-1">
          <h6 className="text-gray500 text-[11px] leading-[1.2] font-normal uppercase">
            {t('Orders.Equipment_Type')}
          </h6>
          <p
            className={`text-textSecondary text-xs font-medium ${
              isLoading ? 'custom-loading' : ''
            }`}
          >
            {!isLoading
              ? currentLegData?.equipmentTypeFullName &&
                currentLegData?.equipmentTypeFullName != ''
                ? currentLegData?.equipmentTypeFullName
                : '-'
              : '13123556'}
          </p>
        </li>
        <li className="px-4 py-3 w-1/4 space-y-1">
          <h6 className="text-gray500 text-[11px] leading-[1.2] font-normal uppercase">
            {t('Common.Linear_Footage')}
          </h6>
          <p
            className={`text-textSecondary text-xs font-medium ${
              isLoading ? 'custom-loading' : ''
            }`}
          >
            {!isLoading
              ? currentLegData?.linearFootage &&
                currentLegData?.linearFootage != ''
                ? `${currentLegData?.linearFootage} Ft.`
                : '-'
              : '123456'}
          </p>
        </li>
        <li className="px-4 py-3 w-1/4 space-y-1">
          <h6 className="text-gray500 text-[11px] leading-[1.2] font-normal uppercase">
            {t('Common.Total_Weight')}
          </h6>
          <p
            className={`text-textSecondary text-xs font-medium ${
              isLoading ? 'custom-loading' : ''
            }`}
          >
            {!isLoading
              ? currentLegData?.totalWeight && currentLegData?.totalWeight != ''
                ? `${
                    currentLegData?.totalWeight
                  } ${weightMeasurement?.toLowerCase()}`
                : '-'
              : '13123556'}
          </p>
        </li>
        <li className="px-4 py-3 w-1/4 space-y-1">
          <h6 className="text-gray500 text-[11px] leading-[1.2] font-normal uppercase">
            {t('Orders.Reference_Number')}
          </h6>
          <p
            className={`text-textSecondary text-xs font-medium ${
              isLoading ? 'custom-loading' : ''
            }`}
          >
            {!isLoading
              ? currentLegData?.refNumber && currentLegData?.refNumber != ''
                ? currentLegData?.refNumber
                : '-'
              : '123456'}
          </p>
        </li>
        <li className="px-4 py-3 w-1/4 space-y-1">
          <h6 className="text-gray500 text-[11px] leading-[1.2] font-normal uppercase">
            {t('Orders.PO_Number')}
          </h6>
          <p
            className={`text-textSecondary text-xs font-medium ${
              isLoading ? 'custom-loading' : ''
            }`}
          >
            {!isLoading
              ? currentLegData?.poNumber && currentLegData?.poNumber != ''
                ? currentLegData?.poNumber
                : '-'
              : '13123556'}
          </p>
        </li>
        <li className="px-4 py-3 w-1/4 space-y-1">
          <h6 className="text-gray500 text-[11px] leading-[1.2] font-normal uppercase">
            {t('Common.Pickup_Date')}
          </h6>
          <p
            className={`text-textSecondary text-xs font-medium ${
              isLoading ? 'custom-loading' : ''
            }`}
            dangerouslySetInnerHTML={{
              __html: currentLegData?.expectedPickupTime
                ? getDateWithSuffixFormat(
                    getFormattedDate(
                      currentLegData?.expectedPickupTime,
                      `ddd MMM Do, YYYY`
                    )
                  )
                : '-',
            }}
          />
        </li>
        <li className="px-4 py-3 w-1/4 space-y-1">
          <h6 className="text-gray500 text-[11px] leading-[1.2] font-normal uppercase">
            {t('Orders.Estimated_Delivery_Date')}
          </h6>
          <p
            className={`text-textSecondary text-xs font-medium ${
              isLoading ? 'custom-loading' : ''
            }`}
            dangerouslySetInnerHTML={{
              __html: currentLegData?.expectedEstimatedDeliveryTime
                ? getDateWithSuffixFormat(
                    getFormattedDate(
                      currentLegData?.expectedEstimatedDeliveryTime,
                      `ddd MMM Do, YYYY`
                    )
                  )
                : '-',
            }}
          />
        </li>
      </ul>
    </>
  );
};

export default RenderOrderSection;
