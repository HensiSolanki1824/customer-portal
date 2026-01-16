import React, { KeyboardEventHandler } from 'react';
import { components } from 'react-select';
import CreatableSelect from 'react-select/creatable';
import ErrorMsg from 'src/components/errorMsg';
import { getShortName } from 'src/utils/CommonFunctions';

interface Option {
  readonly label: string;
  readonly value: string;
  readonly icon?: React.ReactNode;
}

interface Props {
  components?: {
    DropdownIndicator: any;
    Option: any;
    IndicatorSeparator?: any;
    MultiValueContainer?: any;
  };
  placeholder?: string;
  inputName?: string;
  isClearable?: boolean;
  isMulti?: boolean;
  menuIsOpen?: boolean;
  onChange?: (newValue: readonly Option[], actionMeta: any) => void;
  onInputChange?: (newValue: string) => void;
  onKeyDown?: KeyboardEventHandler;
  onBlur?: (event: any) => void;
  value: readonly Option[];
  inputValue: string;
  errorText?: any;
  CreatableSelectWrapClass?: string;
  Options?: Option[];
  isShowEmailShortIcon?: boolean;
}

const DynamicCreatableSelect: React.FC<Props> = ({
  components: customComponents,
  placeholder = 'Type something and press enter...',
  isClearable = true,
  inputName,
  isMulti = true,
  menuIsOpen = false,
  onChange,
  onInputChange,
  onKeyDown,
  onBlur,
  value,
  inputValue,
  CreatableSelectWrapClass,
  errorText = '',
  Options,
  isShowEmailShortIcon,
}) => {
  const CustomMultiValueContainer = (props: any) => (
    <components.MultiValueContainer {...props}>
      {isShowEmailShortIcon && (
        <div className="w-[18px] h-[18px] leading-[18px]  text-[8px] mr-1.5 rounded-full font-bold flex items-center justify-center uppercase flex-none bg-primary text-white">
          <span>{getShortName(props.data.label)}</span>
        </div>
      )}
      {props.children}
    </components.MultiValueContainer>
  );

  return (
    <>
      <CreatableSelect
        components={{
          IndicatorSeparator: null,
          MultiValueContainer: CustomMultiValueContainer,
          ...customComponents,
        }}
        options={Options}
        name={inputName}
        inputValue={inputValue}
        isClearable={isClearable}
        isMulti={isMulti}
        menuIsOpen={menuIsOpen}
        onChange={onChange as any}
        onInputChange={onInputChange}
        onKeyDown={onKeyDown}
        onBlur={(event) => {
          if (inputValue && onBlur) {
            onBlur(event);
          }
        }}
        placeholder={placeholder}
        value={value}
        className={` ${CreatableSelectWrapClass} custom-reply-select`}
        classNamePrefix={'custom-reply-select'}
      />
      {errorText && <ErrorMsg errorText={errorText} />}
    </>
  );
};

export default DynamicCreatableSelect;
