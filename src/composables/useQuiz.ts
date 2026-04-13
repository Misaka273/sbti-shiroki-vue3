import { ref, computed } from 'vue';
import type { Answers, ComputeResult, Question } from '../data/types';
import { QUESTIONS, SPECIAL_QUESTIONS } from '../data/questions';
import { computeResult, shuffleQuestions, shuffleQuestionOptions, getVisibleQuestions } from '../utils/calculator';

type QuizState = 'intro' | 'quiz' | 'result';

export function useQuiz() {
  const state = ref<QuizState>('intro');
  const answers = ref<Answers>({});
  const shuffledQuestions = ref<Question[]>([]);
  const currentIndex = ref(0);
  const result = ref<ComputeResult | null>(null);

  // 当前可见的题目列表（包含特殊题）
  const visibleQuestions = computed(() => {
    const special = SPECIAL_QUESTIONS[0] as unknown as Question;
    return getVisibleQuestions([...shuffledQuestions.value, special], answers.value);
  });

  // 当前题目
  const currentQuestion = computed(() => {
    if (currentIndex.value < 0 || currentIndex.value >= visibleQuestions.value.length) {
      return null;
    }
    return visibleQuestions.value[currentIndex.value];
  });

  // 当前进度
  const progress = computed(() => {
    const total = visibleQuestions.value.length;
    const answered = visibleQuestions.value.filter(q => answers.value[q.id] !== undefined).length;
    return {
      current: currentIndex.value + 1,
      total,
      answered,
      percentage: total > 0 ? (answered / total) * 100 : 0,
    };
  });

  // 是否已回答当前题
  const hasAnsweredCurrent = computed(() => {
    const q = currentQuestion.value;
    return q ? answers.value[q.id] !== undefined : false;
  });

  // 当前题目的答案
  const currentAnswer = computed(() => {
    const q = currentQuestion.value;
    return q ? answers.value[q.id] : undefined;
  });

  // 开始测试
  function startQuiz() {
    answers.value = {};
    // 从480道题中随机选择30道，再打乱每个题目的选项顺序
    const shuffled = shuffleQuestions(QUESTIONS);
    const selected30 = shuffled.slice(0, 30);
    shuffledQuestions.value = shuffleQuestionOptions(selected30);
    currentIndex.value = 0;
    result.value = null;
    state.value = 'quiz';
  }

  // 设置答案
  function setAnswer(value: number | undefined) {
    const q = currentQuestion.value;
    if (!q) return;
    
    if (value === undefined) {
      // 取消选择
      delete answers.value[q.id];
    } else {
      answers.value[q.id] = value;
    }

    // 如果选择了"饮酒"，自动显示第二道特殊题
    if (q.id === 'drink_gate_q1' && value !== 3) {
      delete answers.value['drink_gate_q2'];
    }
  }

  // 下一题
  function nextQuestion() {
    if (!hasAnsweredCurrent.value) return;

    const total = visibleQuestions.value.length;
    if (currentIndex.value >= total - 1) {
      finishQuiz();
    } else {
      currentIndex.value++;
    }
  }

  // 上一题
  function prevQuestion() {
    if (currentIndex.value > 0) {
      currentIndex.value--;
    }
  }

  // 跳转到指定题
  function goToQuestion(index: number) {
    if (index >= 0 && index < visibleQuestions.value.length) {
      currentIndex.value = index;
    }
  }

  // 完成测试
  function finishQuiz() {
    // 检查是否全部回答
    const allAnswered = visibleQuestions.value.every(q => answers.value[q.id] !== undefined);
    if (!allAnswered) return;

    result.value = computeResult(answers.value);
    state.value = 'result';
  }

  // 返回首页
  function goHome() {
    state.value = 'intro';
    answers.value = {};
    shuffledQuestions.value = [];
    currentIndex.value = 0;
    result.value = null;
  }

  // 重新测试
  function restartQuiz() {
    startQuiz();
  }

  return {
    state,
    answers,
    currentIndex,
    result,
    visibleQuestions,
    currentQuestion,
    progress,
    hasAnsweredCurrent,
    currentAnswer,
    startQuiz,
    setAnswer,
    nextQuestion,
    prevQuestion,
    goToQuestion,
    finishQuiz,
    goHome,
    restartQuiz,
  };
}
