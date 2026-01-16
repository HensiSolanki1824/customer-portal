import {
  AlertTriangle,
  BookClosed,
  Plus,
  SearchLg,
} from '@untitled-ui/icons-react/build/cjs';
import { debounce } from 'lodash';
import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ButtonCmp from 'src/components/ButtonCmp';
import CustomPagination from 'src/components/CustomPagination';
import DeleteModal from 'src/components/DeleteModal';
import InputText from 'src/components/InputText/InputText';
import NotFoundUI from 'src/components/NotFoundUI';
import PageSectionLayout from 'src/components/PageSectionLayout';
import Header from 'src/components/PageSectionLayout/Header/Header';
import SelectBox from 'src/components/SelectBox/SelectBox';
import TableTabButton from 'src/components/TableTabButton';
import useAddressDetails from 'src/hooks/useAddressDetails';
import {
  createAddress,
  deleteAddress,
  getAddressList,
  updateAddress,
} from 'src/services/AddressBookServices';
import { getCountryFlag } from 'src/utils/CommonFunctions';
import WalToast from 'src/utils/WalToast';

import {
  AddressType,
  addressTypes,
  IAddressForm,
  IAddressListRow,
} from './addressBook.const';
import AddressListRow from './AddressListRow';
import AddressLoaderRow from './AddressLoaderRow';
import AddAddressModal from './Modals/AddAddressModal';

const initParams = {
  search: '',
  sortType: 'desc',
  sortField: 'createdAt',
  page: 1,
  limit: 10,
  addressType: null as number | null,
};

const recordsPerPageArray = [
  { label: '10', value: 10 },
  { label: '25', value: 25 },
  { label: '50', value: 50 },
  { label: '100', value: 100 },
];

