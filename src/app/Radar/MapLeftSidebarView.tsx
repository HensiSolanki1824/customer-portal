import {
  SearchLg,
  SwitchVertical01,
  ArrowRight,
  Package,
  Container,
  Lightning01,
  Bell02,
} from '@untitled-ui/icons-react/build/cjs';
import moment from 'moment';
import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  filterServiceArr,
  SortByFilter,
  filterStatusArr,
} from 'src/app/Radar/radar.const';
import BadgeCmp from 'src/components/BadgeCmp';
import ButtonCmp from 'src/components/ButtonCmp';
import DateSelect from 'src/components/DateSelect/DateSelect';
import InputText from 'src/components/InputText/InputText';
import NotFoundUI from 'src/components/NotFoundUI';
import SelectBox from 'src/components/SelectBox/SelectBox';
import SelectWithActionTooltip from 'src/components/SelectWithActionTooltip';
import StatusDotProfileCmp from 'src/components/StatusDotProfileCmp';
import TabButton from 'src/components/TabButton';
import TooltipCmp from 'src/components/TooltipCmp';
import { PATH } from 'src/constants/path';
import {
  convertUtcToUserTimezone,
  formatAddress,
  getDateWithSuffixFormat,
  getFormattedDateWithTime,
} from 'src/utils/CommonFunctions';

import inboundEmoji from '../../assets/img/inbound-emoji.webp';
import logo from '../../assets/img/logo/wal-icon-sm.png';

import { getBadgeType } from './radar.helpers';
import LeftSidebarLoading from './skeletons/LeftSidebarLoading';

