import { Check, XClose } from '@untitled-ui/icons-react/build/cjs';
import React from 'react';
import { useTranslation } from 'react-i18next';

interface AdditionalServicesProps {
  title: string;
  services: string[];
  isLoading: boolean;
}

const AdditionalServices = ({
  title,
  services,
  isLoading,
}: AdditionalServicesProps) => {
  const { t } = useTranslation();
  const hasServices = services && services.length > 0;

  return (
    <div className="space-y-1 pt-4 border-t border-utilityGray20">
      <h6 className="text-gray500 text-[11px] leading-[1.2] font-medium uppercase">
        {title}:
      </h6>

      {!hasServices && (
        <div className="flex gap-x-1">
          <XClose className="w-5 h-4 text-fgErrorPrimary" />
          <p className="text-textSecondary text-xs font-medium">
            {t('AddressBook.No_title_added', {
              title: title,
            })}
          </p>
        </div>
      )}

      {hasServices && (
        <div className="flex flex-wrap gap-2.5">
          {services.map((service, index) => (
            <div key={index} className="flex items-center gap-x-1">
              <Check className="w-5 h-5 text-primary" />
              <p
                className={`text-textSecondary text-xs font-medium ${
                  isLoading ? 'custom-loading' : ''
                }`}
              >
                {service}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdditionalServices;
