import React from 'react';
import { useTranslation } from 'react-i18next';
import { filterServicesByType } from 'src/app/Orders/order.helpers';

import AdditionServiceSection from '../AdditionServiceSection';

import RenderOrderDimensionSection from './RenderOrderDimensionSection';
import RenderOrderSection from './RenderOrderSection';

interface IProps {
  order: any;
  orderLegs: any[];
  currentLegData: any;
  isLoading: boolean;
  weightMeasurement: string;
  serviceList: any[];
}

const OrderDetailsTab = ({
  order,
  currentLegData,
  isLoading,
  serviceList,
  weightMeasurement = 'KG',
}: IProps) => {
  const { t } = useTranslation();

  const otherAddtionalService = filterServicesByType(
    serviceList,
    currentLegData?.additionalServices?.serviceId,
    'OTHER'
  );

  return (
    <div className="rounded-lg bg-white [&>*]:p-4 !p-0 overflow-hidden">
      <div className="border-b pb-4 border-utilityGray200 bg-gray25 last:border-b-0 space-y-3">
        <RenderOrderSection
          isLoading={isLoading}
          currentLegData={currentLegData}
          order={order}
          weightMeasurement={weightMeasurement}
        />
      </div>
      {currentLegData?.order_dimensions?.length > 0 &&
        currentLegData?.order_dimensions[0]?.id && (
          <RenderOrderDimensionSection
            isLoading={isLoading}
            currentLegData={currentLegData}
            handlingUnitOptions={[]}
          />
        )}
      {otherAddtionalService?.length > 0 && (
        <div className="border-b border-utilityGray200 bg-gray25 last:border-b-0 space-y-3">
          <h6 className="text-grayLight900 text-sm font-medium uppercase">
            {t('Common.Other_Additional_Services')}
          </h6>
          <AdditionServiceSection
            additionalService={otherAddtionalService}
            type={''}
            serviceWrap={'-mt-[5px]'}
          />
        </div>
      )}
    </div>
  );
};

export default OrderDetailsTab;
