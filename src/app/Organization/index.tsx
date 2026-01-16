import { Building06, Plus } from '@untitled-ui/icons-react/build/cjs';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import ButtonCmp from 'src/components/ButtonCmp';
import PageSectionLayout from 'src/components/PageSectionLayout';
import Header from 'src/components/PageSectionLayout/Header/Header';

import OrganizationMembers from './OrganizationMembers';

const Organization = () => {
  //constants
  const { t } = useTranslation();
  const organizationMembersRef = useRef<any>(null);

  const handleInviteClick = () => {
    organizationMembersRef.current?.handleInviteTeamMember();
  };

  return (
    <PageSectionLayout
      header={
        <Header
          title={t('Organization.Organization')}
          Icon={Building06}
          isShowNotificationBox
          leftClassName="!w-auto"
          rightClassName="!w-auto"
          rightSideContent={
            <>
              <ButtonCmp
                type="button"
                className="btn-outline-primary"
                onClick={handleInviteClick}
              >
                <div className="flex items-center gap-1">
                  <Plus className="text-primary w-4 h-4" />
                  {t('Organization.Invite_Team_Member')}
                </div>
              </ButtonCmp>
            </>
          }
        />
      }
    >
      <OrganizationMembers ref={organizationMembersRef} />
    </PageSectionLayout>
  );
};
export default Organization;
