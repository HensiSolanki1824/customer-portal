export interface ITextAreaProps {
  inputName?: string | undefined;
  placeholder?: any | undefined;
  parentClassName?: string;
  errorText?: any;
  label?: string | React.ReactElement | undefined;
  regularExp?: any;
  minLength?: number | undefined;
  maxLength?: number | undefined;
  value?: number | string | undefined;
  tabIndex?: number | undefined;
  className?: string | undefined;
  labelClassName?: string | undefined;
  required?: boolean;
  requiredAfter?: boolean | undefined;
  disabled?: boolean;
  rows?: number | undefined;
  onChangeFunc?: (e: any) => void;
  onBlur?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onFocus?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  handleKeyDown?: (e: React.KeyboardEvent) => void;
  readOnly?: boolean;
  inputMainClassName?: string;
  requiredClassName?: string;
  labelWrapClass?: string;
  labelIconRight?: any;
  inputWrapClass?: string;
  isLoading?: boolean;
}
