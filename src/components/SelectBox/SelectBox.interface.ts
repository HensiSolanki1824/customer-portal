import {
  ActionMeta,
  GroupBase,
  MultiValue,
  OptionsOrGroups,
  SingleValue,
} from 'react-select';

import { IListOption } from '../../interface/common';

export interface ISelectBoxProps {
  value: any;
  defaultValue?: any;
  onClearFunc?: () => void;
  onChangeFunc?:
    | ((
        newValue: SingleValue<IListOption> | MultiValue<IListOption>,
        actionMeta: ActionMeta<IListOption>
      ) => void)
    | undefined;
  onInputChange?: any;
  options?:
    | OptionsOrGroups<
        {
          value: string | number | boolean | null;
          email?: string;
          label: string;
          subLabel?: string;
          image?: string;
          icon?: React.JSX.Element;
        },
        GroupBase<{
          value: string | number | boolean | null;
          email?: string;
          label: string;
          subLabel?: string;
          image?: string;
          icon?: React.JSX.Element;
        }>
      >
    | undefined;
  noOptionMessage?: string;
  hideNoOptionsMessage?: boolean;
  tabIndex?: any;
  icon?: any;
  size?: 'sm' | '';
  isMultipleSelection?: boolean;
  isDisableCheckbox?: boolean;
  parentClassName?: string;
  id?: string | undefined;
  isCloseOnScroll?: boolean;
  isSearchable?: boolean;
  isClearable?: boolean;
  isReadOnly?: boolean;
  isDisabled?: boolean;
  name?: string | undefined;
  className?: any;
  classNamePrefix?: any;
  labelClassName?: any;
  imageClassName?: string;
  classComp?: any;
  errorText?: any;
  label?: string | undefined;
  faphoneIcon?: any;
  placeholder?: string;
  tooltip?: string | undefined;
  isError?: boolean;
  isLoading?: boolean;
  dropdownImageClassName?: string;
  menuIsOpen?: boolean;
  onFocus?: any;
  onMenuOpen?: any;
  onMenuClose?: any;
  onBlur?: any;
  required?: boolean;
  menuPlaceOption?: any;
  placeholderIcon?: any;
  selectoptiontext?: string;
  isShowAiStar?: boolean;
  labelRight?: any;
  labelWrapClassName?: string;
  inlineSelect?: boolean;
  selectValueWrapClass?: string;
  selectValueClass?: string;
  selectOptionSubLabelClass?: string;
  selectInputSubLabelClass?: string;
  showCustomerImage?: boolean;
  autoCompleteSelect?: boolean;
  isValidNewOption?: boolean;
  isHideHoverWithCreateOption?: boolean;
  onCreateOption?: any;
  createOptionText?: string;
  isOptionLoading?: any;
  selectoptionWraptext?: string;
  isMultipleEquipmentType?: boolean;
  selectValueMainClass?: string;
  closeMenuOnSelect?: boolean;
  maxVisibleValues?: number;
  SelectDropdownWrapClass?: string;
  isShowErrorMsg?: boolean;
  isShowLoadingSearchText?: boolean;
  loadingSearchText?: string;
  selectLabelWrapClass?: string;
  menuPosition?: any;
  secondaryLabel?: any;
  forceSearchable?: boolean;
  maintainFocusOnClear?: boolean;
  maxInputSearchLength?: number;
  isMenuOpenManually?: boolean;
  isPreventTabPress?: boolean;
  isNotShowImage?: boolean;
  selectWrapClass?: string;
  defaultValueInput?: string;
  isShowInputValue?: boolean;
  keepMenuOpenOnMultiSelect?: boolean;
  isNewOption?: boolean;
  newOptionText?: string;
  handleCreate?: () => void;
  pagination?: {
    isPagination: boolean;
    totalRecords: number;
    currentLimit: number;
    skipApiCallRef: React.MutableRefObject<boolean>;
  };
  createOptionPosition?: 'first' | 'last';
  formatCreateLabelIcon?: any;
  formatCreateLabelText?: string;
  formatCreateLabelTextClass?: string;
  formatCreateLabelDefaultShowText?: string;
}
