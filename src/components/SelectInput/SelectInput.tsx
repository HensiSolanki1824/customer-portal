import React from 'react';
import ReactSelect, { components } from 'react-select';
import ErrorMsg from 'src/components/errorMsg';

import { ISelectInputProps } from './SelectInput.interface';

const colorStyles = {
  control: (defaultStyles: any, state: any) => ({
    ...defaultStyles,
    // This line disable the blue border
    boxShadow: state.isFocused ? 0 : 0,
    '&:hover': {
      borderColor: '#EFF1F5',
    },
    backgroundColor: '#fff',
    padding: '0.35rem 1.25rem',
    color: '#98A7C3',
    borderRadius: '10px',
    borderColor: '#EFF1F5',
    borderStyle: 'solid',
    borderWidth: '1px',
  }),
  menuList: (styles: any) => ({
    ...styles,
    borderRadius: '20px',
  }),
  menu: (styles: any) => ({
    ...styles,
    borderRadius: '20px',
  }),
  option: (styles: any, state: any) => ({
    ...styles,
    '&:hover': {
      backgroundColor: !state.isSelected && '#EFF1F5',
    },
  }),
  clearIndicator: (styles: any) => ({
    ...styles,
    borderRadius: '20px',
    padding: '1px',
    marginRight: '5px',
    color: 'white',
    backgroundColor: '#98A7C3',
    '&:hover': {
      color: 'white',
      backgroundColor: '#66738c',
    },
  }),
};

const CustomOption = ({ children, ...props }: any) => {
  const { ...rest } = props.innerProps;
  const newProps = { ...props, innerProps: rest };

  return <components.Option {...newProps}>{children}</components.Option>;
};

const SelectInput = ({
  errorText,
  label,
  options,
  tabIndex,
  isSearchable,
  labelClassName,
  isDisabled,
  value,
  onChangeFunc,
  isClearable,
  isLoading,
  placeholder,
  classComp,
}: ISelectInputProps) => (
  <>
    <div>
      <label className={labelClassName}>{label}</label>
      <ReactSelect
        value={value}
        onChange={onChangeFunc}
        options={options}
        tabIndex={tabIndex}
        // classNames={{
        //     control: (state) =>
        //         state.isFocused ? 'border-green-600' : className,
        // }}
        isSearchable={isSearchable}
        isClearable={isClearable}
        isDisabled={isDisabled}
        isLoading={isLoading}
        styles={colorStyles}
        placeholder={placeholder}
        className={`${classComp}`}
        components={{ Option: CustomOption }}
        // menuIsOpen={true}
      />
    </div>
    {errorText && <ErrorMsg errorText={errorText}></ErrorMsg>}
  </>
);

SelectInput.defaultProps = {
  name: '',
  errorText: '',
  label: '',
  tooltip: '',
  className: '',
  options: '',
  id: '',
  labelClassName: '',
  classComp: '',
};

export default SelectInput;
