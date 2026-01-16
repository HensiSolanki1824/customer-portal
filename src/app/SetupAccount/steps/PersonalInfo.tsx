import { yupResolver } from '@hookform/resolvers/yup';
import { ImagePlus, Upload01 } from '@untitled-ui/icons-react/build/cjs';
import { isValidPhoneNumber } from 'libphonenumber-js';
import React, { forwardRef, useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import ImageWithFallback from 'src/components/ImageWithFallback';
import SelectBox from 'src/components/SelectBox/SelectBox';
import { setCurrentUser } from 'src/redux/auth.slice';
import { RootState } from 'src/redux/store';
import { saveUserBasicDetails } from 'src/services/AuthService';
import * as yup from 'yup';

import CropperModal from '../../../components/CropperModal/CropperModal';
import InputText from '../../../components/InputText/InputText';
import PhoneInputCmp from '../../../components/PhoneInputCmp/PhoneInputCmp';
// import SelectInput from '../../../components/SelectInput/SelectInput';

export interface PersonalInfoFormData {
  firstName?: string;
  lastName?: string;
  title?: string;
  phone?: string;
  defaultLanguage?: string;
  profilePicture?: string;
}

interface PersonalInfoProps {
  onSubmit: () => void; // Update type to not require data
  initialValues?: PersonalInfoFormData;
  setIsLoading: (isLoading: boolean) => void;
  isLoading: boolean;
  setIsFormValid?: (isValid: boolean) => void;
}

const schema = (
  t: (key: string) => string
): yup.ObjectSchema<PersonalInfoFormData> =>
  yup.object().shape({
    firstName: yup
      .string()
      .required(t('SetupAccount.PersonalInfo.Validation.First_Name_Required')),
    lastName: yup
      .string()
      .required(t('SetupAccount.PersonalInfo.Validation.Last_Name_Required')),
    title: yup
      .string()
      .required(t('SetupAccount.PersonalInfo.Validation.Title_Required')),
    phone: yup
      .string()
      .required(t('SetupAccount.PersonalInfo.Validation.Phone_Required'))
      .test(
        'is-valid-phone',
        t('SetupAccount.PersonalInfo.Validation.Phone_Invalid'),
        (value) => {
          if (!value) return false;

          try {
            return isValidPhoneNumber(`+${value}`);
          } catch (error) {
            console.log('🚀 ~ .test ~ error:', error);

            return false;
          }
        }
      ),
    defaultLanguage: yup
      .string()
      .required(t('SetupAccount.PersonalInfo.Validation.Language_Required')),
    profilePicture: yup.string().optional(),
  });

const defaultValues: PersonalInfoFormData = {
  firstName: '',
  lastName: '',
  title: '',
  phone: '',
  defaultLanguage: 'english',
  profilePicture: '',
};

const getLanguageOptions = (t: (key: string) => string) => [
  {
    value: 'en',
    label: t('SetupAccount.PersonalInfo.Language.Options.English'),
  },
  {
    value: 'fr',
    label: t('SetupAccount.PersonalInfo.Language.Options.French'),
  },
  {
    value: 'es',
    label: t('SetupAccount.PersonalInfo.Language.Options.Spanish'),
  },
];

const PersonalInfo = forwardRef<HTMLFormElement, PersonalInfoProps>(
  (
    {
      onSubmit,
      initialValues = defaultValues,
      setIsLoading,
      isLoading,
      setIsFormValid,
    },
    ref
  ) => {
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const currentUser = useSelector(
      (state: RootState) => state.auth.currentUser
    );
    const languageOptions = getLanguageOptions(t);
    // const [isLoading, setIsLoading] = useState(false);
    const [showCropper, setShowCropper] = useState(false);
    const [imageUrl, setImageUrl] = useState('');

    // Store initial values for comparison
    const initialFormValues = {
      firstName: currentUser?.firstName || '',
      lastName: currentUser?.lastName || '',
      title: currentUser?.title || '',
      phone: currentUser?.phone || '',
      defaultLanguage: currentUser?.language || '',
      profilePicture: currentUser?.image || 'asd',
    };

    const {
      control,
      handleSubmit,
      watch,
      formState: { isSubmitted, isSubmitting },
      trigger,
    } = useForm<PersonalInfoFormData>({
      resolver: yupResolver(schema(t)) as any,
      defaultValues: currentUser
        ? {
            firstName: initialFormValues.firstName,
            lastName: initialFormValues.lastName,
            title: initialFormValues.title,
            phone: initialFormValues.phone,
            defaultLanguage: initialFormValues.defaultLanguage,
            profilePicture: initialFormValues.profilePicture,
          }
        : initialValues,
      mode: 'onSubmit',
      reValidateMode: 'onChange',
    });

    // Watch form values for changes
    const currentFormValues = watch();

    // Check form validity and notify parent
    useEffect(() => {
      if (setIsFormValid) {
        let isValid = Boolean(
          currentFormValues.firstName?.trim() &&
            currentFormValues.lastName?.trim() &&
            currentFormValues.title?.trim() &&
            currentFormValues.phone?.trim() &&
            currentFormValues.defaultLanguage?.trim()
        );

        // Also check if the phone number is valid using the schema validation
        if (isValid && currentFormValues.phone) {
          try {
            isValid =
              isValid && isValidPhoneNumber(`+${currentFormValues.phone}`);
          } catch (error) {
            isValid = false;
          }
        }

        setIsFormValid(isValid);
      }
    }, [currentFormValues, setIsFormValid]);

    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
      if (event.target.files && event.target.files[0]) {
        const file = event.target.files[0];
        const reader = new FileReader();

        reader.onload = () => {
          setImageUrl(reader.result as string);
          setShowCropper(true);
        };
        reader.readAsDataURL(file);
      }
    };

    const handleFormSubmit = async (data: PersonalInfoFormData) => {
      try {
        setIsLoading(true);

        const formData = new FormData();
        formData.append('firstName', data.firstName);
        formData.append('lastName', data.lastName);
        formData.append('title', data.title);
        formData.append('phone', data.phone);
        formData.append('language', data.defaultLanguage);

        if (imageUrl) {
          const base64Response = await fetch(imageUrl);
          const blob = await base64Response.blob();
          formData.append('profileImage', blob, 'profile.jpg');
        }

        const response = await saveUserBasicDetails(formData);

        if (response?.data) {
          const updatedUser = {
            ...currentUser,
            firstName: data.firstName,
            lastName: data.lastName,
            title: data.title,
            phone: data.phone,
            language: data.defaultLanguage,
            image: response.data.image || currentUser.image,
          };

          if (!currentUser?.isMainUser) {
            updatedUser.isActive = true;
            updatedUser.isSetBasicDetail = true;
          }
          dispatch(setCurrentUser(updatedUser));
        }

        onSubmit();
      } catch (error) {
        console.error('Error saving personal info:', error);
      } finally {
        setIsLoading(false);
      }
    };

    return (
      <>
        <div className="account-setup-steps-heading-wrap">
          <h2 className="account-setup-steps-heading">
            {t('SetupAccount.PersonalInfo.Title')}
          </h2>
          <p className="account-setup-steps-subtitle">
            {t('SetupAccount.PersonalInfo.Subtitle')}
          </p>
        </div>
        <form ref={ref} onSubmit={handleSubmit(handleFormSubmit)} noValidate>
          <div className="space-y-7">
            <div className="flex gap-3">
              <Controller
                name="firstName"
                control={control}
                render={({ field, fieldState }) => (
                  <InputText
                    inputName="firstName"
                    labelClassName="block mb-1.5"
                    label={t('SetupAccount.PersonalInfo.First_Name.Label')}
                    placeholder={t(
                      'SetupAccount.PersonalInfo.First_Name.Placeholder'
                    )}
                    value={field.value}
                    onChangeFunc={(e) => field.onChange(e.target.value)}
                    onBlur={field.onBlur}
                    errorText={fieldState.error?.message ? true : false}
                    required
                    parentClassName="flex-1"
                    disabled={isLoading}
                  />
                )}
              />

              <Controller
                name="lastName"
                control={control}
                render={({ field, fieldState }) => (
                  <InputText
                    inputName="lastName"
                    labelClassName="block mb-1.5"
                    label={t('SetupAccount.PersonalInfo.Last_Name.Label')}
                    placeholder={t(
                      'SetupAccount.PersonalInfo.Last_Name.Placeholder'
                    )}
                    value={field.value}
                    onChangeFunc={(e) => field.onChange(e.target.value)}
                    onBlur={field.onBlur}
                    errorText={fieldState.error?.message ? true : false}
                    required
                    parentClassName="flex-1"
                    disabled={isLoading}
                  />
                )}
              />
            </div>

            {/* Profile Picture Upload */}
            <div>
              <p className="form_label block mb-1.5">
                {t('SetupAccount.PersonalInfo.Profile_Picture.Label')}
              </p>
              <div className="flex items-center space-x-4 justify-between">
                <div className="w-[48px] h-[48px] min-w-[48px] min-h-[48px] flex justify-center items-center rounded-xl bg-white shadow-xs border border-utilityGray200">
                  {imageUrl || currentUser?.image ? (
                    <ImageWithFallback
                      src={imageUrl || currentUser?.image}
                      alt={`${currentUser?.firstName} ${currentUser?.lastName}`}
                      className="w-full h-full object-cover rounded-xl"
                    />
                  ) : (
                    <ImagePlus className="w-5 h-5 min-w-5 min-h-5 text-textSecoundary" />
                  )}
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="profile-upload"
                  disabled={isLoading}
                />
                <label
                  htmlFor="profile-upload"
                  className="btn_secondary_black btn no-animation text-xs min-h-[unset] h-auto font-semibold lg:py-[9px] py-2 shadow-sm !outline-0"
                >
                  <Upload01 className="w-4 h-4" />
                  {t('SetupAccount.PersonalInfo.Profile_Picture.Upload')}
                </label>
              </div>
            </div>

            <Controller
              name="title"
              control={control}
              render={({ field, fieldState }) => (
                <InputText
                  inputName="title"
                  labelClassName="block mb-1.5"
                  label={t('SetupAccount.PersonalInfo.Job_Title.Label')}
                  placeholder={t(
                    'SetupAccount.PersonalInfo.Job_Title.Placeholder'
                  )}
                  value={field.value}
                  onChangeFunc={(e) => field.onChange(e.target.value)}
                  onBlur={field.onBlur}
                  errorText={fieldState.error?.message ? true : false}
                  required
                  disabled={isLoading}
                />
              )}
            />

            <Controller
              name="phone"
              control={control}
              render={({ field, fieldState }) => (
                <div>
                  <label className="form_label block mb-1.5">
                    {t('SetupAccount.PersonalInfo.Phone_Number.Label')}
                    <span className="text-red-600 ms-[2px] leading-4">*</span>
                  </label>

                  <PhoneInputCmp
                    value={field.value ? `+${field.value}` : ''}
                    onNumberChange={(
                      country: any,
                      number: string,
                      code: string
                    ) => {
                      const fullPhone = number ? `${code}${number}` : '';
                      field.onChange(fullPhone);

                      if (isSubmitted) {
                        trigger('phone');
                      }
                    }}
                    errors={fieldState.error?.message || ''}
                    isButtonClicked={isSubmitted || isSubmitting}
                    disabled={isLoading}
                    name="phone"
                  />
                </div>
              )}
            />

            <Controller
              name="defaultLanguage"
              control={control}
              render={({ field, fieldState }) => (
                <SelectBox
                  label={t('SetupAccount.PersonalInfo.Language.Label')}
                  labelClassName="form_label block mb-1.5"
                  value={
                    languageOptions.find(
                      (option) => option.value === field.value
                    ) || null
                  }
                  onChangeFunc={(selected: any) => {
                    if (!Array.isArray(selected) && selected?.value) {
                      field.onChange(selected.value);
                    } else {
                      field.onChange('');
                    }
                  }}
                  options={languageOptions}
                  placeholder={t(
                    'SetupAccount.PersonalInfo.Language.Placeholder'
                  )}
                  errorText={fieldState.error?.message ? true : false}
                  isDisabled={isLoading}
                />
              )}
            />
          </div>
        </form>

        {showCropper && (
          <CropperModal
            imageUrl={imageUrl}
            imageUpload={(croppedImage: string) => {
              setImageUrl(croppedImage);
              setShowCropper(false);
            }}
            setUpload={setShowCropper}
            setCropData={() => {}}
            isCropType={false}
            defaultCropType="Square"
            modalTitle={t('SetupAccount.PersonalInfo.Cropper.Title')}
            modalDesc={t('SetupAccount.PersonalInfo.Cropper.Description')}
          />
        )}
      </>
    );
  }
);

PersonalInfo.displayName = 'PersonalInfo';

export default PersonalInfo;
