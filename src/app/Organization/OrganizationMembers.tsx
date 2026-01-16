import {
  InfoCircle,
  SearchLg,
  Trash01,
  UsersX,
} from '@untitled-ui/icons-react/build/cjs';
import { debounce, isEqual } from 'lodash';
import React, {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
  forwardRef,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import CustomPagination from 'src/components/CustomPagination';
import DeleteModal from 'src/components/DeleteModal';
import InputText from 'src/components/InputText/InputText';
import NotFoundUI from 'src/components/NotFoundUI';
import SelectBox from 'src/components/SelectBox/SelectBox';
import TableCmp from 'src/components/TableCmp';
import TableTabButton from 'src/components/TableTabButton';
import CreateViewModal from 'src/components/TableTabButton/CreateViewModal';
import { TABLE_IDS } from 'src/constants/common';
import { PATH } from 'src/constants/path';
import { RootState } from 'src/redux/store';
import {
  deleteMember,
  fetchOrganizationMemberList,
} from 'src/services/OrganizationService';
import { isValidJSON } from 'src/utils/CommonFunctions';
import WalToast from 'src/utils/WalToast';

import CustomerLoaderRow from './components/CustomerLoaderRow';
import MemberRow from './components/OrgMembersRow';
import InviteTeamMember from './InviteTeamMember';

const initAction = {
  mode: null,
  team: false,
  create_view: false,
  delete_view: false,
  rename_view: false,
  duplicate_view: false,
  data: null,
};

const initParams: Params = {
  search: '',
  sortType: 'desc',
  sortField: 'createdAt',
  page: 1,
  role: '',
  limit: 25,
};

const recordsPerPageArray = [
  { label: '25', value: 25 },
  { label: '50', value: 50 },
  { label: '100', value: 100 },
];

const OrganizationMembers = forwardRef((props, ref) => {
  const { t } = useTranslation();
  //constants
  const location = useLocation();
  const navigate = useNavigate();
  const currentUser = useSelector((state: RootState) => state.auth.currentUser);

  // States
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [total, setTotal] = useState(0);
  const [orgMembers, setOrgMembersData] = useState<any[]>([]);
  const [searchApplied, setSearchApplied] = useState<boolean>(false);
  const [isDeleteLoading, setIsDeleteLoading] = useState<boolean>(false);
  const [action, setAction] = useState(initAction);
  const [team, setTeam] = useState<any>({});
  const [params, setParams] = useState(() => {
    const path = location?.state?.from?.split('/');
    const customerDetailLocal = localStorage.getItem('customer-detail');
    localStorage.removeItem('customer-detail');

    if (
      path?.includes('organization') &&
      path?.length >= 3 &&
      customerDetailLocal
    ) {
      const storedParams = localStorage.getItem(TABLE_IDS.CUSTOMER_LIST);

      return storedParams && isValidJSON(storedParams)
        ? JSON.parse(storedParams)
        : initParams;
    } else {
      localStorage.removeItem(TABLE_IDS.CUSTOMER_LIST);

      return initParams;
    }
  });

  const [
    selectedCustomersForSalesRepReassign,
    setSelectedCustomersForSalesRepReassign,
  ] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  const [tabsData, setTabsData] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<string | number>('All');
  const [isTabsLoading, setIsTabsLoading] = useState(false);
  const [viewNames, setViewNames] = useState<string[]>([]);
  const [isShowAction, setIsShowAction] = useState(false);
  const [isError, setIsError] = useState(false);

  // Initialize default tabs
  useEffect(() => {
    if (tabsData.length === 0) {
      setIsTabsLoading(true);
      const defaultTabs = [
        {
          value: 'All',
          name: 'All',
          count: 0,
        },
        {
          value: 'admin',
          name: 'Admin',
          count: 0,
        },
        {
          value: 'user',
          name: 'User',
          count: 0,
        },
      ];

      setTabsData(defaultTabs);
      setViewNames([]);
      setIsTabsLoading(false);
    }
  }, []);

  // Fetch data
  const getMembersData = () => {
    setOrgMembersData([]);
    setIsLoading(true);
    fetchOrganizationMemberList(params)
      .then((orgMembersResponse: any) => {
        if (orgMembersResponse?.data) {
          setOrgMembersData(orgMembersResponse?.data || []);
        }
        setTotal(orgMembersResponse.total ?? 0);
        setIsLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setOrgMembersData([]);
        setTotal(0);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    const controller = new AbortController();
    // const signal = controller.signal;
    getMembersData();
    localStorage.setItem(TABLE_IDS.CUSTOMER_LIST, JSON.stringify(params));

    return () => {
      controller.abort();
    };
  }, [params]);

  useEffect(() => {
    if (!isEqual(initParams, params)) {
      setSearchApplied(true);
    } else {
      setSearchApplied(false);
    }
  }, [params]);

  useEffect(() => {
    setSearch(params.search || '');
  }, [params.search]);

  const headCells = useMemo(() => {
    const baseHeadCells = [
      {
        id: 'title',
        name: t('Organization.Members_List.Name'),
        rowClassName: 'w-[240px] min-w-[240px] max-w-[240px]',
        sortable: true,
      },
      {
        id: 'role',
        name: t('Organization.Members_List.Role'),
        sortable: true,
        rowClassName: 'w-[200px] min-w-[200px] max-w-[200px]',
      },
      {
        id: 'email',
        name: t('Organization.Members_List.Email'),
        sortable: true,
        rowClassName: 'w-[210px] min-w-[210px] max-w-[210px]',
      },
      {
        id: 'lastLoginAt',
        name: t('Organization.Members_List.Last_Active'),
        sortable: true,
        rowClassName: 'w-[200px] min-w-[200px] max-w-[200px]',
      },
      {
        id: 'isActive',
        name: t('Organization.Members_List.Status'),
        sortable: true,
        rowClassName: 'w-[170px] min-w-[170px] max-w-[170px]',
      },
      {
        id: 'action',
        sortable: false,
        rowClassName: 'w-[84px] min-w-[84px] max-w-[84px]',
      },
    ];

    return baseHeadCells;
  }, [selectedCustomersForSalesRepReassign, orgMembers]);

  const handleActionType =
    (keyAction: any, mode: any = null, teamRec: any = {}) =>
    () => {
      setTeam(teamRec);
      setAction((old) => ({ ...old, [keyAction]: true, mode }));
    };

  // Expose methods to parent component
  useImperativeHandle(ref, () => ({
    handleInviteTeamMember: () => {
      handleActionType('team', 'member-invite')();
    },
  }));

  const handleDrawerClose = useCallback(() => {
    setAction(initAction);
    setTeam({});
  }, []);

  const handleModalAction = useCallback(
    (status: boolean) => async () => {
      setIsDeleteLoading(true);
      setAction(initAction);
      setTeam({});

      if (status) {
        await deleteMember(team?.id)
          .then(() => {
            setOrgMembersData((prev) =>
              prev?.filter((i) => i?.id !== team?.id)
            );
            WalToast.success(
              t('Organization.Members_List.Organization_Member_Removed')
            );
          })
          .catch((e) => {
            WalToast.error(
              e?.response?.data?.message ??
                t('Organization.Members_List.Delete_Error')
            );
          });
      }
      setIsDeleteLoading(false);
    },
    [team]
  );

  const updateMembersData = (data: any = [], isArray = false) => {
    if (isArray && data) {
      setOrgMembersData([...data, ...orgMembers]);
    } else {
      const existing = orgMembers?.find((item) => item?.id === data?.id);
      const newData = { ...existing, ...data };

      const activeRoleFilter = params.role?.toLowerCase();

      if (activeRoleFilter && activeRoleFilter !== 'all') {
        const updatedRole = newData?.role?.toLowerCase();

        if (updatedRole !== activeRoleFilter) {
          setOrgMembersData((prev) =>
            prev.filter((i) => i?.id !== newData?.id)
          );
          setTotal((prev) => Math.max(0, prev - 1));

          return;
        }
      }

      setOrgMembersData((prev) =>
        prev.map((i) => (i?.id == newData?.id ? newData : i))
      );
    }
  };

  const searchDebounce = useCallback(
    debounce(
      (debSearch: string) =>
        setParams((old: any) => ({ ...old, search: debSearch, page: 1 })),
      700
    ),
    []
  );

  const handleFilter = (event: any) => {
    const { value } = event.target;
    setSearch(value);
    searchDebounce(value);
  };

  const handleAction =
    (key: string, data: any = null) =>
    () => {
      setAction((old: any) => ({ ...old, [key]: true, data }));
    };

  const handleClose = useCallback(() => {
    setAction(initAction);
    setIsError(false);
  }, []);

  const handleOutSideClick = () => {
    setIsShowAction(false);
  };

  const handleTabClick = (tab: any) => () => {
    if (tab?.value === activeTab) {
      if (tab?.isIconShow) {
        setIsShowAction((old: any) => !old);
      }

      return;
    } else {
      setIsShowAction(false);

      if (tab?.appliedSorting) {
        setSearch(tab?.appliedFilters?.search || '');
        const updatedParams = {
          ...params,
          page: 1,
          search: tab?.appliedFilters?.search,
          role: tab?.appliedFilters?.role || '',
          sortType: tab?.appliedSorting?.sortType,
          sortField: tab?.appliedSorting?.sortField,
        };
        setParams(updatedParams);
      } else {
        setSearch('');
        const updatedParams = {
          ...initParams,
          role: tab.value === 'All' ? '' : tab.value,
        };
        setParams(updatedParams);
      }
      setActiveTab(tab?.value);
    }
  };

  const handleSave = (data: any) => {
    console.log('Save view:', data);
    handleClose();
  };

  const handleDeleteModal = useCallback(
    (status: boolean) => () => {
      if (status) {
        const newTabs = tabsData.filter((tab: any) => tab.value !== activeTab);
        setTabsData(newTabs);
        setViewNames((prev: any) =>
          prev.filter(
            (name: any) =>
              name !==
              tabsData.find((tab: any) => tab.value === activeTab)?.name
          )
        );
        setActiveTab('All');
        setParams({
          ...initParams,
          role: '',
        });
        handleClose();
      } else {
        handleClose();
      }
    },
    [activeTab, tabsData]
  );

  const VIEW_ACTIONS = useMemo(
    () => [
      {
        icon: InfoCircle,
        label: 'Rename View',
        onClick: () => {
          const currentTabData = tabsData.find(
            (item) => item.value === activeTab
          );
          handleAction('rename_view', {
            rename: true,
            id: activeTab,
            tabName: currentTabData?.name,
          })();
        },
      },
      {
        icon: Trash01,
        label: 'Delete View',
        onClick: () => {
          const currentTabData = tabsData.find(
            (item) => item.value === activeTab
          );
          handleAction('delete_view', {
            view_name: currentTabData?.name || '',
          })();
        },
      },
    ],
    [activeTab, tabsData, handleAction]
  );

  const MODEL_TEXT = useMemo(() => {
    let title = 'Create New View';
    let primaryBtnText = t('Common.Save');

    if (action.rename_view) {
      title = 'Rename View';
    } else if (action.duplicate_view) {
      title = 'Duplicate View';
    } else {
      title = 'Create New View';
      primaryBtnText = 'Create View';
    }

    return { primaryBtnText, title };
  }, [action, t]);

  return (
    <>
      <div className={`table-box-wrap w-full flex justify-between flex-col`}>
        <div className={`transition-all duration-300 ${'h-[45px]'}`}>
          <div className="table-bottom-header table-header-filter-space !gap-x-2 items-center !border-b border-utilityGray200 !flex-nowrap">
            <div className="table-header-bottom-left flex flex-1 scrollbar-hide">
              <div className="flex items-center gap-x-1">
                <TableTabButton
                  tabArray={tabsData}
                  tabParentClassName="whitespace-nowrap scrollbar-hide"
                  isActive={activeTab}
                  isTabDataInClick={true}
                  isShowAction={isShowAction}
                  viewActions={VIEW_ACTIONS}
                  tabTextClass="!max-w-[104px] truncate"
                  handleOnClick={handleTabClick}
                  handleOutSideClick={handleOutSideClick}
                  isSkeletonLoading={isTabsLoading}
                  skeletonCount={3}
                />
              </div>
            </div>

            <InputText
              inputName="searchCustomer"
              size="sm"
              placeholder={t('Organization.Members_List.Search')}
              className="bg-white focus:bg-white pl-8 pr-7 placeholder:text-gray500 shadow-sm font-normal search-input"
              icon={
                <SearchLg className="absolute top-1/2 -translate-y-1/2 left-2 text-grayText h-4 w-4" />
              }
              value={search}
              inputType="text"
              isClearable={true}
              onChangeFunc={handleFilter}
              parentClassName="table-searchInput max-mdm:flex-1 max-smd:flex-[0_0_100%]  flex-none"
            />

            <div className="table-recordsPerPage flex-none">
              <SelectBox
                SelectDropdownWrapClass="table-recordsPerPageDropdown"
                selectLabelWrapClass="table-recordsPerPageSelectValue"
                name="recordsPerPageGroup"
                id="recordsPerPageGroup"
                className="form_control shadow"
                size="sm"
                options={recordsPerPageArray}
                onChangeFunc={(event: any) => {
                  setParams((old: any) => {
                    if (old.limit === event.value) {
                      return old;
                    }

                    return {
                      ...old,
                      limit: event.value,
                      page: 1,
                    };
                  });
                }}
                isSearchable={false}
                value={recordsPerPageArray.find(
                  (val: any) => val.value === params.limit
                )}
              />
            </div>
          </div>
        </div>

        <div data-test-id="organizationMembersTest" className="flex-1 w-full">
          <div className="overflow-x-auto custom-scrollbar scrollbar-hide">
            <TableCmp
              headCells={headCells}
              params={params}
              setParams={setParams}
              tableDataArr={orgMembers}
              TableLoaderRowCmp={CustomerLoaderRow}
              TableRowCmp={MemberRow}
              isTableDataLoading={isLoading}
              numberOfSkeletonRows={20}
              tableHeaderClass=""
              tableRowHeight="sm"
              isTableRowClickable={true}
              tableRowCmpProps={{
                openCustomerPage: (rowData: any) => {
                  navigate(`${PATH.CUSTOMER_DETAILS}/${rowData?.id}`);
                },
                selectedCustomersForSalesRepReassign:
                  selectedCustomersForSalesRepReassign,
                setSelectedCustomersForSalesRepReassign:
                  setSelectedCustomersForSalesRepReassign,
                handleActionType: handleActionType,
                currentUser: currentUser,
              }}
            />
          </div>
          {!isLoading && !orgMembers.length && (
            <NotFoundUI
              title={
                searchApplied
                  ? t('Organization.Members_List.No_Members_Found')
                  : t('Organization.Members_List.No_Members_Yet')
              }
              desc={
                searchApplied
                  ? t('Organization.Members_List.No_Members_Found_Desc')
                  : t('Organization.Members_List.No_Members_Added_Yet')
              }
              containerClassName="min-h-[calc(100%_-_172.5px)] !h-auto"
              iconClassName="!hidden"
              iconSecondaryClassName="!flex"
              isEmptyBackground={true}
              iconSecondary={
                searchApplied ? (
                  <SearchLg className="w-5 h-5 text-primary" />
                ) : (
                  <UsersX className="w-5 h-5 text-primary" />
                )
              }
            />
          )}
        </div>

        <div className="w-full bg-white rounded-b-xl">
          <CustomPagination
            recordsPerPage={params.limit}
            totalRecords={total}
            currentPage={params.page}
            handlePagination={(page: number) => {
              setParams((old: any) => ({ ...old, page }));
            }}
          />
        </div>
      </div>

      {action.mode === 'member-delete' && (
        <DeleteModal
          moduleName={'Team Member'}
          handleClose={handleModalAction}
          primaryBtnText={'Confirm'}
          isDeleteLoading={isDeleteLoading}
        />
      )}

      {(action.mode === 'member-invite' || action.mode === 'member-update') && (
        <InviteTeamMember
          mode={action.mode}
          team={team}
          handleClose={(successData: any) => {
            if (successData) {
              handleActionType('team', 'team-created-confirmation')();
            } else {
              handleDrawerClose();
            }
          }}
          updateMembersData={updateMembersData}
        />
      )}

      {(action.create_view || action.rename_view || action.duplicate_view) && (
        <CreateViewModal
          title={MODEL_TEXT.title}
          primaryBtnText={MODEL_TEXT.primaryBtnText}
          handleClose={handleClose}
          handleSave={handleSave}
          isLoading={false}
          viewNames={viewNames}
          modalData={action?.data}
          isError={isError}
          setIsError={setIsError}
        />
      )}

      {action.delete_view && (
        <DeleteModal
          moduleTitle="Delete View"
          moduleDeleteModalContent={`Are you sure you want to delete the view "${
            (action as any)?.data?.view_name
          }"? This action cannot be undone.`}
          handleClose={handleDeleteModal}
          dangerBtnText={t('Common.Delete')}
          isDeleteLoading={false}
        />
      )}
    </>
  );
});

OrganizationMembers.displayName = 'OrganizationMembers';

export default OrganizationMembers;
