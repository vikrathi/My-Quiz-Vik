
/* quiz.js — blocks submit/next if not all questions are attempted */

let questions = [];
let currentIndex = 0;
let score = 0;
let userAnswers = {};
let quizFinished = false;

const optionLabels = ['a', 'b', 'c', 'd'];

const params = new URLSearchParams(window.location.search);
const testName = params.get("test");

document.addEventListener("DOMContentLoaded", () => {
  // Put the test name on the page (if you have an element for it)
  const tn = document.getElementById("testName");
  if (tn) tn.textContent = testName.replace(/_/g, ' ') || "";

  // Back button logic
  const backBtn = document.getElementById("backBtn");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      if (quizFinished) {
        window.location.href = "categories.html";
      } else {
        if (confirm("Are you sure you want to go back? Your progress will be lost.")) {
          window.location.href = "categories.html";
        }
      }
    });
  }

  // Start the quiz automatically (or call startQuiz from your HTML)
  startQuiz();
});

/* ---------------- Helpers ---------------- */

function unansweredIndexes() {
  const arr = [];
  for (let i = 0; i < questions.length; i++) {
    if (!userAnswers.hasOwnProperty(i)) arr.push(i);
  }
  return arr;
}

function allAnswered() {
  return Object.keys(userAnswers).length === questions.length;
}

/* ---------------- Core flow ---------------- */

function startQuiz() {
  if (!testName) {
    alert("No test specified. Pass ?test=yourfile in the URL.");
    return;
  }

  fetch(`data/quizzes/${testName}.json`)
    .then(res => res.json())
    .then(data => {
      questions = data;
      document.getElementById("quizContainer").style.display = "block";
      buildTracker();
      showQuestion();
    })
    .catch(() => {
      alert("Quiz file not found. Please make sure it exists.");
    });
}

function buildTracker() {
  const tracker = document.getElementById("tracker");
  tracker.innerHTML = "";
  for (let i = 0; i < questions.length; i++) {
    const span = document.createElement("span");
    span.textContent = i + 1;
    span.id = "qtrack-" + i;
    span.className = "tracker-circle tracker-unattempted";
    span.onclick = () => {
      currentIndex = i;
      showQuestion();
    };
    tracker.appendChild(span);
  }
}

function showQuestion() {
  const q = questions[currentIndex];
  document.getElementById("questionBox").textContent = `Question ${currentIndex + 1}: ${q.question}`;

  const ul = document.getElementById("optionsList");
  ul.innerHTML = "";

  // Render options
  let idx = 0;
  Object.entries(q.options).forEach(([key, value]) => {
    const btn = document.createElement("button");
    btn.textContent = `${optionLabels[idx]}) ${value}`;
    btn.className = "option-button";
    btn.dataset.key = key;
    btn.onclick = () => handleAnswer(key);

    // If answered already, lock and colorize
    if (userAnswers.hasOwnProperty(currentIndex)) {
      btn.disabled = true;
      const chosen = userAnswers[currentIndex];
      if (key === q.answer) btn.classList.add("correct");
      if (key === chosen && chosen !== q.answer) btn.classList.add("wrong");
    }

    ul.appendChild(btn);
    idx++;
  });

  // ONE navigation button (Next / Submit)
  const navBtn = document.createElement("button");
  navBtn.textContent = currentIndex === questions.length - 1 ? "Submit" : "Next";
  navBtn.className = "nav-button";

  navBtn.onclick = () => {
    if (currentIndex < questions.length - 1) {
      // Block moving ahead if current not answered
      if (!userAnswers.hasOwnProperty(currentIndex)) {
        alert("Please answer this question before moving to the next one.");
        return;
      }
      currentIndex++;
      showQuestion();
    } else {
      // Last question -> try to submit
      const notDone = unansweredIndexes();
      if (notDone.length) {
        alert(
          `You still have ${notDone.length} unattempted question(s): ` +
          notDone.map(i => i + 1).join(", ")
        );
        currentIndex = notDone[0]; // jump to first unattempted
        showQuestion();
        return;
      }
      showResults();
    }
  };

  ul.appendChild(document.createElement("br"));
  ul.appendChild(navBtn);
}

function handleAnswer(selected) {
  const correct = questions[currentIndex].answer;
  userAnswers[currentIndex] = selected;

  const buttons = document.querySelectorAll("#optionsList button.option-button");

  buttons.forEach(btn => {
    const key = btn.dataset.key;
    if (key === correct) btn.classList.add("correct");
    if (key === selected && selected !== correct) btn.classList.add("wrong");
    btn.disabled = true;
  });

  if (selected === correct) score++;

  const trackerDot = document.getElementById("qtrack-" + currentIndex);
  trackerDot.classList.remove("tracker-unattempted");
  trackerDot.classList.add(
    selected === correct ? "tracker-correct" : "tracker-wrong"
  );
}

function showResults() {
  quizFinished = true;
  const container = document.getElementById("quizContainer");
  container.innerHTML = `<h3>Quiz Complete!</h3><p>Your Score: ${score} / ${questions.length}</p>`;

  questions.forEach((q, i) => {
    const div = document.createElement("div");
    div.className = "result-question";
    div.innerHTML = `<strong>Q${i + 1}:</strong> ${q.question}`;

    const ul = document.createElement("ul");
    let idx = 0;

    Object.entries(q.options).forEach(([key, value]) => {
      const li = document.createElement("li");
      li.textContent = `${optionLabels[idx]}) ${value}`;
      li.className = "result-option";

      if (key === q.answer) {
        li.classList.add("correct-option");
      }
      if (userAnswers[i] === key && key !== q.answer) {
        li.classList.add("wrong-option");
      }

      ul.appendChild(li);
      idx++;
    });

    div.appendChild(ul);

    // Explanation box
    const explanationDiv = document.createElement("div");
    explanationDiv.className = "explanation-box";
    explanationDiv.innerHTML = `<strong>Explanation:</strong> ${q.explanation || 'No explanation provided.'}`;
    div.appendChild(explanationDiv);

    container.appendChild(div);
  });
}
