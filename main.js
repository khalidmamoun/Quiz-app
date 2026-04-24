let countSpan = document.querySelector(".count span");
let bullets = document.querySelector(".bullets");
let bulletsSpan = document.querySelector(".bullets .spans");
let quizArea = document.querySelector(".quiz-area");
let answersArea = document.querySelector(".answers-area");
let submitButton = document.querySelector(".submit-button");
let ResultsContainer = document.querySelector(".results");
let countdownElement = document.querySelector(".countdown");

let currentIndex = 0;
let right_answer = 0;
let countdownInterval;

function GetQuestions() {
  let myRequest = new XMLHttpRequest();

  myRequest.onreadystatechange = function () {
    if (this.readyState === 4 && this.status === 200) {
      let questions = JSON.parse(this.responseText);
      let questionsCount = questions.length;

      createBullets(questionsCount);
      addQuestionsData(questions[currentIndex], questionsCount);
      countdown(5, questionsCount); // المؤقت يبدأ من أول سؤال

      submitButton.onclick = () => {
        let theRightAnswer = questions[currentIndex].rightanswer;
        checkedAnswer(theRightAnswer);

        currentIndex++;

        // تنظيف المساحات
        quizArea.innerHTML = "";
        answersArea.innerHTML = "";

        // لو لسه فيه أسئلة
        if (currentIndex < questionsCount) {
          addQuestionsData(questions[currentIndex], questionsCount);
          handleBullets();

          clearInterval(countdownInterval); // وقف العد القديم
          countdown(5, questionsCount); // ابدأ عد جديد
        } else {
          // عرض النتيجة النهائية
          showResults(questionsCount);
        }
      };
    }
  };

  myRequest.open("GET", "QuestionsHTML.json", true);
  myRequest.send();
}

GetQuestions();

function createBullets(number) {
  countSpan.innerHTML = number;
  bulletsSpan.innerHTML = "";

  for (let i = 0; i < number; i++) {
    let bullet = document.createElement("span");
    if (i === 0) bullet.className = "on";
    bulletsSpan.appendChild(bullet);
  }
}

function addQuestionsData(obj, count) {
  if (currentIndex < count) {
    // عنوان السؤال
    let questionTitle = document.createElement("h2");
    questionTitle.textContent = obj.title;
    quizArea.appendChild(questionTitle);

    // الإجابات
    for (let i = 1; i <= 3; i++) {
      let mainDiv = document.createElement("div");
      mainDiv.className = "answer";

      let radioInput = document.createElement("input");
      radioInput.type = "radio";
      radioInput.name = "question";
      radioInput.id = `answer_${i}`;
      radioInput.dataset.answer = obj[`answer_${i}`];

      if (i === 1) radioInput.checked = true;

      let label = document.createElement("label");
      label.htmlFor = `answer_${i}`;
      label.textContent = obj[`answer_${i}`];

      mainDiv.appendChild(radioInput);
      mainDiv.appendChild(label);
      answersArea.appendChild(mainDiv);
    }
  }
}

function checkedAnswer(rAnswer) {
  let answers = document.getElementsByName("question");
  let chosenAnswer;

  for (let i = 0; i < answers.length; i++) {
    if (answers[i].checked) {
      chosenAnswer = answers[i].dataset.answer;
    }
  }

  if (rAnswer === chosenAnswer) {
    right_answer++;
  }
}

function handleBullets() {
  let bulletsSpans = document.querySelectorAll(".bullets .spans span");
  bulletsSpans.forEach((span, index) => {
    if (currentIndex === index) {
      span.className = "on";
    }
  });
}

function showResults(count) {
  let theResults;
  if (currentIndex === count) {
    quizArea.remove();
    answersArea.remove();
    submitButton.remove();
    bullets.remove();
    countdownElement.remove();

    if (right_answer > count / 2 && right_answer < count) {
      theResults = `<span class="good">Good</span>, ${right_answer} From ${count}`;
    } else if (right_answer === count) {
      theResults = `<span class="perfect">Perfect</span>, ${right_answer} From ${count}`;
    } else {
      theResults = `<span class="bad">Bad</span>, ${right_answer} From ${count}`;
    }

    ResultsContainer.innerHTML = `
      <div class="result-box ${
        right_answer === count
          ? "perfect"
          : right_answer > count / 2
          ? "good"
          : "bad"
      }">
        <h2>${
          right_answer === count
            ? "Perfect!"
            : right_answer > count / 2
            ? "Good!"
            : "Try Again!"
        }</h2>
        <p>You got ${right_answer} out of ${count}</p>
      </div>
    `;
  }
}

function countdown(duration, count) {
  if (currentIndex < count) {
    let minutes, seconds;
    countdownInterval = setInterval(function () {
      minutes = parseInt(duration / 60);
      seconds = parseInt(duration % 60);
      minutes = minutes < 10 ? `0${minutes}` : minutes;
      seconds = seconds < 10 ? `0${seconds}` : seconds;
      countdownElement.innerHTML = `${minutes}:${seconds}`;
      if (--duration < 0) {
        clearInterval(countdownInterval);
        submitButton.click();
      }
    }, 1000);
  }
}
