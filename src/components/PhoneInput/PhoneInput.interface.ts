import { CountryCode } from 'libphonenumber-js';

export type ISelectedNumber = {
  code: string;
  number: string;
  image: any; // TODO
  name?: string;
  country: CountryCode;
};

export type INumberList = {
  code: string;
  image: any; // TODO
  name: string;
  country: CountryCode;
};
