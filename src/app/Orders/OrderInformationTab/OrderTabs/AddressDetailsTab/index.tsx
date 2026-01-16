import { Check } from '@untitled-ui/icons-react/build/cjs';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import TruncateTextCmp from 'src/components/TruncateText';
import { type RootState } from 'src/redux/store';

const AddressDetailsTab = () => {
  const { t } = useTranslation();
  const shipperAddressRef = useRef<HTMLParagraphElement>(null);
  const consigneeAddressRef = useRef<HTMLParagraphElement>(null);
  const currentUser = useSelector((state: RootState) => state.auth.currentUser);

  return (
    <div className="flex !p-0 bg-gray25 rounded-lg">
      {/* SHIPPER Section */}
      <div className="w-1/2 p-4 border-r border-utilityGray200">
        <div className="flex items-center gap-x-1 mb-3">
          <h6 className="text-grayLight900 text-sm font-medium uppercase">
            {t('Orders.Shipper')}
          </h6>
          <p className="text-grayLight600 text-xs leading-[1.5] uppercase font-normal">
            ({t('Orders.From')})
          </p>
        </div>

        <ul className="rounded-lg border border-utilityGray200 bg-white">
          <li className="last:border-b-0 border-b border-utilityGray200 px-4 py-3 space-y-1">
            <h6 className="text-grayLight600 text-xs leading-[15px] font-normal">
              {t('Orders.Name_Address')}
            </h6>
            <p className="text-textSecondary text-sm font-medium">
              Western Alliance HQ
            </p>
            <TruncateTextCmp
              message="705 Rue Sainte-Catherine, Montréal, QC H3B 4G5, Canada"
              refName={shipperAddressRef}
              parentClassName="w-full"
            >
              <p
                ref={shipperAddressRef}
                className="text-textSecondary text-xs leading-[1.5] font-medium line-clamp-1"
              >
                705 Rue Sainte-Catherine, Montréal, QC H3B 4G5, Canada
              </p>
            </TruncateTextCmp>
          </li>

          <li className="last:border-b-0 border-b border-utilityGray200 px-4 py-3 flex">
            <div className="w-1/2 space-y-1">
              <h6 className="text-grayLight600 text-xs leading-[15px] font-normal">
                Contact Name
              </h6>
              <p className="text-textSecondary text-sm font-medium">
                {currentUser?.salesRep?.salesrepname || '-'}
              </p>
            </div>
            <div className="w-1/2 space-y-1">
              <h6 className="text-grayLight600 text-xs leading-[15px] font-normal">
                Phone Number
              </h6>
              <p className="text-textSecondary text-sm font-medium">
                {currentUser?.salesRep?.phone || '-'}
              </p>
            </div>
          </li>

          <li className="last:border-b-0 border-b border-utilityGray200 px-4 py-3 space-y-1">
            <h6 className="text-grayLight600 text-xs leading-[15px] font-normal">
              Email
            </h6>
            <p className="text-textSecondary text-sm font-medium">
              {currentUser?.salesRep?.salesrepemail || '-'}
            </p>
          </li>
        </ul>

        {/* Pickup Additional Services */}
        <div className="mt-3">
          <div className="rounded-lg border border-utilityGray200 bg-white px-4 py-3">
            <h6 className="text-grayLight600 text-xs leading-[15px] font-normal mb-1.5">
              {t('Orders.Pickup_Additional_Services')}
            </h6>
            <div className="flex flex-wrap -mx-[5px] -mb-[5px] -mt-[5px]">
              <div className="flex gap-2 text-grayLight900 truncate px-[5px] py-[5px]">
                <Check className="w-4 h-4 text-primary flex-none" />
                <h6 className="truncate text-xs text-textSecondary">
                  Pickup appointment required
                </h6>
              </div>
              <div className="flex gap-2 text-grayLight900 truncate px-[5px] py-[5px]">
                <Check className="w-4 h-4 text-primary flex-none" />
                <h6 className="truncate text-xs text-textSecondary">
                  Trade show pick up
                </h6>
              </div>
              <div className="flex gap-2 text-grayLight900 truncate px-[5px] py-[5px]">
                <Check className="w-4 h-4 text-primary flex-none" />
                <h6 className="truncate text-xs text-textSecondary">
                  Limited access pickup
                </h6>
              </div>
              <div className="flex gap-2 text-grayLight900 truncate px-[5px] py-[5px]">
                <Check className="w-4 h-4 text-primary flex-none" />
                <h6 className="truncate text-xs text-textSecondary">
                  After hours / weekend / holiday pickup
                </h6>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CONSIGNEE Section */}
      <div className="w-1/2 p-4">
        <div className="flex items-center gap-x-1 mb-3">
          <h6 className="text-grayLight900 text-sm font-medium uppercase">
            {t('Orders.Consignee')}
          </h6>
          <p className="text-grayLight600 text-xs leading-[1.5] uppercase font-normal">
            ({t('Orders.To')})
          </p>
        </div>

        <ul className="rounded-lg border border-utilityGray200 bg-white">
          <li className="last:border-b-0 border-b border-utilityGray200 px-4 py-3 space-y-1">
            <h6 className="text-grayLight600 text-xs leading-[15px] font-normal">
              {t('Orders.Name_Address')}
            </h6>
            <p className="text-textSecondary text-sm font-medium">
              Bernier Group
            </p>
            <TruncateTextCmp
              message="St Lawrence-East Bayfront-The Islands, ON, Canada"
              refName={consigneeAddressRef}
              parentClassName="w-full"
            >
              <p
                ref={consigneeAddressRef}
                className="text-textSecondary text-xs leading-[1.5] font-medium line-clamp-1"
              >
                St Lawrence-East Bayfront-The Islands, ON, Canada
              </p>
            </TruncateTextCmp>
          </li>

          <li className="last:border-b-0 border-b border-utilityGray200 px-4 py-3 flex">
            <div className="w-1/2 space-y-1">
              <h6 className="text-grayLight600 text-xs leading-[15px] font-normal">
                Contact Name
              </h6>
              <p className="text-textSecondary text-sm font-medium">
                {currentUser?.salesRep?.salesrepname || '-'}
              </p>
            </div>
            <div className="w-1/2 space-y-1">
              <h6 className="text-grayLight600 text-xs leading-[15px] font-normal">
                Phone Number
              </h6>
              <p className="text-textSecondary text-sm font-medium">
                {currentUser?.salesRep?.phone || '-'}
              </p>
            </div>
          </li>

          <li className="last:border-b-0 border-b border-utilityGray200 px-4 py-3 space-y-1">
            <h6 className="text-grayLight600 text-xs leading-[15px] font-normal">
              Email
            </h6>
            <p className="text-textSecondary text-sm font-medium">
              {currentUser?.salesRep?.salesrepemail || '-'}
            </p>
          </li>
        </ul>

        {/* Delivery Additional Services */}
        <div className="mt-3">
          <div className="rounded-lg border border-utilityGray200 bg-white px-4 py-3">
            <h6 className="text-grayLight600 text-xs leading-[15px] font-normal mb-1.5">
              {t('Orders.Delivery_Additional_Services')}
            </h6>
            <div className="flex flex-wrap -mx-[5px] -mb-[5px] -mt-[5px]">
              <div className="flex gap-2 text-grayLight900 truncate px-[5px] py-[5px]">
                <Check className="w-4 h-4 text-primary flex-none" />
                <h6 className="truncate text-xs text-textSecondary">
                  Residential delivery
                </h6>
              </div>
              <div className="flex gap-2 text-grayLight900 truncate px-[5px] py-[5px]">
                <Check className="w-4 h-4 text-primary flex-none" />
                <h6 className="truncate text-xs text-textSecondary">
                  Limited access delivery
                </h6>
              </div>
              <div className="flex gap-2 text-grayLight900 truncate px-[5px] py-[5px]">
                <Check className="w-4 h-4 text-primary flex-none" />
                <h6 className="truncate text-xs text-textSecondary">
                  Delivery appointment required
                </h6>
              </div>
              <div className="flex gap-2 text-grayLight900 truncate px-[5px] py-[5px]">
                <Check className="w-4 h-4 text-primary flex-none" />
                <h6 className="truncate text-xs text-textSecondary">
                  Threshold delivery
                </h6>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddressDetailsTab;
