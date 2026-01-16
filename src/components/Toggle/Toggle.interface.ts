export interface IToggle {
  onChange?: Function;
  onClick?: Function;
  labelPosition?: string;
  id?: string;
  className?: string;
  labelClassName?: string;
  labelTextClassName?: string;
  switchClassName?: string;
  switchRoundClassName?: string;
  name?: string;
  value?: string;
  label?: string | JSX.Element;
  error?: boolean;
  readOnly?: boolean;
  isChecked?: boolean;
  isDisabled?: boolean;
  size?: 'sm' | 'md';
  image?: any;
  labelWrapClassName?: string;
  toggleWithLabel?: boolean;
}
