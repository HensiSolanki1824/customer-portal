export interface IStep {
  id: number;
  key: string;
  title: string;
  description: string;
  formTitile: string;
  formDescription: string;
  icon: any;
  component: any;
  headerBtn?: {
    text: string;
    icon?: any;
  };
}
