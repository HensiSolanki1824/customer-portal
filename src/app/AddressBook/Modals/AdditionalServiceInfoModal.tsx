import React from 'react';
import CommonModal from 'src/components/CommonModal';
import { iconMap } from 'src/constants/common';

interface IProps {
  handleClose: any;
  services: Array<{
    name: string;
    description: string;
  }>;
  title?: string;
}

const AdditionalServiceInfoModal = ({
  handleClose,
  services,
  title,
}: IProps) => (
  <CommonModal
    title={title || 'Additional Services '}
    handleClose={() => handleClose(false)}
    size={'max-w-[810px]'}
    isOverflow={true}
    modalClassName="flex flex-col"
  >
    <div className="px-6 py-6 overflow-y-auto custom-scrollbar-v2">
      <div className="grid grid-cols-2 gap-x-5 gap-y-5">
        {services.map((service, index) => (
          <div key={`service_${index}`} className="w-full">
            <div className="rounded-lg border border-utilityGray200 bg-white shadow-xs px-3 py-4 space-y-2 h-full">
              <div className="flex items-center gap-1.5">
                {iconMap[service.name]?.icon && (
                  <div className="flex items-center">
                    {React.createElement(
                      iconMap[service.name].icon,
                      iconMap[service.name]?.className
                        ? {
                            className: iconMap[service.name].className,
                          }
                        : {}
                    )}
                  </div>
                )}
                <h6 className="text-grayLight900 text-sm font-semibold">
                  {service.name}
                </h6>
              </div>
              <p className="text-grayLight600 text-xs font-normal">
                {service.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </CommonModal>
);

export default AdditionalServiceInfoModal;
