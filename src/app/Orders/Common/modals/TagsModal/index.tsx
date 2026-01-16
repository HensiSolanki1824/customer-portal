import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import CommonModal from 'src/components/CommonModal';
import SelectBox from 'src/components/SelectBox/SelectBox';
import { logError } from 'src/services/LoggingService';
import { addTagToOrder } from 'src/services/OrderService';
import * as Yup from 'yup';

interface IProps {
  tagList: any;
  handleClose: () => void;
  masterOrderId: number;
  setOrderTags: (tags: any) => void;
  orderTags: any;
}

const schema = Yup.object().shape({
  tag: Yup.array()
    .min(1, 'Tag field is required')
    .required('Tag field is required'),
});

const TagsModal = ({
  tagList,
  handleClose,
  masterOrderId,
  setOrderTags,
  orderTags,
}: IProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const { t } = useTranslation();
  const { control, handleSubmit } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      tag: orderTags?.map((tag: any) => tag?.id),
    },
  });

  const onSubmit = (data: any) => {
    setIsLoading(true);

    addTagToOrder({
      masterOrderId,
      tagIds: data.tag,
    })
      .then((response) => {
        if (response?.data) {
          setOrderTags(response.data);
          handleClose();
        }
      })
      .catch(async (err: any) => {
        await logError(err, {
          errorMessage: err?.message || 'Error while adding tag to order',
          errorLocation: 'TagsModal: onSubmit',
          storeInDatabase: true,
          logToConsole: true,
        });
      })
      .finally(() => setIsLoading(false));
  };

  return (
    <CommonModal
      title={t('Orders.Select_Tag')}
      primaryBtnOnClick={handleSubmit(onSubmit)}
      primaryBtnText={t('Orders.Add_Tag')}
      secondaryBtnOnClick={handleClose}
      secondaryBtnText={t('Common.Close')}
      handleClose={handleClose}
      primaryBtnLoading={isLoading}
      primaryBtnDisabled={isLoading}
    >
      <div className="p-5">
        <Controller
          name="tag"
          control={control}
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <SelectBox
              options={tagList}
              placeholder={t('Orders.Select_tag')}
              onChangeFunc={(event: any) => {
                const newValue = event.map((e: any) => e.value);

                onChange(newValue ?? []);
              }}
              value={
                value
                  ? tagList?.filter((tag: any) => value?.includes(tag?.value))
                  : []
              }
              errorText={error?.message ?? ''}
              isMultipleSelection={true}
              // isShowErrorMsg={false}
              isSearchable={true}
            />
          )}
        />
      </div>
    </CommonModal>
  );
};

export default TagsModal;
