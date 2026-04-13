import type { Answers, ComputeResult, DimensionMeta, Level, Levels, RawScores, RankedResult } from '../data/types';
import { QUESTIONS, SPECIAL_QUESTIONS } from '../data/questions';
import { TYPE_LIBRARY, NORMAL_TYPES } from '../data/personalities';

// 维度元数据
export const DIMENSION_META: Record<string, DimensionMeta> = {
  S1: { name: 'S1 自尊自信', model: '自我模型' },
  S2: { name: 'S2 自我清晰度', model: '自我模型' },
  S3: { name: 'S3 核心价值', model: '自我模型' },
  E1: { name: 'E1 依恋安全感', model: '情感模型' },
  E2: { name: 'E2 情感投入度', model: '情感模型' },
  E3: { name: 'E3 边界与依赖', model: '情感模型' },
  A1: { name: 'A1 世界观倾向', model: '态度模型' },
  A2: { name: 'A2 规则与灵活度', model: '态度模型' },
  A3: { name: 'A3 人生意义感', model: '态度模型' },
  Ac1: { name: 'Ac1 动机导向', model: '行动驱力模型' },
  Ac2: { name: 'Ac2 决策风格', model: '行动驱力模型' },
  Ac3: { name: 'Ac3 执行模式', model: '行动驱力模型' },
  So1: { name: 'So1 社交主动性', model: '社交模型' },
  So2: { name: 'So2 人际边界感', model: '社交模型' },
  So3: { name: 'So3 表达与真实度', model: '社交模型' },
};

// 维度顺序（用于格式化指纹）
export const DIMENSION_ORDER = [
  'S1', 'S2', 'S3',
  'E1', 'E2', 'E3',
  'A1', 'A2', 'A3',
  'Ac1', 'Ac2', 'Ac3',
  'So1', 'So2', 'So3',
];

// 酒鬼触发问题ID
const DRUNK_TRIGGER_QUESTION_ID = 'drink_gate_q2';

// 模拟 JavaScript Math.round（0.5 向 +∞）
function jsMathRound(x: number): number {
  return Math.floor(x + 0.5);
}

// 分数转档位
function sumToLevel(score: number): Level {
  if (score <= 3) return 'L';
  if (score === 4) return 'M';
  return 'H';
}

// 档位转数字
function levelNum(level: Level): number {
  const map: Record<Level, number> = { L: 1, M: 2, H: 3 };
  return map[level];
}

// 解析模板字符串
function parsePattern(pattern: string): string[] {
  return pattern.replace(/-/g, '').split('');
}

// 检查是否触发酒鬼分支
function getDrunkTriggered(answers: Answers): boolean {
  return answers[DRUNK_TRIGGER_QUESTION_ID] === 2;
}

// 格式化用户 L/M/H 指纹
export function formatUserLmPattern(levels: Levels): string {
  const parts: string[] = [];
  for (let i = 0; i < 15; i += 3) {
    const chunk = DIMENSION_ORDER.slice(i, i + 3).map(d => levels[d]).join('');
    parts.push(chunk);
  }
  return parts.join('-');
}

// 打乱数组顺序（Fisher-Yates 算法）
export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// 打乱题目顺序（Fisher-Yates 算法）
export function shuffleQuestions<T>(items: T[]): T[] {
  return shuffleArray(items);
}

// 打乱题目选项顺序 - 每次刷新/返回首页时调用
export function shuffleQuestionOptions<T extends { options: unknown[] }>(questions: T[]): T[] {
  return questions.map(q => ({
    ...q,
    options: shuffleArray(q.options),
  }));
}

// 获取可见题目（处理酒鬼分支逻辑）
export function getVisibleQuestions<T extends { id: string }>(
  shuffled: T[],
  answers: Answers
): T[] {
  const visible = [...shuffled];
  const gateIdx = visible.findIndex(q => q.id === 'drink_gate_q1');
  if (gateIdx !== -1 && answers['drink_gate_q1'] === 3) {
    const gate2 = SPECIAL_QUESTIONS[1] as unknown as T;
    visible.splice(gateIdx + 1, 0, gate2);
  }
  return visible;
}

