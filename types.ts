export enum ModuleId {
  INTRO = 'intro',
  EMBEDDING = 'embedding',
  POS_ENCODING = 'pos_encoding',
  ATTENTION = 'attention',
  FEED_FORWARD = 'feed_forward',
  ADD_NORM = 'add_norm',
}

export interface ModuleData {
  id: ModuleId;
  title: string;
  description: string;
}

// Simple Matrix type for visualizations
// Rows x Cols
export type Matrix = number[][];

export interface StepInfo {
  title: string;
  description: string;
  latex?: string;
  code?: string;
}
