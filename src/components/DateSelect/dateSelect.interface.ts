import { ClickOutsideHandler } from 'node_modules/react-datepicker/dist/click_outside_wrapper';

export interface IDateSelectProps {
  // extends Omit<DatePickerProps, 'name' | 'placeholderText'> {
  inputName?: string | undefined;
  placeholder?: string | undefined;
  className?: any;
  labelClassName?: any;
  isDisplayIcon?: any;
  icon?: any;
  label?: string | any | undefined;
  tabIndex?: number | undefined;
  errorText?: any;
  isShowErrorMsg?: boolean;
  required?: boolean | undefined;
  isShowCustomMonthYearHeader?: boolean | undefined;
  parentClassName?: string;
  // selectsRange?: any;
  id?: string;
  selected?: Date | null | string;
  minDate?: Date | undefined;
  maxDate?: Date | undefined;
  dateFormat?: string | string[];
  value?: string;
  isClearable?: boolean;
  autoFocus?: boolean;
  inline?: boolean;
  showMonthYearPicker?: boolean;
  onInputClick?: VoidFunction;
  onClickOutside?: ClickOutsideHandler;

  calendarIconClass?: string;
  dateSelectClassName?: string;
  popperPlacement?: any;
  handleKeyDown?: any;
  isShowAiStar?: boolean;
  dateSelectWithArrow?: boolean;
  disabled?: boolean;
  onChangeFunc(event: any): void;
  // onChange?: (
  //   date: Date[] | null,
  //   event?: React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLElement>
  // ) => void;
  ReactDatePickerSelectClass?: string;
  ReactDatePickerSelectWrapClass?: string;
  calendarIcon?: boolean;
  size?: 'sm';
}