// 核心计算函数
export function computeResult(answers: Answers): ComputeResult {
  // 1. 计算原始分数
  const rawScores: RawScores = {};
  DIMENSION_ORDER.forEach(dim => {
    rawScores[dim] = 0;
  });

  // 累加常规题目分数
  QUESTIONS.forEach(q => {
    const value = answers[q.id];
    if (value !== undefined) {
      rawScores[q.dim] += value;
    }
  });

  // 2. 转换为档位
  const levels: Levels = {};
  DIMENSION_ORDER.forEach(dim => {
    levels[dim] = sumToLevel(rawScores[dim]);
  });

  // 3. 构建用户向量
  const userVector = DIMENSION_ORDER.map(d => levelNum(levels[d]));

  // 4. 与25种标准人格模板匹配
  const ranked: RankedResult[] = NORMAL_TYPES.map(t => {
    const vector = parsePattern(t.pattern).map(ch => levelNum(ch as Level));
    let distance = 0;
    let exact = 0;

    for (let i = 0; i < vector.length; i++) {
      const diff = Math.abs(userVector[i] - vector[i]);
      distance += diff;
      if (diff === 0) exact++;
    }

    const similarity = Math.max(0, jsMathRound((1 - distance / 30) * 100));
    const lib = TYPE_LIBRARY[t.code];

    return {
      ...t,
      ...lib,
      distance,
      exact,
      similarity,
    };
  });

  // 5. 排序：距离越小越好，精准命中越多越好，相似度越高越好
  ranked.sort((a, b) => {
    if (a.distance !== b.distance) return a.distance - b.distance;
    if (a.exact !== b.exact) return b.exact - a.exact;
    return b.similarity - a.similarity;
  });

  const bestNormal = ranked[0];
  const drunkTriggered = getDrunkTriggered(answers);

  // 6. 确定最终结果
  let modeKicker = '你的主类型';
  let badge = `匹配度 ${bestNormal.similarity}% · 精准命中 ${bestNormal.exact}/15 维`;
  let sub = '维度命中度较高，当前结果可视为你的第一人格画像。';
  let special = false;
  let secondaryType: RankedResult | null = null;

  let finalType;

  if (drunkTriggered) {
    // 酒鬼分支
    finalType = TYPE_LIBRARY['DRUNK'];
    secondaryType = { ...bestNormal };
    modeKicker = '隐藏人格已激活';
    badge = '匹配度 100% · 酒精异常因子已接管';
    sub = '乙醇亲和性过强，系统已直接跳过常规人格审判。';
    special = true;
  } else if (bestNormal.similarity < 60) {
    // HHHH 兜底
    finalType = TYPE_LIBRARY['HHHH'];
    modeKicker = '系统强制兜底';
    badge = `标准人格库最高匹配仅 ${bestNormal.similarity}%`;
    sub = '标准人格库对你的脑回路集体罢工了，于是系统把你强制分配给了 HHHH。';
    special = true;
  } else {
    // 正常结果
    finalType = { ...bestNormal };
  }

  const funNote = special
    ? '本测试仅供娱乐。隐藏人格和傻乐兜底都属于作者故意埋的损招，请勿把它当成医学、心理学、相学、命理学或灵异学依据。'
    : '本测试仅供娱乐，别拿它当诊断、面试、相亲、分手、招魂、算命或人生判决书。你可以笑，但别太当真。';

  return {
    rawScores,
    levels,
    ranked,
    bestNormal,
    finalType,
    modeKicker,
    badge,
    sub,
    special,
    secondaryType,
    funNote,
  };
}

// 格式化结果为文本
export function formatResultText(result: ComputeResult): string {
  const t = result.finalType;
  const lines = [
    result.modeKicker,
    `${t.code}（${t.cn}）`,
    result.badge,
    result.sub,
    '',
    '该人格的简单解读',
    t.desc,
    '',
    '十五维度评分',
  ];

  DIMENSION_ORDER.forEach(dim => {
    const lv = result.levels[dim];
    const sc = result.rawScores[dim];
    const name = DIMENSION_META[dim].name;
    lines.push(`- ${name}  ${lv} / ${sc}分`);
  });

  lines.push('', '友情提示', result.funNote);

  return lines.join('\n');
}

// 自测函数（用于验证算法正确性）
export function selfTest(): boolean {
  // 测试1：全选最高分，不应触发酒鬼
  const answers1: Answers = {};
  QUESTIONS.forEach(q => {
    answers1[q.id] = 3;
  });
  answers1['drink_gate_q1'] = 1;

  const r1 = computeResult(answers1);
  if (r1.levels['S1'] !== 'H') throw new Error('Test 1 failed: S1 should be H');
  if (r1.finalType.code === 'DRUNK') throw new Error('Test 1 failed: should not be DRUNK');

  // 测试2：触发酒鬼分支
  const answers2: Answers = { ...answers1 };
  answers2['drink_gate_q1'] = 3;
  answers2['drink_gate_q2'] = 2;

  const r2 = computeResult(answers2);
  if (r2.finalType.code !== 'DRUNK') throw new Error('Test 2 failed: should be DRUNK');
  if (r2.badge !== '匹配度 100% · 酒精异常因子已接管') {
    throw new Error('Test 2 failed: badge mismatch');
  }

  // 测试3：触发 HHHH 兜底
  const answers3: Answers = {
    q1: 1, q2: 1, q3: 1, q4: 2, q5: 1, q6: 2,
    q7: 1, q8: 2, q9: 1, q10: 2, q11: 3, q12: 3,
    q13: 2, q14: 3, q15: 1, q16: 1, q17: 1, q18: 3,
    q19: 3, q20: 2, q21: 3, q22: 2, q23: 3, q24: 2,
    q25: 3, q26: 2, q27: 2, q28: 1, q29: 1, q30: 1,
    drink_gate_q1: 1,
  };

  const r3 = computeResult(answers3);
  if (r3.bestNormal.similarity !== 57) throw new Error('Test 3 failed: similarity should be 57');
  if (r3.finalType.code !== 'HHHH') throw new Error('Test 3 failed: should be HHHH');
  if (r3.modeKicker !== '系统强制兜底') throw new Error('Test 3 failed: modeKicker mismatch');

  console.log('All tests passed!');
  return true;
}
