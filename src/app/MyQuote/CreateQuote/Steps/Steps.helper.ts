import { useAppDispatch } from 'src/redux/hooks';

import { QUOTE_KEYS } from '../createQuote.const';
import { setCreateQuoteStep } from '../CreateQuote.slice';

export const useSaveAndNextStep = () => {
  const dispatch = useAppDispatch();

  const onSaveNext = (data: any, currentStep: string) => {
    switch (currentStep) {
      case QUOTE_KEYS.QUOTE_DETAILS:
        console.log('data', data);
        dispatch(setCreateQuoteStep(QUOTE_KEYS.SHIPPER_CONSIGNEE_DETAILS));
        break;
    }
  };

  return onSaveNext;
};

export function createAddressPayload<T extends Record<string, any>>(
  source: T,
  keyMap: Record<string, keyof T | string>
): Record<string, any> {
  return Object.entries(keyMap).reduce((acc, [targetKey, sourceKey]) => {
    acc[targetKey] = source?.[sourceKey as keyof T] ?? null;

    return acc;
  }, {} as Record<string, any>);
}
