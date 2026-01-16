import { InfoCircle } from '@untitled-ui/icons-react/build/cjs';
import React, { useState } from 'react';
import CheckBox from 'src/components/CheckBox';
import CommonModal from 'src/components/CommonModal';
import InputText from 'src/components/InputText/InputText';
import PhoneInput from 'src/components/PhoneInput/PhoneInput';
import Radio from 'src/components/Radio/Radio';
import SelectBox from 'src/components/SelectBox/SelectBox';
import TooltipCmp from 'src/components/TooltipCmp';

interface StepShipmentDetailsProps {
  onNext?: (handleSubmit: any) => void;
  quoteFormData?: any;
  setQuoteFormData?: (data: any) => void;
  headerBtnFunction?: any;
}

// Static data for design purposes
const vehicleTypeOptions = [
  { value: 'V', label: 'Dry Van' },
  { value: 'R', label: 'Reefer' },
  { value: 'F', label: 'Flatbed' },
  { value: 'PF', label: 'Power Only Flatbed' },
  { value: 'SD', label: 'Step Deck' },
  { value: 'DD', label: 'Double Drop' },
];

const commoditiesList = [
  { value: 'electronics', label: 'Electronics' },
  { value: 'furniture', label: 'Furniture' },
  { value: 'machinery', label: 'Machinery' },
  { value: 'automotive', label: 'Automotive Parts' },
  { value: 'textiles', label: 'Textiles' },
];

const currencyOptions = [
  { value: 'CAD', label: 'CAD' },
  { value: 'USD', label: 'USD' },
];

const inbondTypeList = [
  { value: 'IT', name: 'IT (Immediate Transportation)' },
  { value: 'TE', name: 'T&E (Transportation & Exportation)' },
];

const inbondContactMethodList = [
  { value: 'phone-number', name: 'Phone' },
  { value: 'email-address', name: 'Email' },
  { value: 'fax-number', name: 'Fax' },
];

const dangerTypeList = [
  { value: 'limited', name: 'Limited Quantity' },
  { value: 'full', name: 'Full DG' },
];

const packagingGroupOptions = [
  { value: 'I', label: 'PG I' },
  { value: 'II', label: 'PG II' },
  { value: 'III', label: 'PG III' },
];

const additionalServices = [
  { id: 1, name: 'in-bond', label: 'In-Bond' },
  { id: 2, name: 'dangerous_goods', label: 'Dangerous Goods' },
  { id: 3, name: 'load_insurance', label: 'Load Insurance' },
  { id: 4, name: 'appointment', label: 'Appointment Required' },
  { id: 5, name: 'liftgate', label: 'Liftgate Service' },
  { id: 6, name: 'inside_delivery', label: 'Inside Delivery' },
];

