export type ValidatedRow<T> = {
  rowNumber: number;
  summary: string;
  errors: string[];
  resolved: T | null;
};