const AddressBook = () => {
  // Constants
  const { t } = useTranslation();
  const { additionalServices } = useAddressDetails();

  // States
  const [isShowAddAddressModal, setIsShowAddAddressModal] = useState(false);
  const [isDeleteLoading, setIsDeleteLoading] = useState<boolean>(false);
  const [action, setAction] = useState<{ mode: string | null; team: boolean }>({
    mode: null,
    team: false,
  });
  const [team, setTeam] = useState<any>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [total, setTotal] = useState(0);
  const [addresses, setAddresses] = useState<IAddressListRow[]>([]);
  const [params, setParams] = useState(initParams);

  const [editAddressData, setEditAddressData] = useState<IAddressForm | null>(
    null
  );
  const [search, setSearch] = useState('');

  // Tab states
  const [tabsData, setTabsData] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<string | number>('All');
  const [isTabsLoading, setIsTabsLoading] = useState(false);

  // Functions
  const fetchAddresses = async () => {
    setAddresses([]);
    setIsLoading(true);

    try {
      // Create params with addressType for API call
      const apiParams = { ...params };

      if (params.addressType !== null) {
        apiParams.addressType = params.addressType;
      }

      const response = await getAddressList(apiParams);

      if (response?.status) {
        const data = response?.data?.addressBooks?.map((i: any) => ({
          ...i,
          pickupAdditionalService: i?.pickupAdditionalService
            ? i?.pickupAdditionalService
            : [],
          deliveryAdditionalService: i?.deliveryAdditionalService
            ? i?.deliveryAdditionalService
            : [],
        }));
        setAddresses(data || []);
        setTotal(response?.data?.pagination?.total ?? 0);
      }
    } catch (error) {
      console.error('Error fetching addresses:', error);
      WalToast.error(t('AddressBook.Error_Fetching_Addresses'));
      setAddresses([]);
      setTotal(0);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = useCallback(
    (addressId: string) => {
      const addressToEdit = addresses.find((addr) => addr.id === addressId);

      if (addressToEdit) {
        const formData: any = {
          ...addressToEdit,
          addressType: addressToEdit.addressType?.toLowerCase() as AddressType,
          pickupAdditionalService:
            addressToEdit.pickupAdditionalService?.map((i) => Number(i)) || [],
          deliveryAdditionalService:
            addressToEdit.deliveryAdditionalService?.map((i) => Number(i)) ||
            [],
          address: addressToEdit?.fullAddress,
          contact: addressToEdit?.contactNumber,
        };

        setEditAddressData(formData);
        setIsShowAddAddressModal(true);
      }
    },
    [addresses]
  );

  const handleActionType = useCallback(
    (keyAction: string, mode: string | null = null, address: any = {}) =>
      () => {
        setTeam(address);
        setAction((old) => ({ ...old, [keyAction]: true, mode }));
      },
    []
  );

  const handleModalAction = useCallback(
    (status: boolean) => async () => {
      if (status) {
        setIsDeleteLoading(true);

        try {
          const response = await deleteAddress(team?.id);

          if (response?.status) {
            setAddresses((prev: IAddressListRow[]) =>
              prev.filter((i) => i.id !== team?.id)
            );
            WalToast.success(t('AddressBook.Address_Deleted_Successfully'));
          }
        } catch (error: any) {
          console.error('Error deleting address:', error);
          WalToast.error(
            error?.response?.data?.message ??
              t('AddressBook.Error_Deleting_Address')
          );
        }
        setIsDeleteLoading(false);
      }
      setAction({ mode: null, team: false });
      setTeam({});
    },
    [team, t]
  );

  const handleAddressModalSubmit = async (
    data: IAddressForm,
    setError: (field: string, error: { type: string; message: string }) => void
  ) => {
    const payload = {
      ...data,
      name: data?.companyName,
      contactNumber: `+${data?.contact}`,
      pickupAdditionalService: data?.pickupAdditionalService,
      deliveryAdditionalService: data?.deliveryAdditionalService,
      addressType: data?.addressType?.toUpperCase(),
    };

    try {
      if (editAddressData?.id) {
        const res = await updateAddress({ ...payload, id: editAddressData.id });

        if (res?.status && res?.data?.id) {
          const newData = { ...res?.data };
          setAddresses((prev) =>
            prev.map((i) => (i?.id == newData?.id ? newData : i))
          );
          WalToast.success(t('AddressBook.Address_Updated_Successfully'));
          setIsShowAddAddressModal(false);
          setEditAddressData(null);
        }
      } else {
        const dataResponse = await createAddress(payload);

        if (dataResponse?.status && dataResponse?.data?.id) {
          setAddresses((prev) => [
            {
              ...dataResponse.data,
            },
            ...prev,
          ]);

          WalToast.success(t('AddressBook.Address_Created_Successfully'));
          setIsShowAddAddressModal(false);
          setEditAddressData(null);
        }
      }
    } catch (error: any) {
      console.error('Error saving address:', error);

      if (error?.response?.data?.errorMessages) {
        // Handle validation errors
        error.response.data.errorMessages.forEach((err: any) => {
          // Map backend field names to form field names
          const fieldMap: { [key: string]: string } = {
            name: 'companyName',
            contactNumber: 'contact',
            // Add other field mappings as needed
          };

          setError(fieldMap[err.field] || err.field, {
            type: 'server',
            message: err.message,
          });
        });
      } else {
        WalToast.error(t('AddressBook.Error_Saving_Address'));
      }
    }
  };

  const handleModalClose = useCallback(() => {
    setIsShowAddAddressModal(false);
    setEditAddressData(null);
  }, []);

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

  const handleTabClick = (tab: any) => () => {
    if (tab?.value === activeTab) {
      return;
    }

    setActiveTab(tab?.value);
    setSearch('');

    let addressType: number | null = null;

    if (tab.value === 'shipper') {
      addressType = 1;
    } else if (tab.value === 'consignee') {
      addressType = 2;
    }

    const updatedParams = {
      ...initParams,
      addressType: addressType,
    };

    setParams(updatedParams);
  };

  // Effects
  useEffect(() => {
    setSearch(params.search || '');
  }, [params.search]);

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
          value: 'shipper',
          name: 'Shipper',
          count: 0,
        },
        {
          value: 'consignee',
          name: 'Consignee',
          count: 0,
        },
      ];

      setTabsData(defaultTabs);
      setIsTabsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchAddresses();

    return () => {
      controller.abort();
    };
  }, [params]);

  const getAdditionalServices = (address: any) => [
    ...(address.pickupAdditionalService || []).map((serviceId: any) => ({
      id: serviceId,
      label:
        additionalServices?.pickup?.find(
          (service) => service.id === Number(serviceId)
        )?.name || '',
    })),
    ...(address.deliveryAdditionalService || []).map((serviceId: any) => ({
      id: serviceId,
      label:
        additionalServices?.delivery?.find(
          (service) => service.id === Number(serviceId)
        )?.name || '',
    })),
  ];

  const getAddressTypes = (address: any) =>
    address?.addressType?.toLowerCase() === 'both'
      ? addressTypes.filter(
          (type: any) =>
            type?.type === addressTypes[0]?.type.toLowerCase() ||
            type?.type === addressTypes[1]?.type.toLowerCase()
        )
      : addressTypes.filter(
          (type: any) => type?.type === address?.addressType?.toLowerCase()
        );

  return (
    <PageSectionLayout
      header={
        <Header
          title={t('AddressBook.Address_Book')}
          Icon={BookClosed}
          isShowNotificationBox
          leftClassName="!w-auto"
          rightClassName="!w-auto"
          rightSideContent={
            <>
              <ButtonCmp
                type="button"
                className="btn-outline-primary"
                onClick={() => setIsShowAddAddressModal(true)}
              >
                <div className="flex items-center gap-1">
                  <Plus className="text-primary w-4 h-4" />
                  {t('AddressBook.Add_New_Address')}
                </div>
              </ButtonCmp>
            </>
          }
        />
      }
    >
      <div className={`table-box-wrap w-full flex flex-col`}>
        <div className="table-bottom-header table-header-filter-space justify-between !gap-x-2 items-center !border-b border-utilityGray200 !flex-nowrap">
          <div className="flex items-center gap-x-1 flex-1 overflow-hidden">
            <TableTabButton
              tabArray={tabsData}
              tabParentClassName="whitespace-nowrap scrollbar-hide"
              isActive={activeTab}
              isTabDataInClick={true}
              isShowAction={false}
              tabTextClass="!max-w-[104px] truncate"
              handleOnClick={handleTabClick}
              isSkeletonLoading={isTabsLoading}
              skeletonCount={3}
            />
          </div>
          <div className="flex items-center gap-x-2">
            <InputText
              inputName="searchAddress"
              size="sm"
              placeholder={t('Common.Search')}
              className="bg-white focus:bg-white pl-8 pr-7 placeholder:text-gray500 shadow-sm font-normal search-input"
              icon={
                <SearchLg className="absolute top-1/2 -translate-y-1/2 left-2 text-grayText h-4 w-4" />
              }
              value={search}
              inputType="text"
              isClearable={true}
              onChangeFunc={handleFilter}
              parentClassName="table-searchInput"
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

        <div className="space-y-3 empty:hidden px-3 py-3">
          {isLoading
            ? Array.from({ length: params.limit }).map((_, index) => (
                <AddressLoaderRow key={`loader-${index}`} />
              ))
            : addresses.map((address: any) => (
                <AddressListRow
                  key={address.id}
                  name={address?.companyName}
                  addressTypes={getAddressTypes(address)}
                  address={address?.fullAddress}
                  contactName={address?.contactName}
                  phoneNumber={address?.contactNumber}
                  addressId={address?.id}
                  onEdit={handleEdit}
                  onDelete={() =>
                    handleActionType('team', 'address-delete', address)()
                  }
                  additionalServices={getAdditionalServices(address)}
                  countryFlag={getCountryFlag(address?.countryCode)}
                />
              ))}
        </div>

        {!isLoading && !addresses.length && (
          <NotFoundUI
            title={
              search
                ? t('AddressBook.No_Addresses_Found')
                : t('AddressBook.No_Addresses_Found')
            }
            desc={
              search
                ? t('AddressBook.No_Addresses_Found_Desc')
                : t('AddressBook.No_Addresses_Found_Desc')
            }
            containerClassName="!h-[auto] flex-1"
            iconClassName="!hidden"
            iconSecondaryClassName="!flex"
            isEmptyBackground={true}
            iconSecondary={
              search ? (
                <SearchLg className="w-5 h-5 text-primary" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-primary" />
              )
            }
          />
        )}
        <div className="hidden">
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
      {isShowAddAddressModal && (
        <AddAddressModal
          handleClose={handleModalClose}
          additionalServices={additionalServices}
          onSubmit={handleAddressModalSubmit}
          addressData={editAddressData}
          setAddressData={(data: any) => {
            if (data) {
              setEditAddressData({
                ...editAddressData,
                ...data,
              });
            }

            return {};
          }}
        />
      )}
      {action.mode === 'address-delete' && (
        <DeleteModal
          moduleName={t('AddressBook.Address')}
          moduleDeleteModalContent={t(
            'AddressBook.Delete_Address_Confirmation'
          )}
          handleClose={handleModalAction}
          dangerBtnText={t('Common.Delete')}
          isDeleteLoading={isDeleteLoading}
          primaryBtnText=""
        />
      )}
    </PageSectionLayout>
  );
};

export default AddressBook;