const MapLeftSidebarView = ({
  search,
  handleFilter,
  sortToMapReload,
  setActiveTab,
  setParams,
  activeTab,
  params,
  isOrdersLoading,
  orders,
  handleToggleComments,
  expandedItems,
  navigate,
  userTimezone,
  getDotColor,
  getDotLabel,
  makeCustomTitleDesc,
  handleDateChange,
  tabData,
  setSearch,
}: any) => {
  const { t } = useTranslation();

  return (
    <>
      <div className="flex gap-x-2.5">
        <InputText
          inputName="searchRadarOrderMapView"
          placeholder={t('Common.Search')}
          className="bg-white focus:bg-white pl-8 pr-7 placeholder:text-gray500 shadow-sm font-normal search-input"
          icon={
            <SearchLg className="absolute top-1/2 -translate-y-1/2 left-2 text-grayText h-4 w-4" />
          }
          value={search}
          inputType="text"
          onChangeFunc={handleFilter}
          parentClassName="flex-1"
          isClearable={true}
        />
      </div>

      <TabButton
        parentClassName="tab-border-bottom-parent border-b !border-borderPrimary w-full"
        activeClassName="tab-border-bottom-active"
        className="tab-border-bottom flex-1"
        tabBadgeClassName="tab-border-bottom-badge"
        tabArray={tabData}
        handleOnClick={(e: any) => {
          sortToMapReload.current = true;
          setActiveTab(e?.target?.dataset?.value);

          if (e?.target?.dataset?.value != 'pickups') {
            setParams((old: any) => ({
              ...old,
              ...{ filter: e?.target?.dataset?.value },
            }));
          } else {
            setParams((old: any) => ({
              ...old,
              ...{ filter: 'pickup_all_status' },
            }));
          }
        }}
        isActive={activeTab}
      />

      <div className="flex justify-between gap-x-2">
        <div className="flex-1 flex gap-x-2">
          <SelectBox
            parentClassName={`flex-1 max-w-[146px] ${
              activeTab === 'pickups' ? '' : 'hidden'
            }`}
            name="status"
            id="status"
            className="form_control"
            // placeholder={t('Customers.Filter_by_status')}
            isClearable={false}
            isSearchable={false}
            options={filterStatusArr}
            onChangeFunc={(e: any) => {
              sortToMapReload.current = true;
              setParams((old: any) => ({
                ...old,
                ...{ filter: e?.value },
              }));
            }}
            value={filterStatusArr.find(
              (item: any) => item.value === params.filter
            )}
          />
          <SelectBox
            parentClassName="flex-1 max-w-[177px]"
            name="serviceType"
            id="serviceType"
            className="form_control"
            placeholder={t('Radar.Filter_by_service_type')}
            isClearable={false}
            isSearchable={false}
            options={filterServiceArr}
            onChangeFunc={(e: any) => {
              sortToMapReload.current = true;
              setParams((old: any) => ({
                ...old,
                ...{ filterByServiceType: e?.value },
              }));
            }}
            value={filterServiceArr.find(
              (item: any) => item.value === params.filterByServiceType
            )}
          />

          <DateSelect
            inputName="dateFilter"
            className={`form_control `}
            placeholder={'dd/MM/yyyy'}
            dateFormat="dd/MM/yyyy"
            selected={
              params?.startDate
                ? new Date(moment(params?.startDate).format('YYYY-MM-DD'))
                : new Date(moment().format('YYYY-MM-DD'))
            }
            value={getDateWithSuffixFormat(
              getFormattedDateWithTime(
                params?.startDate
                  ? params?.startDate
                  : moment().format('YYYY-MM-DD'),
                'MMMM Do, YYYY',
                true,
                false,
                false,
                'MMMM Do, YYYY',
                ', '
              )
            )}
            isDisplayIcon={false}
            dateSelectWithArrow={true}
            calendarIcon={false}
            onChangeFunc={(date: any) => {
              handleDateChange(date);
            }}
            parentClassName={`w-[277px]  one-month-datepicker flex-1 ${
              activeTab === 'in-transit' ? 'hidden' : ''
            }`}
          />
        </div>
        <SelectWithActionTooltip
          isOpenChildTopPosOnTopFalse={true}
          actionTooltipSelectWrap="min-w-[170px]"
          selectTooltipPosition="right"
          selectBoxHeading={true}
          selectBoxHeadingLabel={t('Common.Sort_by')}
          // selectBoxHeadingLabel={'Sort by'}
          selectedOptionValue={params.sortField}
          onSelectOption={(optionValue) => {
            sortToMapReload.current = false;

            if (params.sortField === optionValue) {
              setParams((old: any) => ({
                ...old,
                sortField: 'createdAt',
              }));
            } else {
              setParams((old: any) => ({
                ...old,
                sortField: optionValue,
              }));
            }
          }}
          label={
            <ButtonCmp
              className={`btn-outline-primary lg:!px-[9px] !px-2`}
              size="md"
              icon={<SwitchVertical01 className="w-4 h-4" />}
            >
              <></>
            </ButtonCmp>
          }
          options={SortByFilter}
        />
      </div>
      <div
        className={`space-y-3.5 flex-1  mb-4 ${
          !isOrdersLoading && !orders?.length
            ? 'flex flex-col'
            : 'overflow-y-auto scrollbar-hide'
        }`}
      >
        {!isOrdersLoading &&
          orders?.length > 0 &&
          orders?.map((value: any, index: any) => (
            <div
              key={index}
              className="p-4 rounded-lg border border-utilityGray200 bg-white shadow-none overflow-hidden flex gap-x-3"
              onMouseEnter={() => {
                const markerElement = document.querySelector(
                  `.marker-${value?.orderId}`
                );

                if (markerElement) {
                  markerElement.classList.add('hover-leftSide-to-map-arrow');
                }
              }}
              onMouseLeave={() => {
                document
                  .querySelectorAll('.hover-leftSide-to-map-arrow')
                  .forEach((m) =>
                    m.classList.remove('hover-leftSide-to-map-arrow')
                  );
              }}
            >
              <div className="rounded-md border bordr-utilityGray200 bg-gray50 w-12 h-12 flex items-center justify-center flex-none">
                <img
                  src={logo}
                  alt="logo"
                  className="pt-1 w-6 object-contain"
                />
              </div>
              <div className="flex-1 space-y-4 min-w-0">
                <div className="flex justify-between gap-x-2">
                  <div
                    className="space-y-1.5 "
                    onClick={() => {
                      if (value?.orderTableId) {
                        navigate(`${PATH.RADAR}/${value?.orderTableId}`);
                      }
                    }}
                  >
                    <div className="flex items-center flex-wrap gap-x-2.5">
                      <p
                        className="text-grayLight900 text-sm font-semibold truncate cursor-pointer"
                        onClick={(e: any) => {
                          if (value?.orderTableId) {
                            e.stopPropagation();
                            navigate(
                              `${PATH.ORDER_VIEW}/${value?.orderTableId}`
                            );
                          }
                        }}
                      >
                        {value?.orderId ? `#${value?.orderId}` : ''}
                      </p>
                      <div className="flex-1 flex gap-x-2.5 gap-y-1">
                        {value?.orderType && (
                          <BadgeCmp style="modern" type="success">
                            {value?.orderType?.toUpperCase()}
                          </BadgeCmp>
                        )}
                        {value?.orderStatus && (
                          <BadgeCmp
                            style="modern"
                            type={getBadgeType(value?.orderStatus)}
                          >
                            {value?.orderStatus?.replace(/-/g, ' ')}
                          </BadgeCmp>
                        )}
                      </div>
                    </div>
                    <StatusDotProfileCmp
                      dotColor={getDotColor(value)}
                      label={getDotLabel(value)}
                    />
                  </div>
                  <div className="flex gap-x-2">
                    <TooltipCmp message={'Marked as Priority'}>
                      <ButtonCmp
                        className="rounded-md border border-borderPrimary shadow-xs relative lg:!px-[9px] !px-2"
                        icon={<Lightning01 className="w-4 h-4" />}
                      >
                        <p className="absolute -top-1 -right-1 border border-white rounded-full bg-primary"></p>
                      </ButtonCmp>
                    </TooltipCmp>
                    <TooltipCmp message={'Marked as Priority'}>
                      <ButtonCmp
                        className="rounded-md border border-borderPrimary shadow-xs relative lg:!px-[9px] !px-2 btn-selected "
                        icon={<Bell02 className="w-4 h-4" />}
                      >
                        <p className="w-2 h-2 absolute -top-0.5 -right-0.5 border-[1.5px] border-white rounded-full bg-primary"></p>
                      </ButtonCmp>
                    </TooltipCmp>
                  </div>
                </div>
                <div
                  className="flex flex-wrap items-center gap-x-2.5"
                  onClick={(e) => handleToggleComments(value?.orderTableId, e)}
                >
                  <div className="flex-1 flex gap-x-2.5 truncate max-w-fit">
                    {value?.shipperCompanyName && value?.shipperCity && (
                      <div className="truncate text-grayLight600 text-xs">
                        <span className="font-semibold">
                          {/* {t('Radar.From')}:&nbsp; */}
                          From:&nbsp;
                        </span>
                        <span className="truncate font-normal">
                          {value?.shipperCompanyName}
                          {value?.shipperCity
                            ? `, ${formatAddress(value?.shipperCity)}`
                            : ''}
                          {value?.shipperPostal
                            ? `, ${formatAddress(value?.shipperPostal)}`
                            : ''}
                        </span>
                      </div>
                    )}
                    <ArrowRight className="w-4 h-4 flex-none" />
                    {value?.consigneeCompanyName && value?.consigneeCity && (
                      <div className="truncate text-grayLight600 text-xs">
                        <span className="font-semibold">
                          {/* {t('Radar.To')}:&nbsp; */}
                          To:&nbsp;
                        </span>
                        <span className="truncate font-normal">
                          {value?.consigneeCompanyName}
                          {value?.consigneeCity
                            ? `, ${formatAddress(value?.consigneeCity)}`
                            : ''}
                          {value?.consigneePostal
                            ? `, ${formatAddress(value?.consigneePostal)}`
                            : ''}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-x-1">
                    <Container className="w-[18px] h-[18px] flex-none text-gray400" />
                    <div className="text-grayLight600 text-xs font-normal">
                      <span className="text-grayLight900 font-medium">
                        Line Items
                      </span>{' '}
                      3 pallets & 2 skids
                    </div>
                  </div>
                </div>
              </div>
              {/* Comments section with conditional rendering */}
              {expandedItems[value?.orderTableId] && (
                <div className="bg-gray25 p-3 border-t border-utilityGray200 space-y-2.5 empty:hidden">
                  {value?.comments?.length > 0 &&
                    value?.comments?.map((comment: any, indexKey: number) => (
                      <div className="flex gap-x-2.5" key={indexKey}>
                        <div className="w-6 h-6 rounded-full bg-utilityPurple300 flex-none">
                          <img
                            src={inboundEmoji}
                            className={`w-full h-full p-1 object-contain`}
                          />
                        </div>
                        <div className="flex-1 flex items-center gap-x-1">
                          <div className="border border-utilityPurple300 bg-utilityPurple20 shadow-xs rounded-lg rounded-tl-none px-3 py-1.5 text-grayLight900 text-xs font-normal">
                            {comment?.message}
                          </div>
                          <p className="text-grayLight600 text-[11px] leading-1.5 font-normal flex-none">
                            {
                              convertUtcToUserTimezone(
                                comment?.createdAt,
                                'h:mm a',
                                true,
                                userTimezone
                              ) as string
                            }{' '}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          ))}

        <div
          className={
            isOrdersLoading && !orders?.length
              ? 'space-y-3.5 flex-1  mb-4 overflow-y-auto scrollbar-hide'
              : 'hidden'
          }
        >
          <LeftSidebarLoading />
        </div>
        <div
          className={!isOrdersLoading && !orders?.length ? 'block' : 'hidden'}
        >
          <NotFoundUI
            title={makeCustomTitleDesc(params)?.title}
            desc={makeCustomTitleDesc(params)?.desc}
            containerClassName="!h-auto flex-1"
            iconClassName="!hidden"
            iconSecondaryClassName="!flex"
            iconSecondary={
              params?.search ? (
                <SearchLg className="w-5 h-5 text-primary" />
              ) : (
                <Package className="w-5 h-5 text-primary" />
              )
            }
            handleActionType2={() => {
              setParams((old: any) => ({
                ...old,
                ...{ search: '' },
              }));
              setSearch('');
            }}
            buttonText2={params?.search ? 'Clear Search' : false}
            showButtonIcon2={false}
          />
        </div>
      </div>
    </>
  );
};

export default MapLeftSidebarView;
