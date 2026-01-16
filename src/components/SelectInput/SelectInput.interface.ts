import {
  ActionMeta,
  GroupBase,
  OptionsOrGroups,
  PropsValue,
  SingleValue,
} from 'react-select';

import { IListOption } from '../../interface/common';

export interface ISelectInputProps {
  value?:
    | PropsValue<{
        value: string | number;
        label: string;
      }>
    | undefined;
  onChangeFunc?:
    | ((
        newValue: SingleValue<IListOption>,
        actionMeta: ActionMeta<IListOption>
      ) => void)
    | undefined;
  options?:
    | OptionsOrGroups<
        {
          value: string | number;
          label: string;
        },
        GroupBase<{
          value: string | number;
          label: string;
        }>
      >
    | undefined;
  tabIndex?: any;
  id?: string | undefined;
  isSearchable?: boolean;
  isClearable?: boolean;
  isDisabled?: boolean;
  name?: string | undefined;
  className?: any;
  labelClassName?: any;
  classComp?: any;
  errorText?: any;
  label?: string | undefined;
  faphoneIcon?: any;
  placeholder?: string;
  tooltip?: string | undefined;
  isLoading?: boolean;
}
