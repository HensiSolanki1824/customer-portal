import { InfoCircle } from '@untitled-ui/icons-react/build/cjs';
import React from 'react';
import { Controller, Control, FieldErrors } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import ActionTooltip from 'src/components/ActionTooltip';
import CardWithOptions from 'src/components/CardWithOptions';
import SelectBox from 'src/components/SelectBox/SelectBox';

interface IAddress {
  fullAddress?: string;
  address1?: string;
  city?: string;
  state?: string;
  stateCode?: string;
  country?: string;
  countryCode?: string;
  postal?: string;
  latitude?: string;
  longitude?: string;
  streetNumber?: string;
  timezone?: string;
  additionalServiceIds?: number[];
}

interface IOption {
  label: string;
  value: string | number;
}

interface ShipperConsigneeSelectorProps {
  control: Control<any>;
  isShipper: boolean;
  isEditId: boolean;
  watchCompanyName: string;
  watchShipperAddress: IAddress | null;
  watchShipperFullAddress: string | undefined;
  shipperOptions: IOption[];
  consigneeOptions: IOption[];
  errors: FieldErrors<any>;
  handleShipperChange: (onChange: any) => (value: any) => void;
  handleCreateNew: () => void;
  handleCardActionType: (value: string) => () => void;
  onInputChange?: (e: any, inputAction: any) => void;
  fieldName?: string;
  isAddressLoading?: boolean;
  showDeleteOption?: boolean;
}

const ShipperConsigneeSelector = ({
  control,
  isShipper,
  isEditId,
  watchCompanyName,
  watchShipperAddress,
  watchShipperFullAddress,
  shipperOptions,
  consigneeOptions,
  errors,
  handleShipperChange,
  handleCreateNew,
  handleCardActionType,
  onInputChange,
  fieldName = 'id',
  isAddressLoading = false,
  showDeleteOption = true,
}: ShipperConsigneeSelectorProps) => {
  const { t } = useTranslation();

  if (isEditId) {
    return null;
  }

  const hasCompanyNameError = isShipper
    ? !!errors.shipperCompanyName
    : !!errors.consigneeCompanyName;

  const hasAddressError = isShipper
    ? !!(
        errors.shipperAddress ||
        errors.shipperFullAddress ||
        errors.shipperLatitude ||
        errors.shipperLongitude
      )
    : !!(
        errors.consigneeAddress ||
        errors.consigneeFullAddress ||
        errors.consigneeLatitude ||
        errors.consigneeLongitude
      );

  return (
    <>
      {!watchShipperAddress ? (
        <Controller
          name={fieldName}
          control={control}
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <>
              <SelectBox
                parentClassName="w-full"
                labelClassName="form_label block mb-1.5"
                name={fieldName}
                id={fieldName}
                className={`form_control`}
                placeholder={
                  isShipper
                    ? t('Orders.Find_or_add_shipper')
                    : t('Orders.Find_or_add_consignee')
                }
                isSearchable={true}
                isClearable={true}
                options={isShipper ? shipperOptions : consigneeOptions || []}
                isNewOption={true}
                isCloseOnScroll={true}
                newOptionText={
                  isShipper
                    ? t('Orders.Add_New_Shipper')
                    : t('Orders.Add_New_Consignee')
                }
                handleCreate={handleCreateNew}
                onInputChange={onInputChange}
                onChangeFunc={handleShipperChange(onChange)}
                value={
                  value
                    ? isShipper
                      ? shipperOptions.find(
                          (shipper: any) => shipper.value === value
                        )
                      : consigneeOptions.find(
                          (consignee: any) => consignee.value === value
                        )
                    : null
                }
                isError={
                  !!error?.message || hasCompanyNameError || hasAddressError
                }
              />
            </>
          )}
        />
      ) : (
        <CardWithOptions
          handleActionType={handleCardActionType}
          isLoading={isAddressLoading}
          options={[
            {
              label: t(
                isShipper ? 'Orders.Switch_Shipper' : 'Orders.Switch_Consignee'
              ),
              value: 'switch_id',
            },
            {
              label: t(
                isShipper
                  ? !showDeleteOption
                    ? 'Orders.Add_New_Shipper'
                    : 'Orders.Edit_Shipper_Information'
                  : !showDeleteOption
                  ? 'Orders.Add_New_Consignee'
                  : 'Orders.Edit_Consignee_Information'
              ),
              value: 'edit_id',
            },
            ...(showDeleteOption
              ? [
                  {
                    label: t(
                      isShipper
                        ? 'Orders.Delete_Shipper_Information'
                        : 'Orders.Delete_Consignee_Information'
                    ),
                    value: 'delete_id',
                  },
                ]
              : []),
          ]}
          headerContent={
            <>
              <div className="flex items-start gap-2">
                <div className="flex-1">
                  <h6 className="text-grayLight900 text-sm font-medium">
                    {watchCompanyName}
                  </h6>
                  <p className="text-grayLight600 text-xs leading-[1.5] font-normal flex gap-1">
                    {watchShipperFullAddress}

                    {errors?.addressMismatch?.message && (
                      <ActionTooltip
                        message={errors.addressMismatch.message}
                        isOpenChildTopPosOnTop={true}
                        openOnHover={true}
                        parentClassName="max-w-[320px] min-w-[320px]"
                      >
                        <InfoCircle
                          id="info-circle"
                          className="text-red-500 h-4 w-4 cursor-pointer flex-shrink-0"
                        />
                      </ActionTooltip>
                    )}
                  </p>
                </div>
              </div>
            </>
          }
        />
      )}
    </>
  );
};

export default ShipperConsigneeSelector;
