import { SyntheticEvent } from 'react';

export interface ICheckBoxProps {
  name?: string | undefined;
  errorText?: string | undefined;
  label?: string | undefined;
  classes?: string | undefined;
  className?: string;
  parentClassName?: string;
  checked?: boolean | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  minLength?: number | undefined;
  maxLength?: number | undefined;
  value?: number | string | undefined;
  id?: string | undefined;
  onChangeFunc(event: SyntheticEvent<any> | undefined): void;
  labelName?: any;
  labelHtmlFor?: string;
  labelClassName?: string;
}
