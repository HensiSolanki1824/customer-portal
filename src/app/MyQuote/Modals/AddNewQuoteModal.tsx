import {
  LayersThree02,
  MarkerPin04,
  Package,
  PackageCheck,
  PackagePlus,
  Truck02,
  User01,
} from '@untitled-ui/icons-react/build/cjs';
import moment from 'moment';
import React, { useState } from 'react';
import CommonModal from 'src/components/CommonModal';
import DateSelect from 'src/components/DateSelect/DateSelect';
import SelectBox from 'src/components/SelectBox/SelectBox';
import TabButton from 'src/components/TabButton';
import { DATE_FORMAT, QUOTE_CLASSIFICATION } from 'src/constants/common';

interface AddNewQuoteModalProps {
  handleClose: () => void;
  classification?: string;
}

const AddNewQuoteModal = ({
  handleClose,
  classification = QUOTE_CLASSIFICATION.LTL,
}: AddNewQuoteModalProps) => {
  const [activeTab, setActiveTab] = useState('quote-details');
  const [formData, setFormData] = useState({
    serviceType: null,
    urgency: null,
    pickupDate: '',
    targetDeliveryDate: '',
    pickupSensitivity: null,
    deliverySensitivity: null,
    timeOfDay: null,
  });

  const QUOTE_DETAIL_TABS = [
    {
      value: 'quote-details',
      name: 'Add Quote Details',
      icon: <PackagePlus className="vertical-tab-icon-sm" />,
      permission: [QUOTE_CLASSIFICATION.LTL, QUOTE_CLASSIFICATION.FTL],
    },
    {
      value: 'shipper-consignee',
      name: 'Shipper & Consignee',
      icon: <MarkerPin04 className="vertical-tab-icon-sm" />,
      permission: [QUOTE_CLASSIFICATION.LTL, QUOTE_CLASSIFICATION.FTL],
    },
    {
      value: 'dimensions',
      name: 'Add Dimensions',
      icon: <LayersThree02 className="vertical-tab-icon-sm" />,
      permission: [QUOTE_CLASSIFICATION.LTL],
    },
    {
      value: 'shipment-details',
      name: 'Set Shipment Details',
      icon: <Truck02 className="vertical-tab-icon-sm" />,
      permission: [QUOTE_CLASSIFICATION.LTL, QUOTE_CLASSIFICATION.FTL],
    },
  ];

  const serviceTypeOptions = [
    { label: 'LTL', value: 'LTL' },
    { label: 'FTL', value: 'FTL' },
  ];

  const urgencyOptions = [
    { label: 'Low', value: 'Low' },
    { label: 'Medium', value: 'Medium' },
    { label: 'High', value: 'High' },
  ];

  const sensitivityOptions = [
    { label: 'Flexible', value: 'Flexible' },
    { label: 'Standard', value: 'Standard' },
    { label: 'Strict', value: 'Strict' },
  ];

  const timeOfDayOptions = [
    { label: 'Today', value: 'Today' },
    { label: 'Tomorrow', value: 'Tomorrow' },
    { label: 'or Tomorrow', value: 'or Tomorrow' },
  ];

  const handleInputChange = (name: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleTabChange = (e: any) => {
    const tabValue = e.target.dataset.value;

    if (tabValue) {
      setActiveTab(tabValue);
    }
  };

  const getTabIndex = (tabValue: string) =>
    QUOTE_DETAIL_TABS.filter((tab) =>
      tab.permission.includes(classification)
    ).findIndex((tab) => tab.value === tabValue);

  const handleNext = () => {
    const filteredTabs = QUOTE_DETAIL_TABS.filter((tab) =>
      tab.permission.includes(classification)
    );
    const currentIndex = getTabIndex(activeTab);

    if (currentIndex < filteredTabs.length - 1) {
      setActiveTab(filteredTabs[currentIndex + 1].value);
    } else {
      // Handle form submission
      handleClose();
    }
  };

  const handleCancel = () => {
    handleClose();
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'quote-details':
        return (
          <div className="flex flex-col">
            <span className="text-[12px] font-medium text-grayLight900 leading-[18px] mb-1.5 block">
              Add Quote Details
            </span>
            <div className="p-3 rounded-lg border border-utilityGray200 bg-gray25 flex flex-col gap-x-2 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <SelectBox
                  name="serviceType"
                  label="Service Type"
                  labelClassName="block mb-1.5 form_label"
                  className="form_control"
                  options={serviceTypeOptions}
                  placeholder="Select"
                  value={formData.serviceType}
                  onChangeFunc={(event: any) =>
                    handleInputChange('serviceType', event)
                  }
                  required
                />
                <SelectBox
                  name="urgency"
                  label="Urgency"
                  labelClassName="block mb-1.5 form_label"
                  className="form_control"
                  options={urgencyOptions}
                  placeholder="Select"
                  value={formData.urgency}
                  onChangeFunc={(event: any) =>
                    handleInputChange('urgency', event)
                  }
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <DateSelect
                  inputName="pickupDate"
                  label="Pickup Date"
                  labelClassName="block form_label"
                  className="form_control"
                  placeholder={DATE_FORMAT}
                  dateFormat="dd/MM/yyyy"
                  minDate={moment().toDate()}
                  selected={
                    formData.pickupDate && moment(formData.pickupDate).isValid()
                      ? moment(formData.pickupDate).toDate()
                      : null
                  }
                  value={formData.pickupDate || ''}
                  onChangeFunc={(event: any) =>
                    handleInputChange('pickupDate', event.value)
                  }
                  parentClassName="w-full"
                  required
                />
                <div className="grid grid-cols-2 gap-2">
                  <SelectBox
                    name="pickupSensitivity"
                    label="Pickup Sensitivity"
                    labelClassName="block mb-1.5 form_label"
                    className="form_control"
                    options={sensitivityOptions}
                    placeholder="Select"
                    value={formData.pickupSensitivity}
                    onChangeFunc={(event: any) =>
                      handleInputChange('pickupSensitivity', event)
                    }
                    required
                  />
                  <SelectBox
                    name="timeOfDay"
                    label="Time of Day"
                    labelClassName="block mb-1.5 form_label"
                    className="form_control"
                    options={timeOfDayOptions}
                    placeholder="Select"
                    value={formData.timeOfDay}
                    onChangeFunc={(event: any) =>
                      handleInputChange('timeOfDay', event)
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <DateSelect
                  inputName="targetDeliveryDate"
                  label="Target Delivery Date"
                  labelClassName="block form_label"
                  className="form_control"
                  placeholder={DATE_FORMAT}
                  dateFormat="dd/MM/yyyy"
                  minDate={moment().toDate()}
                  selected={
                    formData.targetDeliveryDate &&
                    moment(formData.targetDeliveryDate).isValid()
                      ? moment(formData.targetDeliveryDate).toDate()
                      : null
                  }
                  value={formData.targetDeliveryDate || ''}
                  onChangeFunc={(event: any) =>
                    handleInputChange('targetDeliveryDate', event.value)
                  }
                  parentClassName="w-full"
                  required
                />
                <SelectBox
                  name="deliverySensitivity"
                  label="Delivery Sensitivity"
                  labelClassName="block mb-1.5 form_label"
                  className="form_control"
                  options={sensitivityOptions}
                  placeholder="Select"
                  value={formData.deliverySensitivity}
                  onChangeFunc={(event: any) =>
                    handleInputChange('deliverySensitivity', event)
                  }
                  required
                />
              </div>
            </div>
          </div>
        );

      case 'shipper-consignee':
        return (
          <div className="text-center py-8 text-grayLight600">
            <User01 className="w-12 h-12 mx-auto mb-3 text-grayLight400" />
            <p>Shipper & Consignee details will be configured here</p>
          </div>
        );

      case 'dimensions':
        return (
          <div className="text-center py-8 text-grayLight600">
            <PackageCheck className="w-12 h-12 mx-auto mb-3 text-grayLight400" />
            <p>Dimensions details will be configured here</p>
          </div>
        );

      case 'shipment-details':
        return (
          <div className="text-center py-8 text-grayLight600">
            <Package className="w-12 h-12 mx-auto mb-3 text-grayLight400" />
            <p>Shipment details will be configured here</p>
          </div>
        );

      default:
        return null;
    }
  };

  const filteredTabs = QUOTE_DETAIL_TABS.filter((e: any) =>
    e.permission.includes(classification)
  );
  const currentIndex = getTabIndex(activeTab);
  const isLastTab = currentIndex === filteredTabs.length - 1;

  return (
    <CommonModal
      title="Add New Quote"
      handleClose={handleCancel}
      size={' max-w-[1050px] h-[88vh] '}
      primaryBtnText={isLastTab ? 'Submit' : 'Next'}
      primaryBtnOnClick={handleNext}
      secondaryBtnText="Cancel"
      secondaryBtnOnClick={handleCancel}
      ModalWithSidebar={true}
      modalClassName="flex flex-col"
      ContentLeft={
        <>
          <TabButton
            activeClassName="tab-box-vertical-active"
            isModalTabVerticalSidebar={true}
            isVerticalBoxTab={true}
            tabArray={filteredTabs}
            isActive={activeTab}
            handleOnClick={handleTabChange}
          />
        </>
      }
    >
      <div className="flex flex-1 overflow-auto">
        <div className="flex-1 px-4 py-4 overflow-auto custom-scrollbar-v2 scrollbar-hide">
          {renderTabContent()}
        </div>
      </div>
    </CommonModal>
  );
};

export default AddNewQuoteModal;
