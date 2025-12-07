export enum ElementCategory {
  Nonmetal = '非金属',
  NobleGas = '稀有气体',
  AlkaliMetal = '碱金属',
  AlkalineEarthMetal = '碱土金属',
  Metalloid = '类金属',
  Halogen = '卤素',
  Metal = '后过渡金属',
  TransitionMetal = '过渡金属',
  Lanthanide = '镧系元素',
  Actinide = '锕系元素'
}

export interface ElementData {
  number: number;
  symbol: string;
  name: string;
  category: ElementCategory;
  atomicMass: number;
  cpkColor: string; // Hex color standard for chemistry
}

export interface AtomInstance {
  id: string;
  element: ElementData;
  x: number; // For visual randomness in the flask
  y: number;
  delay: number; // Animation delay
}

export interface ReactionResult {
  success: boolean;
  compoundName?: string;
  formula?: string;
  description: string;
  equation?: string;
  hazards?: string[];
  type?: 'synthesis' | 'decomposition' | 'combustion' | 'other' | 'none';
}