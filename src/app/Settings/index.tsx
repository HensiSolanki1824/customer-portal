import {
  ArrowLeft,
  ImageUser,
  Mail01,
} from '@untitled-ui/icons-react/build/cjs';
import React, { useCallback, useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import ButtonCmp from 'src/components/ButtonCmp';
import InputText from 'src/components/InputText/InputText';
import PageSectionLayout from 'src/components/PageSectionLayout';
import Header from 'src/components/PageSectionLayout/Header/Header';
import PhoneInputCmp from 'src/components/PhoneInputCmp/PhoneInputCmp';
import SelectBox from 'src/components/SelectBox/SelectBox';
import { ROUTES } from 'src/constants/routes';
import { setIsUpdateProfile } from 'src/redux/auth.slice';
import { RootState } from 'src/redux/store';
import { updateSetting } from 'src/services/SettingService';
import { getShortName, onError } from 'src/utils/CommonFunctions';
import WalToast from 'src/utils/WalToast';

import defaultImage from '../../assets/img/default-image.jpg';
import EditIconwithBorder from '../../assets/img/EditIconwithBorder.svg';

// Settings sections for sidebar
const settingsSections = [
  {
    id: 'profile',
    title: 'Profile Settings',
    icon: ImageUser,
  },
];

const AccountSettings = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const initValidForm = {
    name: true,
    email: true,
    title: true,
    image: true,
    phone: true,
    phone_valid: true,
    image_size_valid: true,
  };

  const currentUser = useSelector((state: RootState) => state.auth.currentUser);
  const [isFormSubmitted, setIsFormSubmitted] = useState<any>(false);

  const initFormData = {
    name: currentUser.name || '',

    email: currentUser.email || '',
    phone: currentUser.phone || '',
    title: currentUser.title || '',
    image: '',
    currency: currentUser.currency || 'USD',
  };
  const [formData, setFormData] = useState<any>(initFormData);
  const [validForm, setValidForm] = useState(initValidForm);
  const [displayImage, setDisplayImage] = useState<any>(null);
  const [updateProfile, setIsUpdated] = useState(false);
  const [activeSection, setActiveSection] = useState('profile');

  useEffect(() => {
    const defaultProfileImage = currentUser?.image
      ? `${currentUser?.imageUrl}${currentUser?.image}`
      : null;
    setDisplayImage(defaultProfileImage);
    setFormData({
      name: currentUser.name || '',
      email: currentUser.email || '',
      phone: currentUser.phone || '',
      image: defaultProfileImage,
      title: currentUser.title || '',
      currency: currentUser.currency || 'USD',
    });
  }, [currentUser]);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];

      setDisplayImage(null);

      if (file.type.match('image')) {
        setFormData({ ...formData, ['image']: file });
      }

      if (file) {
        const reader = new FileReader();

        reader.onload = (e) => {
          const img = new Image();

          img.onload = () => {
            if (img.width > 800 || img.height > 800) {
              setValidForm({
                ...validForm,
                ['image_size_valid']: false,
                ['image']: true,
              });
            } else {
              setValidForm({
                ...validForm,
                ['image_size_valid']: true,
                ['image']: true,
              });
            }
            setDisplayImage(img.src);
          };
          img.src = e.target!.result as string;
        };
        reader.readAsDataURL(file);
      }
    },
    [formData, validForm]
  );

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    maxFiles: 1,
    multiple: false,
    accept: {
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/svg+xml': ['.svg'],
    },
  });

  const isFormValid = () => {
    let valid = true;
    const validFormData = { ...validForm };

    if (formData.name === '') {
      validFormData.name = false;
      valid = false;
    }

    if (formData.title === '') {
      validFormData.title = false;
      valid = false;
    }

    if (formData.email === '' || formData.email === null) {
      validFormData.email = false;
      valid = false;
    }

    if (formData.phone === '' || formData.phone === null) {
      validFormData.phone = false;
      valid = false;
    }

    if (displayImage === null || displayImage === '') {
      validFormData.image = false;
      valid = false;
    } else {
      validFormData.image = true;
    }

    setValidForm({ ...validForm, ...validFormData });

    return valid;
  };

  const handleInputChange = (event: any) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const hasAnyFormValueFalse = (object: any) => {
    for (let key in object) {
      if (key === 'image' || key === 'phone_country_code') {
        continue;
      }

      if (!object[key]) {
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (event: any) => {
    event.preventDefault();
    setIsFormSubmitted(true);

    if (!isFormValid() || !hasAnyFormValueFalse(validForm)) {
      return true;
    }
    setIsFormSubmitted(false);
    setIsUpdated(true);
    const appendFormData: any = new FormData();
    Object.entries(formData).forEach((data) => {
      const [key, value] = data;
      appendFormData.append(key, value);
    });

    // pushing image to last
    const imageValueOfFormToAppend = appendFormData.get('image');
    appendFormData.delete('image');

    if (imageValueOfFormToAppend) {
      appendFormData.append('image', imageValueOfFormToAppend);
    }

    updateSetting(appendFormData)
      .then((response: any) => {
        console.log('🚀 ~ .then ~ response:', response);
        dispatch(setIsUpdateProfile(true));
        WalToast.success('Account setting have been updated successfully');
      })
      .finally(() => setIsUpdated(false))
      .catch(() => WalToast.error('Profile have been not updated'));
  };

  const handleNumberChange = (
    country: any,
    number: string,
    code: string,
    isValid: boolean
  ) => {
    const fullPhone = number ? `${code}${number}` : '';
    setFormData({
      ...formData,
      phone: fullPhone,
    });
    setValidForm({
      ...validForm,
      phone: number !== '',
      phone_valid: isValid,
    });
  };

  // Sidebar Component
  const SettingsSidebar = () => (
    <ul className="stepper-sidebar-wrap space-y-2">
      {settingsSections.map((section) => {
        const isActive = activeSection === section.id;
        const Icon = section.icon;

        return (
          <li
            key={section.id}
            className={`vertical-secondary-tab-item ${
              isActive && 'vertical-secondary-tab-item-active'
            }`}
            onClick={() => setActiveSection(section.id)}
          >
            <div className="vertical-secondary-tab-item-icon-wrap">
              <Icon className="vertical-secondary-tab-item-icon" />
            </div>
            <h3 className="vertical-secondary-tab-item-title">
              {section.title}
            </h3>
          </li>
        );
      })}
    </ul>
  );

  return (
    <PageSectionLayout
      headerClassName="stepper-container"
      contentClassName="stepper-container overflow-y-auto"
      header={
        <Header
          title={
            <div className="flex items-center gap-x-2.5">
              <ButtonCmp
                className="btn_secondary_black"
                size="square-sm"
                onClick={() => {
                  navigate(ROUTES.HOME, { replace: true });
                }}
              >
                <ArrowLeft className="w-4 h-4" />
              </ButtonCmp>
              Settings
            </div>
          }
          isShowNotificationBox
        />
      }
    >
      <div className="stepper-box-wrap">
        {/* Sidebar */}
        <SettingsSidebar />

        {/* Right Content Panel */}
        <div className="flex-1 overflow-auto scrollbar-hide bg-inherit stepper-content-wrap">
          {/* Step Header */}
          <div className="pb-3 border-b border-utilityGray200 sticky bg-inherit top-0 z-[3] stepper-content-header">
            <div className="flex justify-between items-center gap-x-2">
              <div className="flex flex-col">
                <h6 className="text-grayLight900 text-base font-semibold">
                  Profile Settings
                </h6>
                <p className="text-grayLight600 text-xs leading-[1.5] font-normal">
                  Manage your profile information and preferences
                </p>
              </div>
              <div className="flex items-center gap-x-2 justify-end">
                <ButtonCmp
                  type="button"
                  size="md"
                  className="btn_secondary_black"
                  onClick={() => {
                    setFormData(initFormData);
                  }}
                >
                  Cancel
                </ButtonCmp>
                <ButtonCmp
                  type="button"
                  size="md"
                  className="btn-outline-primary"
                  onClick={handleSubmit}
                  loading={updateProfile}
                  disabled={updateProfile}
                >
                  Save
                </ButtonCmp>
              </div>
            </div>
          </div>

          <form className="[&>*]:py-5 pb-6" onSubmit={handleSubmit}>
            {/* Profile Picture */}
            <div className="border-b border-utilityGray200">
              <div className="stepper-content-container">
                <label className="stepper-lable-wrap flex">
                  <div className="stepper-label-common">Profile picture</div>
                </label>
                <div className="w-full flex-1">
                  <div className="flex gap-4 relative w-fit">
                    {displayImage ? (
                      <img
                        className="table-profile-icn-circle-xl w-[40px] h-[40px] min-w-[40px] min-h-[40px]"
                        src={displayImage}
                        alt={formData.firstName}
                        title={formData.firstName}
                      />
                    ) : formData.image ? (
                      <label>
                        <img
                          className="table-profile-icn-circle-xl w-[40px] h-[40px] min-w-[40px] min-h-[40px]"
                          src={currentUser.imageUrl + currentUser.image}
                          alt={formData.firstName}
                          title={formData.firstName}
                          onError={onError}
                        />
                      </label>
                    ) : formData.firstName ? (
                      <label className="table-profile-customer-circle-xl w-[40px] h-[40px] min-w-[40px] min-h-[40px]">
                        {getShortName(
                          `${formData.firstName} ${formData.lastName}`
                        )}
                      </label>
                    ) : (
                      <label className="cursor-pointer">
                        <img
                          className="table-profile-icn-circle-xl w-[40px] h-[40px] min-w-[40px] min-h-[40px]"
                          src={defaultImage}
                          alt={formData.firstName}
                          title={formData.firstName}
                        />
                      </label>
                    )}

                    <label
                      className="cursor-pointer absolute bottom-0 right-0 w-[16px] h-[16px] min-w-[16px] min-h-[16px] flex items-center justify-center rounded-full border-0"
                      htmlFor="fileSelect"
                      {...getRootProps()}
                    >
                      <img src={EditIconwithBorder} alt="edit-icon" />
                    </label>
                    <input
                      type="file"
                      name="image"
                      id="fileSelect11"
                      className="hidden"
                      {...getInputProps()}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Name Field */}
            <div className="border-b border-utilityGray200">
              <div className="stepper-content-container">
                <label className="stepper-lable-wrap flex">
                  <div className="stepper-label-common">Name</div>
                </label>
                <div className="w-full flex-1 gap-3 flex flex-row">
                  <InputText
                    inputName="first_name"
                    placeholder="First Name"
                    parentClassName="flex-1"
                    value={formData.name}
                    onChangeFunc={handleInputChange}
                    errorText={!validForm.name ? 'Name is required' : null}
                  />

                  <InputText
                    inputName="last_name"
                    placeholder="Last Name"
                    parentClassName="flex-1"
                    value={formData.name}
                    onChangeFunc={handleInputChange}
                    errorText={!validForm.name ? 'Name is required' : null}
                  />
                </div>
              </div>
            </div>

            {/* Email Field */}
            <div className="border-b border-utilityGray200">
              <div className="stepper-content-container">
                <label className="stepper-lable-wrap flex">
                  <div className="stepper-label-common">Email Address</div>
                </label>

                <div className="w-full flex-1">
                  <InputText
                    inputType="email"
                    inputName="Email"
                    placeholder="Email"
                    value={formData.email}
                    iconLeft={<Mail01 className="input-currency-sign mt-px" />}
                    onChangeFunc={handleInputChange}
                    className="shadow placeholder:text-gray500 disabled:text-gray500 text-black/90 disabled:bg-gray50 pl-7"
                    parentClassName="w-full"
                    errorText={!validForm.email ? 'email is required' : null}
                  />
                </div>
              </div>
            </div>

            {/* Title Field */}
            <div className="border-b border-utilityGray200">
              <div className="stepper-content-container">
                <label className="stepper-lable-wrap flex">
                  <div className="stepper-label-common">Title</div>
                </label>
                <div className="w-full flex-1">
                  <InputText
                    inputName="title"
                    placeholder="Enter title"
                    parentClassName="flex-1"
                    className="p-2 flex-1 h-[unset] disabled:bg-gray50 disabled:text-gray500"
                    value={formData.title}
                    onChangeFunc={handleInputChange}
                    errorText={!validForm.title ? 'Title is required' : null}
                  />
                </div>
              </div>
            </div>

            {/* Phone Number */}
            <div className="border-b border-utilityGray200">
              <div className="stepper-content-container">
                <label className="stepper-lable-wrap flex">
                  <div className="stepper-label-common">Phone Number</div>
                </label>
                <div className="w-full flex-1">
                  <PhoneInputCmp
                    phoneInputWrapClassName="w-full"
                    phoneInputParentClassName="w-full"
                    phoneInputClassName="w-full"
                    value={formData?.phone ? `+${formData?.phone}` : ''}
                    onNumberChange={handleNumberChange}
                    isButtonClicked={isFormSubmitted}
                    errors={
                      !validForm.phone
                        ? 'Phone number is required.'
                        : !validForm.phone_valid
                        ? 'Invalid phone number'
                        : ''
                    }
                    name="phone"
                  />
                </div>
              </div>
            </div>
            {/* Default Currency */}
            <div className="border-b border-utilityGray200">
              <div className="stepper-content-container">
                <label className="stepper-lable-wrap flex">
                  <div className="stepper-label-common">Default Currency</div>
                </label>
                <div className="w-full flex-1">
                  <SelectBox
                    options={[
                      { value: 'USD', label: 'USD' },
                      { value: 'CAD', label: 'CAD' },
                    ]}
                    placeholder="Select currency"
                    parentClassName="w-full"
                    onChangeFunc={(selectedOption: any) => {
                      setFormData({
                        ...formData,
                        currency: selectedOption?.value,
                      });
                    }}
                    value={{
                      value: formData?.currency,
                      label: formData?.currency,
                    }}
                    name="currency"
                  />
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </PageSectionLayout>
  );
};

export default AccountSettings;
