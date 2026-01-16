export interface ICreateViewModal {
  title: string;
  primaryBtnText: string;
  handleClose: () => void;
  handleSave: (data: any) => void;
  isLoading: boolean;
  viewNames: string[];
  modalData: any | null;
  isError: boolean;
  setIsError: (isError: boolean) => void;
}

export interface ICreateViewForm {
  name: string;
}

export interface TabButtonProps {
  tabArray: any;
  isTooltip?: any;
  isActive: any;
  handleOnClick?: any;
  className?: any;
  activeClassName?: any;
  parentClassName?: any;
  tabTextClass?: any;
  isTabBadgeStylePill?: boolean;
  disabledClassName?: string;
  isLoading?: boolean;
  isTabDataInClick?: boolean;
  tabParentClassName?: string;
  isShowAction?: boolean;
  viewActions?: readonly {
    icon: any;
    label: string;
    onClick: () => void;
  }[];
  handleOutSideClick?: () => void | undefined;
  isSkeletonLoading?: boolean;
  skeletonCount?: number;
}
