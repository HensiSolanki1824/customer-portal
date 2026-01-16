import {
  Trash01,
  Edit01,
  ChevronUp,
  ChevronDown,
  Check,
} from '@untitled-ui/icons-react/build/cjs';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import BadgeCmp from 'src/components/BadgeCmp';
// import PhoneNumberDisplay from 'src/components/PhoneNumberDisplay';
import TooltipCmp from 'src/components/TooltipCmp';
import TruncateTextCmp from 'src/components/TruncateText';
import { usePhone as usePhoneCommon } from 'src/utils/CommonFunctions';

interface AddressType {
  type: 'shipper' | 'consignee' | 'both';
  label: string;
  style: 'blue' | 'warning' | 'success';
}

interface AdditionalService {
  id: string;
  label: string;
}

interface AddressListRowProps {
  name: string;
  addressTypes: AddressType[];
  address: string;
  contactName: string;
  phoneNumber: string;
  countryFlag?: string;
  additionalServices?: AdditionalService[];
  onEdit?: (addressId: string) => void;
  onDelete?: (addressId: string) => void;
  addressId: string;
}

const AddressListRow: React.FC<AddressListRowProps> = ({
  name,
  addressTypes,
  address,
  contactName,
  phoneNumber,
  countryFlag,
  additionalServices = [],
  onEdit,
  onDelete,
  addressId,
}) => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = React.useState(false);
  const nameRef = useRef<HTMLParagraphElement>(null);
  const addressRef = useRef<HTMLParagraphElement>(null);
  const contactNameRef = useRef<HTMLParagraphElement>(null);
  const { getFormatPhoneWithPlus } = usePhoneCommon();

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit?.(addressId);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete?.(addressId);
  };

  return (
    <div className="overflow-x-auto overflow-y-visible custom-scrollbar scrollbar-hide rounded-xl bg-white border border-utilityGray200 w-full flex-1">
      <div
        className={`flex items-center gap-x-6 justify-between px-5 py-[18px] min-w-fit ${
          additionalServices.length > 0 ? 'cursor-pointer ' : ''
        }`}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="w-[170px] min-w-[170px] max-w-[170px] xlm:w-[180px] xlm:min-w-[180px] xlm:max-w-[180px] xxl:w-[190px] xxl:min-w-[190px] xxl:max-w-[190px]">
          <h6 className="text-gray500 text-[12px] leading-[18px] font-medium mb-1">
            {t('AddressBook.Name')}
          </h6>
          <TruncateTextCmp
            message={name}
            refName={nameRef}
            tooltipType="action"
            truncateTextParentClassName="max-w-[280px]"
          >
            <p
              className="text-textSecondary text-sm min-h-[22px] font-medium block max-w-[190px] truncate"
              ref={nameRef}
            >
              {name}
            </p>
          </TruncateTextCmp>
        </div>
        <div className="w-[150px] min-w-[150px] max-w-[150px] xlm:w-[160px] xlm:min-w-[160px] xlm:max-w-[160px] xxl:w-[180px] xxl:min-w-[180px] xxl:max-w-[180px]">
          <h6 className="text-gray500 text-[12px] leading-[18px] font-medium mb-1">
            {t('AddressBook.Address_Type')}
          </h6>
          <div className="flex items-center gap-x-1">
            {addressTypes.map((type, index) => (
              <BadgeCmp
                key={index}
                mainClassName="border"
                style="modern"
                isSentimentBadge={true}
                type={type.style}
              >
                {type.label}
              </BadgeCmp>
            ))}
          </div>
        </div>
        <div className="w-[230px] min-w-[230px] max-w-[230px] xlm:w-[250px] xlm:min-w-[250px] xlm:max-w-[250px] xxl:w-[300px] xxl:min-w-[300px] xxl:max-w-[300px]">
          <h6 className="text-gray500 text-[12px] leading-[18px] font-medium mb-1">
            {t('AddressBook.Address')}
          </h6>
          <TruncateTextCmp
            message={address}
            refName={addressRef}
            tooltipType="action"
            truncateTextParentClassName="block max-w-[280px]"
          >
            <p
              className="text-textSecondary text-sm min-h-[22px] font-medium truncate block max-w-[280px]"
              ref={addressRef}
            >
              {address}
            </p>
          </TruncateTextCmp>
        </div>
        <div className="w-[180px] min-w-[180px] max-w-[180px] xlm:w-[200px] xlm:min-w-[200px] xlm:max-w-[200px] xxl:w-[220px] xxl:min-w-[220px] xxl:max-w-[220px]">
          <h6 className="text-gray500 text-[12px] leading-[18px] font-medium mb-1">
            {t('AddressBook.Contact_Name')}
          </h6>
          <TruncateTextCmp
            message={contactName}
            refName={contactNameRef}
            tooltipType="action"
            truncateTextParentClassName="block max-w-[220px]"
          >
            <p
              className="text-textSecondary text-sm min-h-[22px] font-medium truncate block max-w-[220px]"
              ref={contactNameRef}
            >
              {contactName}
            </p>
          </TruncateTextCmp>
        </div>
        <div className="w-[150px] min-w-[150px] max-w-[150px] xlm:w-[160px] xlm:min-w-[160px] xlm:max-w-[160px] xxl:w-[170px] xxl:min-w-[170px] xxl:max-w-[170px]">
          <h6 className="text-gray500 text-[12px] leading-[18px] font-medium mb-1">
            {t('AddressBook.Phone_Number')}
          </h6>
          <div className="flex items-center flex-row gap-x-1.5 min-h-[22px]">
            {countryFlag && (
              <span className="flex-none text-base leading-none h-[18px]">
                {countryFlag}
              </span>
            )}
            <p className="text-textSecondary text-[14px] leading-[16px] font-medium text-nowrap">
              {getFormatPhoneWithPlus(phoneNumber) || 'N/A'}
            </p>
          </div>
        </div>
        <div className="w-[90px] min-w-[90px] max-w-[90px] xxl:w-[105px] xxl:min-w-[105px] xxl:max-w-[105px]">
          <div className="flex items-center gap-x-2 justify-end">
            <TooltipCmp message={t('Common.Edit')}>
              <div className="flex items-center justify-center mt-[2px]">
                <Edit01
                  className="w-4 h-4 relative text-grayLight600 cursor-pointer"
                  onClick={handleEdit}
                />
              </div>
            </TooltipCmp>
            <TooltipCmp message={t('Common.Delete')}>
              <Trash01
                className="w-4 h-4 relative text-grayLight600 cursor-pointer"
                onClick={handleDelete}
              />
            </TooltipCmp>
            {isExpanded && additionalServices.length > 0 ? (
              <ChevronUp className="w-4 h-4 flex-none min-w-4 min-h-4 mb-[1.5px]" />
            ) : (
              <ChevronDown
                className={`w-4 h-4 flex-none min-w-4 min-h-4 mb-[1.5px]  ${
                  additionalServices.length === 0
                    ? 'opacity-50 cursor-not-allowed'
                    : ''
                }`}
              />
            )}
          </div>
        </div>
      </div>
      {isExpanded && additionalServices.length > 0 && (
        <div className="px-5 py-3 border-t border-utilityGray200">
          <h6 className="text-gray500 text-xs font-medium mb-2">
            {t('AddressBook.Additional_Services')}
          </h6>
          <div className="flex flex-wrap">
            {additionalServices.map((service) => (
              <div
                key={service.id}
                className="flex gap-1.5 text-grayLight900 truncate pr-[16px]"
              >
                <Check className="w-4 h-4 text-primary flex-none" />
                <h6 className="truncate text-xs text-textSecondary">
                  {service.label}
                </h6>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AddressListRow;
