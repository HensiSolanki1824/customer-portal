export interface ISteps {
  name: string;
  step: number;
}
export interface IStepBar {
  steps: ISteps[];
  activeStep: number;
  stepsParentClass?: string;
  stepClass?: string;
  variant?: 'full' | 'progressOnly';
}
