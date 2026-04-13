// SBTI 人格测试 - 类型定义

// 选项
export interface Option {
  label: string;
  value: number;
}

// 普通题目
export interface Question {
  id: string;
  dim: string;
  text: string;
  options: Option[];
}

// 特殊题目
export interface SpecialQuestion {
  id: string;
  special: true;
  kind: string;
  text: string;
  options: Option[];
}

// 维度元数据
export interface DimensionMeta {
  name: string;
  model: string;
}

// 人格类型
export interface PersonalityType {
  code: string;
  cn: string;
  intro: string;
  desc: string;
}

// 标准人格模板（用于匹配）
export interface NormalType {
  code: string;
  pattern: string;
}

// 匹配结果项
export interface RankedResult extends PersonalityType {
  pattern: string;
  distance: number;
  exact: number;
  similarity: number;
}

// 维度档位
export type Level = 'L' | 'M' | 'H';

// 答案记录
export type Answers = Record<string, number>;

// 维度分数
export type RawScores = Record<string, number>;

// 维度档位
export type Levels = Record<string, Level>;

// 计算结果
export interface ComputeResult {
  rawScores: RawScores;
  levels: Levels;
  ranked: RankedResult[];
  bestNormal: RankedResult;
  finalType: PersonalityType;
  modeKicker: string;
  badge: string;
  sub: string;
  special: boolean;
  secondaryType: RankedResult | null;
  funNote: string;
}
