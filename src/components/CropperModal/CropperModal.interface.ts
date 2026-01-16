export type ICropType = 'Rounded' | 'Square' | 'Rectangular';
export interface IPops {
  imageUpload: any;
  imageUrl: any;
  setUpload: any;
  setCropData: any;
  isCropType?: boolean;
  defaultCropType?: ICropType;
  isLocation?: boolean;
}
