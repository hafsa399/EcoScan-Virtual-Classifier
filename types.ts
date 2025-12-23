export enum WasteColor {
  GREEN = 'Green',
  YELLOW = 'Yellow',
  RED = 'Red',
  BROWN = 'Brown'
}

export interface ClassificationResult {
  itemName: string;
  category: string;
  flagColor: WasteColor;
  disposalInstructions: string;
  confidence: number;
  reasoning: string;
}

export interface AnalysisState {
  status: 'idle' | 'analyzing' | 'complete' | 'error';
  image: string | null;
  result: ClassificationResult[] | null;
  errorMessage: string | null;
}
