import React from 'react';
import { useTranslation } from 'react-i18next';
import CheckBox from 'src/components/CheckBox';
import TooltipCmp from 'src/components/TooltipCmp';
import { QUOTE_CLASSIFICATION } from 'src/constants/common';

const ServiceList = ({
  data,
  handleChange,
  selectedServices,
  isOtherService = false,
  classification = 'ltl',
}: {
  data: any;
  handleChange: any;
  selectedServices: any;
  isOtherService?: boolean;
  classification?: string;
}) => {
  const { t } = useTranslation();

  if (isOtherService) {
    return (
      <>
        {data.map((val: any) =>
          classification == QUOTE_CLASSIFICATION.FTL ||
          val.slug === 'load_insurance' ||
          (classification !== QUOTE_CLASSIFICATION.FTL &&
            val.loadLinkTerm !== null) ? (
            <div
              className="w-1/3 p-1.5 flex items-center"
              key={`service_${val.id}`}
            >
              <div className="flex cursor-pointer">
                <CheckBox
                  id={`service_${val.id}`}
                  onChangeFunc={handleChange}
                  name={val.slug}
                  value={val.id}
                  checked={selectedServices.includes(val.id)}
                  parentClassName="mt-px"
                />
                <div className="leading-[0.9] space-x-1.5 flex items-center truncate pl-1.5">
                  <>
                    <label
                      htmlFor={`service_${val.id}`}
                      className={`leading-4 text-textSecondary text-xs font-medium truncate cursor-pointer`}
                    >
                      {val.slug === 'after_hours_pickup'
                        ? t('QuotingHub.Common.After_Hours_Pickup')
                        : val.name}
                    </label>
                  </>
                </div>
              </div>
            </div>
          ) : (
            ''
          )
        )}
      </>
    );
  }

  return (
    <div className="flex flex-wrap border border-utilityGray200 rounded-lg p-1.5">
      {data.map((val: any) => (
        <div className="p-1.5 w-1/3" key={`service_${val.id}`}>
          <div className="flex cursor-pointer">
            <CheckBox
              id={`service_${val.id}`}
              onChangeFunc={handleChange}
              name={val.slug}
              value={val.id}
              checked={selectedServices.includes(val.id)}
              parentClassName="mt-px"
              disabled={val.isOnlyForFTL}
            />
            <div className="leading-[0.9] space-x-1.5 flex items-center truncate pl-1.5">
              {val.slug === 'pickup_appointment_required' ||
              val.slug === 'delivery_appointment_required' ||
              val.slug === 'after_hours_pickup' ? (
                <TooltipCmp message={val.name}>
                  <label
                    htmlFor={`service_${val.id}`}
                    className={`leading-4 text-textSecondary text-xs font-medium truncate ${
                      val.isOnlyForFTL ? 'line-through' : 'cursor-pointer'
                    }`}
                  >
                    {val.slug === 'pickup_appointment_required'
                      ? t('QuotingHub.Common.Pickup_Appointment')
                      : val.slug === 'delivery_appointment_required'
                      ? t('Orders.Delivery_Appointments')
                      : t('QuotingHub.Common.After_Hours_Pickup')}
                  </label>
                </TooltipCmp>
              ) : (
                <label
                  htmlFor={`service_${val.id}`}
                  className={`leading-4 text-textSecondary text-xs font-medium truncate ${
                    val.isOnlyForFTL ? 'line-through' : 'cursor-pointer'
                  }`}
                >
                  {val.slug === 'after_hours_pickup'
                    ? t('QuotingHub.Common.After_Hours_Pickup')
                    : val.name}
                </label>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ServiceList;
