import React from 'react';
import { useTranslation } from 'react-i18next';
import TableCmp from 'src/components/TableCmp';

interface IProps {
  isLoading: boolean;
  currentLegData: Record<string, any>;
  handlingUnitOptions: any;
}

const LineItemTableRowCmp = ({
  data,
  handlingUnitOptions,
}: {
  data: any;
  handlingUnitOptions: any;
}) => {
  const { t } = useTranslation();
  const handlingUnit = handlingUnitOptions?.find(
    (hu: any) => hu.value === data?.handlingUnit
  );

  return (
    <>
      <td className="px-4 py-3.5 w-1/7">
        <h6 className="text-gray500 text-[11px] leading-[16px] font-normal ">
          {t('Common.Quantity')}
        </h6>
        <p className={`text-textSecondary text-xs leading-[18px] font-medium `}>
          {data?.handlingUnitNo || '-'}
        </p>
      </td>
      <td className="px-4 py-3.5 w-1/7">
        <h6 className="text-gray500 text-[11px] leading-[16px] font-normal ">
          {t('Common.Handling_unit')}
        </h6>
        <p className={`text-textSecondary text-xs leading-[18px] font-medium `}>
          {handlingUnit?.label ? handlingUnit?.label : '-'}
        </p>
      </td>
      <td className="px-4 py-3.5 w-1/7">
        <h6 className="text-gray500 text-[11px] leading-[16px] font-normal ">
          {t('Orders.Dimensions_In')}
        </h6>
        <p className={`text-textSecondary text-xs leading-[18px] font-medium `}>
          {data?.length || 0} X {data?.width || 0} X {data?.height || 0}
        </p>
      </td>
      <td className="px-4 py-3 w-1/7">
        <h6 className="text-gray500 text-[11px] leading-[16px] font-normal ">
          {t('QuotingHub.Common.Freight_Class')}
        </h6>
        <p className={`text-textSecondary text-xs leading-[18px] font-medium `}>
          {data?.freightClass && data?.freightClass != ''
            ? data?.freightClass
            : '-'}
        </p>
      </td>
      <td className="px-4 py-3.5 w-1/7">
        <h6 className="text-gray500 text-[11px] leading-[16px] font-normal ">
          {t('Orders.Total_weight_lbs')}
        </h6>
        <p className={`text-textSecondary text-xs leading-[18px] font-medium `}>
          {data?.totalWeight && data?.totalWeight != ''
            ? data?.totalWeight
            : '-'}
        </p>
      </td>
      <td className="px-4 py-3.5 w-1/7">
        <h6 className="text-gray500 text-[11px] leading-[16px] font-normal ">
          {t('Orders.REF_Number')}
        </h6>
        <p className={`text-textSecondary text-xs leading-[18px] font-medium`}>
          {data?.refNumber && data?.refNumber != '' ? data?.refNumber : '-'}
        </p>
      </td>
      <td className="px-4 py-3.5 w-1/7">
        <h6 className="text-gray500 text-[11px] leading-[16px] font-normal ">
          {t('Common.Description')}
        </h6>
        <p className={`text-textSecondary text-xs leading-[18px] font-medium `}>
          {data?.description && data?.description != ''
            ? data?.description
            : '-'}
        </p>
      </td>
    </>
  );
};

const RenderOrderDimensionSection = ({
  currentLegData,
  handlingUnitOptions,
}: IProps) => {
  const { t } = useTranslation();

  return (
    <div className="border-b border-utilityGray200 bg-gray25 last:border-b-0">
      <h6 className="text-grayLight900 text-sm font-medium uppercase">
        {t('Orders.Line_Items')}
      </h6>

      <div className="">
        {currentLegData?.order_dimensions?.length > 0 && (
          <div className="mt-0 overflow-hidden flex-none">
            <div className="overflow-auto custom-scrollbar">
              <TableCmp
                tableWrapClass="table-with-spacing table-box !border-spacing-y-2"
                tableDataArr={currentLegData?.order_dimensions || []}
                TableRowCmp={LineItemTableRowCmp}
                tableHeaderClass="!hidden"
                tableRowCmpProps={{ handlingUnitOptions }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RenderOrderDimensionSection;
