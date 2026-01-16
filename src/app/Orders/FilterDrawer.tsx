import { isEqual } from 'lodash';
import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ButtonCmp from 'src/components/ButtonCmp';
import SelectBox from 'src/components/SelectBox/SelectBox';
import { CURRENCY } from 'src/constants/common';

interface IProps {
  handleClose: any;
  paramsForE2EOrder: any;
  currency: any;
  setParamsForE2EOrder: any;
  setFilterCount: any;
  filterType: any;
  shipperOptions: any;
  consigneeOptions: any;
  searchCustomer: any;
  setSearchCustomer: any;
  customerListOptions: any;
  setCustomerListOptions: any;
  isShowOrderFiltersDropDown: any;
}

const FilterDrawer = ({
  handleClose,
  paramsForE2EOrder,
  currency,
  setParamsForE2EOrder,
  setFilterCount,
  filterType,
  shipperOptions,
  consigneeOptions,
  isShowOrderFiltersDropDown,
}: IProps) => {
  const { t } = useTranslation();
  const [teamId, setTeamId] = useState(paramsForE2EOrder?.team ?? 'all');
  const [memberId, setMemberId] = useState(paramsForE2EOrder?.member ?? 'all');
  const [customerMasterId, setCustomerMasterId] = useState(
    paramsForE2EOrder?.customer ?? 'all'
  );
  const [shipperId, setShipperId] = useState(
    paramsForE2EOrder?.shipper ?? 'all'
  );
  const [consigneeId, setConsigneeId] = useState(
    paramsForE2EOrder?.consignee ?? 'all'
  );

  const [isFilterChanged, setIsFilterChanged] = useState(false);
  const initialParams = useRef<any>(null);

  useEffect(() => {
    if (isShowOrderFiltersDropDown) {
      setTeamId(initialParams.current?.teamId ?? 'all');
      setMemberId(initialParams.current?.memberId ?? 'all');
      setCustomerMasterId(initialParams.current?.customerMasterId ?? 'all');
      setShipperId(initialParams.current?.shipperId ?? 'all');
      setConsigneeId(initialParams.current?.consigneeId ?? 'all');
    }
  }, [isShowOrderFiltersDropDown]);

  useEffect(() => {
    if (paramsForE2EOrder?.team) {
      setTeamId(paramsForE2EOrder?.team);
    }

    if (paramsForE2EOrder?.member) {
      setMemberId(paramsForE2EOrder?.member);
    }

    if (paramsForE2EOrder?.customer) {
      setCustomerMasterId(paramsForE2EOrder?.customer);
    }

    if (paramsForE2EOrder?.shipper) {
      setShipperId(paramsForE2EOrder?.shipper);
    }

    if (paramsForE2EOrder?.consignee) {
      setConsigneeId(paramsForE2EOrder?.consignee);
    }

    initialParams.current = {
      teamId: paramsForE2EOrder?.team,
      memberId: paramsForE2EOrder?.member,
      customerMasterId: paramsForE2EOrder?.customer,
      shipperId: paramsForE2EOrder?.shipper,
      consigneeId: paramsForE2EOrder?.consignee,
    };
  }, [paramsForE2EOrder]);

  useEffect(() => {
    const filtersChanged = !isEqual(
      {
        teamId,
        memberId,
        customerMasterId,
        shipperId,
        consigneeId,
      },
      {
        teamId: initialParams.current?.teamId,
        memberId: initialParams.current?.memberId,
        customerMasterId: initialParams.current?.customerMasterId,
        shipperId: initialParams.current?.shipperId,
        consigneeId: initialParams.current?.consigneeId,
      }
    );

    setIsFilterChanged(filtersChanged);
  }, [
    teamId,
    memberId,
    customerMasterId,
    shipperId,
    consigneeId,
    initialParams.current,
  ]);

  const handleSave = () => {
    let fCount = 0;

    if (currency !== CURRENCY.CAD) fCount += 1;
    if (teamId !== 'all') fCount += 1;
    if (memberId !== 'all') fCount += 1;
    if (customerMasterId !== 'all') fCount += 1;
    if (shipperId !== 'all') fCount += 1;
    if (consigneeId !== 'all') fCount += 1;

    setFilterCount(fCount);

    setParamsForE2EOrder((old: any) => ({
      ...old,
      page: 1,
      segment: '',
      limit: 50,
      team: teamId,
      member: memberId,
      customer: customerMasterId,
      shipper: shipperId,
      consignee: consigneeId,
    }));

    handleClose();
  };

  // Reset filters function
  const resetFilters = () => {
    setTeamId(initialParams.current?.teamId ?? 'all');
    setMemberId(initialParams.current?.memberId ?? 'all');
    setCustomerMasterId(initialParams.current?.customerMasterId ?? 'all');
    setShipperId(initialParams.current?.shipperId ?? 'all');
    setConsigneeId(initialParams.current?.consigneeId ?? 'all');
  };

  // Handle close with reset for unsaved changes
  const handleCloseWithReset = () => {
    if (isFilterChanged) {
      resetFilters();
    }
    handleClose();
  };

  return (
    <>
      <li className="flex flex-col gap-y-2.5 flex-1 overflow-y-auto custom-scrollbar-v2 ">
        {filterType === 'teamAnduser' && (
          <>
            <SelectBox
              label={'Common.Users'}
              labelClassName="form_label mb-1.5 block"
              name="userListGroup"
              id="userListGroup"
              size="sm"
              placeholder={'QuotingHub.QuotingAnalytics.All_users'}
              className="form_control"
              isClearable={true}
              isSearchable={true}
              options={[]}
              parentClassName=""
              noOptionMessage={t('QuotingHub.QuotingAnalytics.No_Users_Found')}
              onChangeFunc={(event: any) => setMemberId(event?.value ?? 'all')}
              value={
                memberId
                  ? [].filter((user: any) => memberId === user.value)
                  : null
              }
            />
          </>
        )}

        {filterType === 'shipperAndConsignee' && (
          <>
            <SelectBox
              label={t('Common.Shipper')}
              labelClassName="form_label mb-1.5 block"
              name="shipper"
              id="shipper"
              size="sm"
              placeholder={t('Orders.All_Shippers')}
              className="form_control"
              isClearable={true}
              isSearchable={true}
              options={shipperOptions}
              parentClassName=""
              noOptionMessage={t('Orders.No_Shipper_Found')}
              onChangeFunc={(event: any) => setShipperId(event?.value ?? 'all')}
              value={
                shipperId
                  ? shipperOptions.filter(
                      (shipper: any) => shipperId === shipper.value
                    )
                  : null
              }
            />

            <SelectBox
              label={t('Common.Consignee')}
              labelClassName="form_label mb-1.5 block"
              name="consignee"
              id="consignee"
              size="sm"
              placeholder={t('Orders.All_consignees')}
              className="form_control"
              isClearable={true}
              isSearchable={true}
              options={consigneeOptions}
              parentClassName=""
              noOptionMessage={t('Orders.No_Consignee_Found')}
              onChangeFunc={(event: any) =>
                setConsigneeId(event?.value ?? 'all')
              }
              value={
                consigneeId
                  ? consigneeOptions.filter(
                      (consignee: any) => consigneeId === consignee.value
                    )
                  : null
              }
            />
          </>
        )}
      </li>
      <li className="pt-4 flex gap-3 border-t border-utilityGray200">
        <ButtonCmp
          className="btn_secondary_black flex-1"
          onClick={handleCloseWithReset}
        >
          {t('Common.Cancel')}
        </ButtonCmp>
        <ButtonCmp
          className="btn-outline-primary flex-1"
          onClick={handleSave}
          disabled={!isFilterChanged}
        >
          {t('Common.Save')}
        </ButtonCmp>
      </li>
    </>
  );
};

export default FilterDrawer;
