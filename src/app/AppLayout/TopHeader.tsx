import {
  Inbox01,
  LogOut01,
  Menu01,
  XClose,
  SearchLg,
  Settings01,
} from '@untitled-ui/icons-react/build/cjs';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink } from 'react-router-dom';
import LogoSmall from 'src/assets/img/logo/logo-icon.svg';
import LogoWhite from 'src/assets/img/logo/Wal-full-logo-white.svg';
import InputText from 'src/components/InputText/InputText';
import Notification from 'src/components/NotificationCmp/Notification';
import { ROUTES } from 'src/constants/routes';
import { resetAuth } from 'src/redux/auth.slice';
import { type AppDispatch, type RootState } from 'src/redux/store';
import { getShortName, onError, getOS } from 'src/utils/CommonFunctions';
import { hasMenuPermission } from 'src/utils/permissions';

interface IProps {
  setIsSidebarOpen: (isSidebarOpen: boolean) => void;
  isSidebarOpen: boolean;
}

const TopHeader = ({ isSidebarOpen, setIsSidebarOpen }: IProps) => {
  const { t } = useTranslation();
  const dispatch = useDispatch<AppDispatch>();

  const isAuthenticated = useSelector(
    (state: RootState) => state.auth.isAuthenticated
  );
  const currentUser = useSelector((state: RootState) => state.auth.currentUser);

  const divRef = useRef<any>(null);
  const isOpenSettingMenuRef = useRef<any>(false);

  const currentOS = useMemo(() => getOS(), []);

  const searchShortcutKey = useMemo(
    () => (currentOS === 'Windows' ? 'Y' : 'K'),
    [currentOS]
  );

  const [isOpenSettingMenu, setIsOpenSettingMenu] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  const dropdownOptions = [
    {
      path: ROUTES.SETTING,
      displayName: 'Account Settings',
      Icon: Settings01,
      permission: hasMenuPermission(currentUser?.role, 'Account Settings'),
    },
  ];

  const handleLogout = () => {
    // Only remove authentication-related keys
    localStorage.removeItem('token');
    localStorage.removeItem('verify_code');
    localStorage.removeItem('code');
    dispatch(resetAuth() as any);
  };

  const handleClickOutside = (event: any) => {
    if (
      divRef.current &&
      !divRef.current.contains(event.target) &&
      isOpenSettingMenuRef.current &&
      !isOpenSettingMenuRef.current.contains(event.target)
    ) {
      setIsOpenSettingMenu(false);
    }
  };

  useEffect(() => {
    if (isOpenSettingMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpenSettingMenu]);

  return (
    <>
      <div className="flex items-center justify-between gap-x-2 py-[9px] mdm:px-5 px-3">
        <div className="flex-1">
          <Link to={ROUTES.HOME} className="flex">
            <img
              src={LogoWhite}
              alt="logo-light"
              className="h-[22px] object-contain md:inline-block hidden"
            />

            <img
              src={LogoSmall}
              alt="logo-light"
              className="h-[22px] max-w-[40px] object-contain md:hidden z-[7] relative"
            />
          </Link>
        </div>

        <div className="flex gap-x-2 w-[calc(100%-340px)] max-sm:w-full justify-center">
          <InputText
            parentClassName="flex-1 max-w-[500px]"
            inputName={t('Common.Search')}
            placeholder={t('Common.Search')}
            inputWrapClass="border-gradient-with-button"
            className="z-[1] pl-[36px] max-sm:pl-[34px] pr-11 max-sm:pr-3 rounded-[10px] border-gray500 hover:border-borderPrimary bg-grayLight900 focus:bg-grayLight900 focus:border-borderPrimary placeholder:text-white800 text-white800 shadow-sm font-normal !border-0 !bg-transparent !py-[11px] max-sm:!py-2 !h-auto"
            icon={
              <>
                <SearchLg className="absolute -translate-y-2/4 top-2/4 left-3 max-sm:left-2.5 text-borderPrimary h-4 w-4" />
                <div className="rounded px-1 py-px bg-white bg-opacity-[0.08] text-utilityGray700 text-xs font-medium absolute -translate-y-2/4 top-2/4 right-3 max-sm:hidden">
                  ⌘{searchShortcutKey}
                </div>
              </>
            }
            isClearable={true}
            value={''}
            onChangeFunc={() => {}}
            autoFocus={false}
          />
        </div>
        <div className="flex items-center gap-x-3 max-sm:gap-x-2 flex-1 justify-end">
          <div
            className="rounded-[10px] p-2 flex items-center cursor-pointer border-gradient-with-select"
            onClick={() => setIsNotificationOpen(true)}
          >
            <Inbox01 className="w-4 h-4 text-borderPrimary" />
          </div>
          <div className="relative">
            <div
              className={`rounded-[10px] flex items-center gap-x-1 cursor-pointer border-gradient-with-select max-md:p-0 max-md:[&:after]:hidden ${
                isOpenSettingMenu ? 'button-clicked' : ''
              }`}
              onClick={() => {
                setIsOpenSettingMenu(!isOpenSettingMenu);
              }}
              ref={isOpenSettingMenuRef}
            >
              {currentUser?.image ? (
                <img
                  src={`${currentUser.image}`}
                  className="w-8 h-8 max-md:w-8 max-md:h-8 rounded-[10px] border border-utilityBlack border-opacity-[0.08] flex-none object-contain"
                  alt={
                    isAuthenticated
                      ? `${currentUser.firstName} ${currentUser.lastName}`
                      : ''
                  }
                  title={
                    isAuthenticated
                      ? `${currentUser.firstName} ${currentUser.lastName}`
                      : ''
                  }
                  onError={onError}
                />
              ) : (
                <div className="w-8 h-8 max-md:w-8 max-md:h-8 rounded-[10px] border border-utilityBlack border-opacity-[0.08] flex-none flex items-center justify-center uppercase bg-primary text-white text-[8px]">
                  {getShortName(
                    `${currentUser?.firstName} ${currentUser?.lastName}`
                  )}
                </div>
              )}
            </div>
            <div
              className={`rounded-xl border border-utilityGray200 bg-white shadow-lg right-0 w-[295px] top-full z-[22] absolute overflow-hidden mt-5 ${
                isOpenSettingMenu ? '' : 'hidden'
              }`}
              ref={divRef}
            >
              <div className="flex items-center gap-x-2.5 p-4 border-b border-utilityGray200 ">
                {currentUser?.image ? (
                  <img
                    src={`${currentUser.image}`}
                    className="w-8 h-8 object-cover rounded-md cursor-pointer border-[0.75px] border-black/[0.08] flex-none text-[8px] overflow-hidden"
                    alt={
                      isAuthenticated
                        ? `${currentUser.firstName} ${currentUser.lastName}`
                        : ''
                    }
                    title={
                      isAuthenticated
                        ? `${currentUser.firstName} ${currentUser.lastName}`
                        : ''
                    }
                    onError={onError}
                  />
                ) : (
                  <div className="w-8 h-8 text-sm rounded-md bg-primary text-white flex items-center justify-center uppercase border-gray-200 border-[1px] flex-none">
                    {getShortName(
                      `${currentUser?.firstName} ${currentUser?.lastName}`
                    )}
                  </div>
                )}

                <div className=" flex-grow overflow-hidden">
                  <h4 className="text-textSecondary text-xs font-semibold">
                    {isAuthenticated &&
                      `${currentUser?.firstName} ${currentUser?.lastName}`}
                  </h4>

                  <div className="text-grayLight600 text-[10px] leading-[14px] font-normal truncate">
                    {currentUser?.email}
                  </div>
                </div>
              </div>
              <div className="px-3 py-2 ">
                {dropdownOptions &&
                  dropdownOptions.map((option: any) => {
                    const { path, displayName, permission, Icon } = option;

                    return (
                      <React.Fragment key={`dropdown_nav_${path}`}>
                        <NavLink
                          key={`dropdown_nav_${path}`}
                          to={path}
                          className={`px-2 py-1.5 cursor-pointer hover:bg-gray50 [&.active]:bg-gray50 flex items-center gap-x-1.5 rounded-md ${
                            permission ? 'visible' : 'hidden'
                          }`}
                          onClick={() => {
                            setIsOpenSettingMenu(false);
                          }}
                        >
                          <div>
                            <Icon className="w-4 h-4 text-grayLight600" />
                          </div>
                          <p className="text-textSecondary text-xs font-medium">
                            {displayName}
                          </p>
                        </NavLink>
                      </React.Fragment>
                    );
                  })}
                <div
                  className="px-2 py-1.5 cursor-pointer hover:bg-gray50 flex items-center gap-x-1.5 rounded-md"
                  onClick={handleLogout}
                >
                  <LogOut01 className="w-4 h-4 text-grayLight600" />
                  <p className="text-textSecondary text-xs leading-[1.7] font-medium">
                    Sign out
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div
            className="rounded-[10px] p-2 items-center cursor-pointer border-gradient-with-select hidden max-md:flex"
            data-sidebar-toggle="true"
            onClick={() => {
              setIsSidebarOpen(!isSidebarOpen);
            }}
          >
            {isSidebarOpen ? (
              <XClose className="w-4 h-4 text-borderPrimary" />
            ) : (
              <Menu01 className="w-4 h-4 text-borderPrimary" />
            )}
          </div>
        </div>
      </div>

      {isNotificationOpen && (
        <Notification handleClose={() => setIsNotificationOpen(false)} />
      )}
    </>
  );
};

export default TopHeader;
