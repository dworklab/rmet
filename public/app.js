const state = {
  questions: [],
  order: [],
  current: 0,
  answers: [], // { qId, chosen, correct }
};

const el = {
  start: document.getElementById('screen-start'),
  quiz: document.getElementById('screen-quiz'),
  result: document.getElementById('screen-result'),
  startBtn: document.getElementById('start-btn'),
  progressLabel: document.getElementById('progress-label'),
  progressFill: document.getElementById('progress-fill'),
  eyeImg: document.getElementById('eye-img'),
  questionNumber: document.getElementById('question-number'),
  optionsGrid: document.getElementById('options-grid'),
  nextBtn: document.getElementById('next-btn'),
  resultScore: document.getElementById('result-score'),
  reviewList: document.getElementById('review-list'),
  retryBtn: document.getElementById('retry-btn'),
};

function showScreen(name) {
  for (const s of [el.start, el.quiz, el.result]) s.classList.remove('active');
  ({ start: el.start, quiz: el.quiz, result: el.result })[name].classList.add('active');
}

async function loadQuestions() {
  const res = await fetch('data.json');
  state.questions = await res.json();
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function startQuiz() {
  state.order = state.questions.map((q) => q.id);
  state.current = 0;
  state.answers = [];
  showScreen('quiz');
  renderQuestion();
}

function renderQuestion() {
  const q = state.questions[state.current];
  el.progressLabel.textContent = `${state.current + 1} / ${state.questions.length}`;
  el.progressFill.style.width = `${((state.current) / state.questions.length) * 100}%`;
  el.eyeImg.src = q.image;
  el.eyeImg.alt = `문항 ${q.id}번 눈 사진`;
  el.questionNumber.textContent = q.id;
  el.optionsGrid.innerHTML = '';
  el.nextBtn.style.visibility = 'hidden';

  const shuffledOptions = shuffle(q.options);
  for (const opt of shuffledOptions) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'option-btn';
    btn.textContent = opt;
    btn.addEventListener('click', () => selectOption(q, opt, btn));
    el.optionsGrid.appendChild(btn);
  }
}

function selectOption(q, chosen, btnEl) {
  if (state.answers[state.current]) return; // already answered
  const isCorrect = chosen === q.answer;
  state.answers[state.current] = { qId: q.id, chosen, correct: isCorrect };

  const buttons = Array.from(el.optionsGrid.children);
  for (const b of buttons) b.disabled = true;
  btnEl.classList.add('selected');

  el.nextBtn.style.visibility = 'visible';
}

function nextQuestion() {
  if (state.current < state.questions.length - 1) {
    state.current += 1;
    renderQuestion();
  } else {
    finishQuiz();
  }
}

function finishQuiz() {
  const score = state.answers.filter((a) => a && a.correct).length;
  const total = state.questions.length;

  el.resultScore.textContent = `${score} / ${total}`;

  el.reviewList.innerHTML = '';
  state.questions.forEach((q, idx) => {
    const a = state.answers[idx];
    if (a && a.correct) return;

    const row = document.createElement('div');
    row.className = 'review-item no';
    row.innerHTML = `
      <img class="review-thumb" src="${q.image}" alt="문항 ${q.id}번 눈 사진" />
      <span class="num">${q.id}</span>
      <div class="review-text">
        <div>내 답: ${a ? a.chosen : '(미응답)'}</div>
        <div class="ans">정답: ${q.answer}</div>
      </div>
    `;
    el.reviewList.appendChild(row);
  });

  showScreen('result');
}

el.startBtn.addEventListener('click', startQuiz);
el.nextBtn.addEventListener('click', nextQuestion);
el.retryBtn.addEventListener('click', () => {
  showScreen('start');
});

loadQuestions().then(() => showScreen('start'));