const StepShipmentDetails: React.FC<StepShipmentDetailsProps> = () => {
  const [selectedPrimaryEquipment, setSelectedPrimaryEquipment] = useState('V');
  const [selectedAlternateEquipment, setSelectedAlternateEquipment] = useState<
    string[]
  >([]);
  const [selectedServices, setSelectedServices] = useState<number[]>([]);
  const [commodity, setCommodity] = useState('');
  const [commercialValue, setCommercialValue] = useState('');
  const [insuranceCurrency, setInsuranceCurrency] = useState('CAD');

  // Modal states
  const [isInbondModalOpen, setIsInbondModalOpen] = useState(false);
  const [isDangerousGoodsModalOpen, setIsDangerousGoodsModalOpen] =
    useState(false);
  const [isLoadInsuranceModalOpen, setIsLoadInsuranceModalOpen] =
    useState(false);
  const [isAdditionalServiceInfoModal, setIsAdditionalServiceInfoModal] =
    useState(false);

  // In-bond form states
  const [inbondType, setInbondType] = useState('IT');
  const [inbondName, setInbondName] = useState('');
  const [inbondAddress, setInbondAddress] = useState('');
  const [inbondContactMethod, setInbondContactMethod] =
    useState('phone-number');
  const [inbondContactValue, setInbondContactValue] = useState('');

  // Dangerous goods states
  const [dangerType, setDangerType] = useState('limited');
  const [unitedNationsNumber, setUnitedNationsNumber] = useState('');
  const [packagingGroup, setPackagingGroup] = useState('I');
  const [goodsClass, setGoodsClass] = useState('');
  const [description, setDescription] = useState('');
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactNumber, setEmergencyContactNumber] = useState('');
  const [emergencyContactExt, setEmergencyContactExt] = useState('');
  const [emergencyEapnbr, setEmergencyEapnbr] = useState('1-888-CAN-UTEC');

  // Load insurance states
  const [loadInsuranceValue, setLoadInsuranceValue] = useState('');
  const [loadInsuranceCommodity, setLoadInsuranceCommodity] = useState('');
  const [loadInsuranceCurrency, setLoadInsuranceCurrency] = useState('CAD');

  const handleServiceChange = (e: any) => {
    const { value, checked, name } = e.target;
    const serviceId = parseInt(value);

    if (checked) {
      setSelectedServices((old) => [...old, serviceId]);

      // Open respective modal
      if (name === 'in-bond') {
        setTimeout(() => setIsInbondModalOpen(true), 0);
      } else if (name === 'dangerous_goods') {
        setTimeout(() => setIsDangerousGoodsModalOpen(true), 0);
      } else if (name === 'load_insurance') {
        setTimeout(() => setIsLoadInsuranceModalOpen(true), 0);
      }
    } else {
      setSelectedServices((old) => old.filter((item) => item !== serviceId));
    }
  };

  const handleCloseInbondModal = () => {
    setIsInbondModalOpen(false);
    // Uncheck the checkbox
    const checkbox = document.querySelector<HTMLInputElement>(
      'input[name="in-bond"]'
    );
    if (checkbox) checkbox.checked = false;
    setSelectedServices((old) => old.filter((id) => id !== 1));
  };

  const handleCloseDangerousGoodsModal = () => {
    setIsDangerousGoodsModalOpen(false);
    const checkbox = document.querySelector<HTMLInputElement>(
      'input[name="dangerous_goods"]'
    );
    if (checkbox) checkbox.checked = false;
    setSelectedServices((old) => old.filter((id) => id !== 2));
  };

  const handleCloseLoadInsuranceModal = () => {
    setIsLoadInsuranceModalOpen(false);
    const checkbox = document.querySelector<HTMLInputElement>(
      'input[name="load_insurance"]'
    );
    if (checkbox) checkbox.checked = false;
    setSelectedServices((old) => old.filter((id) => id !== 3));
  };

  return (
    <>
      {/* Primary Equipment Type */}
      <div className="">
        <div className="stepper-content-container">
          <div className="stepper-lable-wrap flex">
            <label className="stepper-label-common">
              Primary Equipment Type
              <span className="text-red-600 ml-[2px] leading-4 text-xs">*</span>
            </label>
          </div>
          <div className="flex-1 space-y-3">
            <SelectBox
              required
              name="primaryEquipmentType"
              placeholder="Select equipment type"
              label=""
              labelClassName="form_label mb-1.5 block"
              options={vehicleTypeOptions}
              value={vehicleTypeOptions.find(
                (item: any) => selectedPrimaryEquipment === item.value
              )}
              isMultipleSelection={false}
              onChangeFunc={(event: any) => {
                setSelectedPrimaryEquipment(event?.value);
                // Remove from alternate if selected as primary
                setSelectedAlternateEquipment((old) =>
                  old.filter((val) => val !== event?.value)
                );
              }}
            />
          </div>
        </div>
      </div>

      {/* Alternate Equipment Type */}
      <div className="border-t border-utilityGray200">
        <div className="stepper-content-container">
          <div className="stepper-lable-wrap flex">
            <label className="stepper-label-common">
              Alternate Equipment Type
            </label>
          </div>
          <div className="flex-1 rounded-lg border border-utilityGray200 bg-white p-1.5 flex flex-wrap">
            {vehicleTypeOptions
              .filter(
                (vehicleType: any) =>
                  vehicleType.value !== selectedPrimaryEquipment
              )
              .map((vehicleType: any, index: number) => (
                <div
                  className="w-1/3 p-1.5 flex items-center"
                  key={`equipment_type_${index}`}
                >
                  <CheckBox
                    id={`${vehicleType.value}`}
                    name={vehicleType.label}
                    checked={selectedAlternateEquipment.includes(
                      vehicleType.value
                    )}
                    parentClassName="!w-3.5 !h-3.5"
                    value={vehicleType.value}
                    onChangeFunc={(e: any) => {
                      if (e.target.checked) {
                        setSelectedAlternateEquipment((old) => [
                          ...old,
                          e.target.value,
                        ]);
                      } else {
                        setSelectedAlternateEquipment((old) =>
                          old.filter((item) => item !== e.target.value)
                        );
                      }
                    }}
                  />
                  <label
                    htmlFor={`${vehicleType.value}`}
                    className="text-textSecondary text-xs font-medium pl-1.5 cursor-pointer"
                  >
                    {vehicleType.label}
                  </label>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Other Additional Services */}
      <div className="border-t border-utilityGray200">
        <div className="stepper-content-container">
          <div className="stepper-lable-wrap flex">
            <label className="stepper-label-common flex items-center gap-x-1">
              Other Additional Services
              <div
                className="cursor-pointer"
                onClick={() => setIsAdditionalServiceInfoModal(true)}
              >
                <InfoCircle className="h-3.5 w-3.5 cursor-pointer text-primary" />
              </div>
            </label>
          </div>
          <div className="flex-1 rounded-lg border border-utilityGray200 bg-white p-1.5 flex flex-wrap">
            {additionalServices.map((service, index) => (
              <div
                className="w-1/3 p-1.5 flex items-center"
                key={`service_${index}`}
              >
                <CheckBox
                  id={`service_${service.id}`}
                  name={service.name}
                  checked={selectedServices.includes(service.id)}
                  parentClassName="!w-3.5 !h-3.5"
                  value={service.id}
                  onChangeFunc={handleServiceChange}
                />
                <label
                  htmlFor={`service_${service.id}`}
                  className="text-textSecondary text-xs font-medium pl-1.5 cursor-pointer"
                >
                  {service.label}
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Load Insurance */}
      <div className="border-t border-utilityGray200">
        <div className="stepper-content-container">
          <div className="stepper-lable-wrap flex">
            <label className="stepper-label-common">Load Insurance</label>
          </div>
          <div className="flex-1 flex-wrap flex gap-x-2">
            <SelectBox
              parentClassName="flex-1"
              options={commoditiesList}
              value={commoditiesList.find(
                (option) => option.value === commodity
              )}
              onChangeFunc={(selectedOption: any) => {
                setCommodity(selectedOption?.value || '');
              }}
              placeholder="Select commodity"
              menuPlaceOption="top"
            />
            <InputText
              parentClassName="flex-1"
              value={commercialValue}
              onChangeFunc={(e: any) => setCommercialValue(e.target.value)}
              placeholder="Enter commercial value"
            />

            <SelectBox
              options={currencyOptions}
              value={currencyOptions.find(
                (option) => option.value === insuranceCurrency
              )}
              onChangeFunc={(selectedOption: any) =>
                setInsuranceCurrency(selectedOption?.value || 'CAD')
              }
              parentClassName="min-w-[80px]"
            />
          </div>
        </div>
      </div>

      {/* In-Bond Modal */}
      {isInbondModalOpen && (
        <CommonModal
          title="In-Bond Details"
          handleClose={handleCloseInbondModal}
          size="max-w-[550px] overflow-unset"
          secondaryBtnText="Cancel"
          primaryBtnText="Save Changes"
          primaryBtnOnClick={() => setIsInbondModalOpen(false)}
          secondaryBtnOnClick={handleCloseInbondModal}
        >
          <div className="px-4 py-4">
            <div className="flex sm:flex-row flex-col flex-wrap gap-5 mb-5">
              {inbondTypeList.map((val: any, i) => (
                <div className="flex gap-2" key={`inbond_${i}`}>
                  <Radio
                    id={`inbond_${i}`}
                    onChangeFunc={(e: any) => setInbondType(e.target.value)}
                    inputName="inbondName"
                    value={val.value}
                    checked={inbondType === val.value}
                  />
                  <label
                    htmlFor={`inbond_${i}`}
                    className="text-textSecondary text-xs cursor-pointer font-medium"
                  >
                    {val.name}
                  </label>
                </div>
              ))}
            </div>
            <div className="w-full mb-4">
              <InputText
                inputName="inbondName"
                required
                placeholder="Enter warehouse or carrier name"
                label="Warehouse/Carrier to cancel US Bond"
                labelClassName="block mb-1.5 form_label"
                value={inbondName}
                onChangeFunc={(e) => setInbondName(e.target.value)}
              />
            </div>
            <div className="w-full mb-4">
              <InputText
                inputName="inbondAddress"
                placeholder="Enter address"
                required
                label="Address"
                labelClassName="block mb-1.5 form_label"
                value={inbondAddress}
                onChangeFunc={(e) => setInbondAddress(e.target.value)}
              />
            </div>
            <div className="w-full mb-5">
              {inbondContactMethod === 'phone-number' ? (
                <PhoneInput
                  onNumberChange={(
                    country: any,
                    phone: string,
                    code: string
                  ) => {
                    setInbondContactValue(`+${code}${phone}`);
                  }}
                  name="phone"
                  label="Phone"
                  required
                  value={inbondContactValue}
                  dropdownDelayClassname="!bottom-full !top-auto !mb-1 !mt-0"
                  errors={null}
                />
              ) : (
                <InputText
                  inputName="inbondContactValue"
                  placeholder={
                    inbondContactMethod === 'email-address'
                      ? 'Enter email address'
                      : 'Enter fax number'
                  }
                  required
                  label={
                    inbondContactMethod === 'email-address' ? 'Email' : 'Fax'
                  }
                  labelClassName="block mb-1.5 form_label"
                  value={inbondContactValue}
                  onChangeFunc={(e) => setInbondContactValue(e.target.value)}
                />
              )}
            </div>
            <div className="flex sm:flex-row flex-col flex-wrap gap-5">
              {inbondContactMethodList.map((val: any, i) => (
                <div className="flex gap-2" key={`inbond_contact_${i}`}>
                  <Radio
                    id={`inbond_contact_${i}`}
                    onChangeFunc={(e: any) => {
                      setInbondContactMethod(e.target.value);
                      setInbondContactValue('');
                    }}
                    inputName="contactMethod"
                    value={val.value}
                    checked={inbondContactMethod === val.value}
                  />
                  <label
                    htmlFor={`inbond_contact_${i}`}
                    className="text-textSecondary text-xs cursor-pointer font-medium uppercase"
                  >
                    {val.name}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </CommonModal>
      )}

      {/* Dangerous Goods Modal */}
      {isDangerousGoodsModalOpen && (
        <CommonModal
          title="Dangerous Goods"
          handleClose={handleCloseDangerousGoodsModal}
          size="max-w-[550px] overflow-unset"
          secondaryBtnText="Cancel"
          primaryBtnText="Save Changes"
          primaryBtnOnClick={() => setIsDangerousGoodsModalOpen(false)}
          secondaryBtnOnClick={handleCloseDangerousGoodsModal}
        >
          <div className="px-4 py-4 flex flex-col">
            <p className="text-grayLight600 font-normal text-[12px] leading-[18px] mb-5">
              Please provide the Dangerous Goods details, as these details will
              show up on the BOL. Failure to enter this data may result in
              delayed pickups.
            </p>
            <div className="flex sm:flex-row flex-col flex-wrap gap-3 mb-5">
              {dangerTypeList.map((val: any, i) => (
                <div className="flex gap-2" key={`danger_${i}`}>
                  <Radio
                    id={`danger_${i}`}
                    onChangeFunc={(e: any) => setDangerType(e.target.value)}
                    inputName="dangerType"
                    value={val.value}
                    checked={dangerType === val.value}
                  />
                  <label
                    htmlFor={`danger_${i}`}
                    className="text-textSecondary text-xs font-medium uppercase cursor-pointer"
                  >
                    {val.name}
                  </label>
                </div>
              ))}
            </div>
            <div className="grid sm:grid-cols-3 gap-2 mb-4">
              <InputText
                inputName="unitedNationsNumber"
                placeholder="UN0000"
                required
                label="UN #"
                labelClassName="block mb-1.5 form_label"
                value={unitedNationsNumber}
                onChangeFunc={(e) => setUnitedNationsNumber(e.target.value)}
              />
              <div className="content">
                <SelectBox
                  name="packagingGroup"
                  label="Packaging Group"
                  labelClassName="block mb-1.5 form_label"
                  options={packagingGroupOptions}
                  onChangeFunc={(event: any) => setPackagingGroup(event.value)}
                  value={packagingGroupOptions.find(
                    (val) => val.value === packagingGroup
                  )}
                />
              </div>
              <InputText
                inputType="number"
                inputName="goodsClass"
                placeholder="Enter class"
                label="Class"
                required
                labelClassName="block mb-1.5 form_label"
                value={goodsClass}
                onChangeFunc={(e) => setGoodsClass(e.target.value)}
              />
            </div>
            <div className="w-full mb-4">
              <InputText
                inputName="description"
                placeholder="Enter technical name or description"
                label="Technical Name or Description"
                required
                labelClassName="block mb-1.5 form_label"
                value={description}
                onChangeFunc={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="w-full mb-4">
              <InputText
                inputName="emergencyContactName"
                placeholder="Enter 24-hr emergency contact name"
                label="24-hr Emergency Contact Name"
                required
                labelClassName="block mb-1.5 form_label"
                value={emergencyContactName}
                onChangeFunc={(e) => setEmergencyContactName(e.target.value)}
              />
            </div>
            <div className="grid lg:grid-cols-2 grid-col-1 gap-2 mb-4">
              <div className="md:flex flex-col">
                <PhoneInput
                  label
                  required
                  onNumberChange={(
                    country: any,
                    phone: string,
                    code: string
                  ) => {
                    setEmergencyContactNumber(`+${code}${phone}`);
                  }}
                  name="phone"
                  value={emergencyContactNumber}
                  dropdownDelayClassname="!bottom-full !top-auto !mb-1 !mt-0"
                  errors={null}
                />
              </div>
              <InputText
                inputName="emergencyContactExt"
                placeholder="Enter extension"
                inputType="number"
                label="Ext"
                labelClassName="block mb-1.5 form_label"
                value={emergencyContactExt}
                onChangeFunc={(e) => setEmergencyContactExt(e.target.value)}
              />
            </div>
            <InputText
              inputName="emergencyEapnbr"
              placeholder="Enter emergency EAPNBR"
              label="Emergency EAPNBR"
              labelWrapClass="!justify-start gap-x-1.5 mb-1.5"
              labelIconRight={
                <TooltipCmp
                  message="Emergency Assistance Plan Number for 24/7 incident response"
                  parentClassName="max-w-[269px]"
                >
                  <InfoCircle className="h-3.5 w-3.5 cursor-pointer text-primary" />
                </TooltipCmp>
              }
              required
              labelClassName="block mb-0 form_label"
              value={emergencyEapnbr}
              onChangeFunc={(e) => setEmergencyEapnbr(e.target.value)}
            />
          </div>
        </CommonModal>
      )}

      {/* Load Insurance Modal */}
      {isLoadInsuranceModalOpen && (
        <CommonModal
          title="Load Insurance"
          handleClose={handleCloseLoadInsuranceModal}
          size="max-w-[450px]"
          secondaryBtnText="Cancel"
          primaryBtnText="Save Changes"
          primaryBtnOnClick={() => setIsLoadInsuranceModalOpen(false)}
          secondaryBtnOnClick={handleCloseLoadInsuranceModal}
        >
          <div className="p-5">
            <div className="rounded-xl border border-utilityGray200 bg-gray50 p-4 flex gap-2.5 flex-col">
              <InputText
                parentClassName="flex-1"
                label="Commercial Value"
                labelIconRight={
                  <div className="flex gap-2">
                    <Radio
                      id="load_insurance_currency_cad"
                      onChangeFunc={(e: any) => {
                        if (e.target.checked) setLoadInsuranceCurrency('CAD');
                      }}
                      inputName="load_insurance_currency"
                      value="CAD"
                      checked={loadInsuranceCurrency === 'CAD'}
                    />
                    <label
                      htmlFor="load_insurance_currency_cad"
                      className="text-textSecondary text-xs font-medium uppercase cursor-pointer"
                    >
                      CAD
                    </label>
                    <Radio
                      id="load_insurance_currency_usd"
                      onChangeFunc={(e: any) => {
                        if (e.target.checked) setLoadInsuranceCurrency('USD');
                      }}
                      inputName="load_insurance_currency"
                      value="USD"
                      checked={loadInsuranceCurrency === 'USD'}
                    />
                    <label
                      htmlFor="load_insurance_currency_usd"
                      className="text-textSecondary text-xs font-medium uppercase cursor-pointer"
                    >
                      USD
                    </label>
                  </div>
                }
                labelClassName="block mb-1.5"
                inputType="number"
                inputName="loadInsuranceValue"
                required
                placeholder="Enter commercial value"
                value={loadInsuranceValue}
                onChangeFunc={(e) => setLoadInsuranceValue(e.target.value)}
              />

              <InputText
                parentClassName="flex-1"
                label="Commodity"
                labelClassName="block mb-1.5"
                inputType="text"
                inputName="commodity"
                required
                placeholder="Enter commodity"
                value={loadInsuranceCommodity}
                onChangeFunc={(e) => setLoadInsuranceCommodity(e.target.value)}
              />
            </div>
          </div>
        </CommonModal>
      )}

      {/* Additional Service Info Modal */}
      {isAdditionalServiceInfoModal && (
        <CommonModal
          title="Other Additional Services"
          handleClose={() => setIsAdditionalServiceInfoModal(false)}
          size="max-w-[600px]"
          primaryBtnText="Close"
          primaryBtnOnClick={() => setIsAdditionalServiceInfoModal(false)}
        >
          <div className="p-5">
            <div className="space-y-4">
              {additionalServices.map((service) => (
                <div
                  key={service.id}
                  className="border-b border-utilityGray200 pb-3 last:border-b-0"
                >
                  <h4 className="text-sm font-semibold text-textPrimary mb-1">
                    {service.label}
                  </h4>
                  <p className="text-xs text-textSecondary">
                    Information about {service.label.toLowerCase()} service
                    requirements and details.
                  </p>
                </div>
              ))}
            </div>
          </div>
        </CommonModal>
      )}
    </>
  );
};

export default StepShipmentDetails;
