import { yupResolver } from '@hookform/resolvers/yup';
import { Plus, Trash01 } from '@untitled-ui/icons-react/build/cjs';
import React, { memo, useEffect, useState } from 'react';
import { Controller, useForm, useFieldArray } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import ButtonCmp from 'src/components/ButtonCmp';
import CommonModal from 'src/components/CommonModal';
import InputText from 'src/components/InputText/InputText';
import SelectBox from 'src/components/SelectBox/SelectBox';
import TooltipCmp from 'src/components/TooltipCmp';
import { USER_ROLE } from 'src/constants/common';
import { editMember, inviteMember } from 'src/services/OrganizationService';
import { capitalizeFirstLetter } from 'src/utils/CommonFunctions';
import WalToast from 'src/utils/WalToast';

import { inviteMemberSchema } from './organization.const';

interface IProps {
  mode: string;
  team?: any;
  handleClose: (teamForm?: any, isSaveChanges?: boolean) => void;
  setIsRefresh?: React.Dispatch<React.SetStateAction<boolean>>;
  updateMembersData: (data: any, isArray?: boolean) => void;
}

const userRoles = [
  {
    label: capitalizeFirstLetter(USER_ROLE.ADMIN?.toLowerCase()),
    value: USER_ROLE.ADMIN,
  },
  {
    label: capitalizeFirstLetter(USER_ROLE.USER?.toLocaleLowerCase()),
    value: USER_ROLE.USER,
  },
];

const InviteTeamMember = ({
  mode,
  team,
  handleClose,
  updateMembersData,
}: IProps) => {
  //constants
  const { t } = useTranslation();

  // States
  const [isLoading, setIsLoading] = useState(false);
  const [isSaveChanges, setIsSaveChanges] = useState(false);

  const {
    handleSubmit,
    control,
    setError,
    formState: { isValid },
  } = useForm({
    resolver: yupResolver(inviteMemberSchema),
    defaultValues: {
      teamMembers: team
        ? [{ email: team?.email, role: team?.role?.toUpperCase() }]
        : [{ email: '', role: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'teamMembers',
  });

  //functions

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    console.log(
      'Submitted teamMembers:',
      data.teamMembers,
      mode === 'member-invite'
    );
    setIsSaveChanges(false);

    try {
      if (mode === 'member-invite') {
        const payload = { teamMembers: data?.teamMembers };
        await inviteMember(payload)
          .then((response: any) => {
            if (response?.data?.status) {
              updateMembersData(response?.data?.data?.createdMembers, true);
              handleClose(data.teamMembers, true);
              WalToast.success(t('Organization.Members_Invited_Successfully'));
            }
          })
          .catch((error: any) => {
            console.log('error :>> ', error);

            if (error?.response?.data?.status === 'error') {
              WalToast.error(error?.response?.data?.message || error?.message);
            }

            if (error?.response?.data?.status === 'error') {
              const existedMembers = error?.response?.data?.existedMembers;

              if (Array.isArray(existedMembers)) {
                existedMembers.forEach((email: string) => {
                  const index = data.teamMembers.findIndex(
                    (member: any) => member.email === email
                  );

                  if (index !== -1) {
                    setError(`teamMembers.${index}.email`, {
                      type: 'manual',
                      message: `User is already invited`,
                    });
                  }
                });
              }

              WalToast.error(error?.response?.data?.message || error?.message);
            } else {
              WalToast.error(error?.message);
            }
          });
      } else {
        const payload = { role: data?.teamMembers[0]?.role };

        if (team?.id) {
          await editMember(payload, team?.id)
            .then((response: any) => {
              if (response?.status) {
                updateMembersData({ ...team, role: payload?.role });
                handleClose(data.teamMembers, true);

                WalToast.success(t('Organization.Member_Updated_Successfully'));
              }
            })
            .catch((error: any) => {
              console.log('error :>> ', error);

              if (error?.response?.data?.status === 'error') {
                WalToast.error(
                  error?.response?.data?.message || error?.message
                );
              }
            });
        }
      }
      setIsLoading(false);
    } catch (error) {
      console.log('🚀 ~ onSubmit ~ error:', error);
      handleClose(data.teamMembers, true);
    }
  };

  const addTeamMember = () => {
    append({ email: '', role: '' });
  };

  //hooks

  useEffect(() => {
    addTeamMember();
  }, [mode === 'member-invite']);

  useEffect(() => {
    remove(1);
  }, [mode === 'member-update']);

  useEffect(() => {
    if (isSaveChanges) {
      handleSubmit(onSubmit)();
    }
  }, [isSaveChanges]);

  return (
    <CommonModal
      title={
        mode === 'member-invite' ? 'Invite Team Member' : 'Edit Team Member'
      }
      handleClose={() => handleClose()}
      secondaryBtnOnClick={handleClose}
      size={'max-w-[600px]'}
      primaryBtnText={
        mode === 'member-invite' ? t('Common.Invite') : t('Common.Save')
      }
      primaryBtnLoading={!isSaveChanges ? isLoading : false}
      primaryBtnDisabled={!isValid || isLoading}
      primaryBtnOnClick={handleSubmit(onSubmit)}
      secondaryBtnText="Cancel"
      secondaryBtnLoading={isSaveChanges ? isLoading : false}
    >
      <div className="px-6 py-6 space-y-3">
        <div className="space-y-5">
          {fields.map((fieldItem, index) => (
            <div key={fieldItem.id} className="flex gap-3">
              <Controller
                name={`teamMembers.${index}.email`}
                control={control}
                render={({ field, fieldState }) => (
                  <InputText
                    label={t('Common.Email_address')}
                    labelClassName="block mb-1.5"
                    inputName={field.name}
                    placeholder={t('Common.EmailPlaceHolder')}
                    value={field.value}
                    onChangeFunc={(e) => field.onChange(e.target.value)}
                    onBlur={field.onBlur}
                    errorText={fieldState.error?.message}
                    required
                    parentClassName="flex-1"
                    disabled={mode === 'member-update'}
                  />
                )}
              />

              <Controller
                name={`teamMembers.${index}.role`}
                control={control}
                render={({ field, fieldState }) => (
                  <SelectBox
                    name="role"
                    label={t('Organization.Role')}
                    labelClassName="form_label block mb-1.5"
                    placeholder={t('Organization.Select_Role')}
                    options={userRoles}
                    value={userRoles.find((item) => item.value === field.value)}
                    onChangeFunc={(item: any) => field.onChange(item?.value)}
                    onBlur={field.onBlur}
                    errorText={fieldState.error?.message ? true : false}
                    parentClassName="flex-1"
                    required
                  />
                )}
              />

              {mode === 'member-invite' && (
                <div className="text-gray400 flex items-center justify-center mt-[22px] !h-[32px] !w-[32px]">
                  <TooltipCmp message="Delete" childrenClassName="!flex">
                    <Trash01
                      className={`w-5 h-5 text-gray400 ${
                        index === 0 ? 'cursor-not-allowed' : 'cursor-pointer'
                      }`}
                      onClick={() => index >= 1 && remove(index)}
                    />
                  </TooltipCmp>
                </div>
              )}
            </div>
          ))}
        </div>
        {mode === 'member-invite' && (
          <ButtonCmp
            onClick={addTeamMember}
            className="btn-link-custom"
            icon={<Plus className="w-4 h-4" />}
          >
            {t('Common.Add_another')}
          </ButtonCmp>
        )}
      </div>
    </CommonModal>
  );
};

export default memo(InviteTeamMember);
