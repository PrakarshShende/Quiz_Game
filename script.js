// --- DOM Elements ---
const screens = {
    welcome: document.getElementById('welcome-screen'),
    quiz: document.getElementById('quiz-screen'),
    result: document.getElementById('result-screen'),
    leaderboard: document.getElementById('leaderboard-screen')
};

// Welcome Screen Elements
const difficultyBtns = document.querySelectorAll('.difficulty-buttons .btn');
const startBtn = document.getElementById('start-btn');
const viewLeaderboardBtn = document.getElementById('view-leaderboard-btn');

// Quiz Screen Elements
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const currentScoreEl = document.getElementById('current-score');
const timeLeftEl = document.getElementById('time-left');
const currentQuestionNumEl = document.getElementById('current-question-num');
const totalQuestionsNumEl = document.getElementById('total-questions-num');
const lifelineBtn = document.getElementById('lifeline-btn');

// Result Screen Elements
const finalScoreEl = document.getElementById('final-score');
const playerNameInput = document.getElementById('player-name');
const saveScoreBtn = document.getElementById('save-score-btn');
const restartBtn = document.getElementById('restart-btn');

// Leaderboard Screen Elements
const leaderboardBody = document.getElementById('leaderboard-body');
const backToHomeBtn = document.getElementById('back-to-home-btn');


// --- Game State ---
let currentDifficulty = 'medium';
let currentQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let timer;
let timeLeft = 15;
let isLifelineUsed = false;


// --- Feature: Question Bank ---
// Note: Some questions belong to different difficulties
const questionBank = [
    // Easy
    { text: "What is the capital of France?", options: ["Berlin", "Madrid", "Paris", "Rome"], answer: "Paris", difficulty: "easy" },
    { text: "Which planet is known as the Red Planet?", options: ["Mars", "Jupiter", "Venus", "Saturn"], answer: "Mars", difficulty: "easy" },
    { text: "What is 5 + 7?", options: ["10", "11", "12", "13"], answer: "12", difficulty: "easy" },
    { text: "Who wrote 'Hamlet'?", options: ["Leo Tolstoy", "William Shakespeare", "Mark Twain", "Charles Dickens"], answer: "William Shakespeare", difficulty: "easy" },
    { text: "What is the largest ocean on Earth?", options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"], answer: "Pacific Ocean", difficulty: "easy" },
    // Medium
    { text: "What is the chemical symbol for Gold?", options: ["Ag", "Fe", "Au", "Cu"], answer: "Au", difficulty: "medium" },
    { text: "In which year did World War II end?", options: ["1941", "1945", "1939", "1950"], answer: "1945", difficulty: "medium" },
    { text: "Which element has the atomic number 1?", options: ["Oxygen", "Hydrogen", "Carbon", "Nitrogen"], answer: "Hydrogen", difficulty: "medium" },
    { text: "What is the longest river in the world?", options: ["Amazon", "Nile", "Yangtze", "Mississippi"], answer: "Nile", difficulty: "medium" },
    { text: "Who painted the Mona Lisa?", options: ["Vincent van Gogh", "Pablo Picasso", "Leonardo da Vinci", "Claude Monet"], answer: "Leonardo da Vinci", difficulty: "medium" },
    // Hard
    { text: "What is the rarest blood type?", options: ["O Negative", "B Negative", "AB Negative", "A Positive"], answer: "AB Negative", difficulty: "hard" },
    { text: "Which author wrote '1984'?", options: ["Aldous Huxley", "George Orwell", "Ray Bradbury", "J.R.R. Tolkien"], answer: "George Orwell", difficulty: "hard" },
    { text: "What is the capital of Australia?", options: ["Sydney", "Melbourne", "Canberra", "Brisbane"], answer: "Canberra", difficulty: "hard" },
    { text: "In computing, what does CPU stand for?", options: ["Central Process Unit", "Computer Personal Unit", "Central Processing Unit", "Central Processor Unit"], answer: "Central Processing Unit", difficulty: "hard" },
    { text: "Who discovered penicillin?", options: ["Marie Curie", "Alexander Fleming", "Louis Pasteur", "Isaac Newton"], answer: "Alexander Fleming", difficulty: "hard" }
];


// --- Screen Navigation ---
function showScreen(screenName) {
    Object.values(screens).forEach(screen => {
        screen.classList.remove('active');
        screen.classList.add('hidden');
    });
    screens[screenName].classList.remove('hidden');
    screens[screenName].classList.add('active');
}


// --- Feature: Utility Functions ---
// Shuffle array (Fisher-Yates) for random question order
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}


// --- Initialization & Event Listeners ---

// Handle Difficulty Selection
difficultyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        difficultyBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentDifficulty = btn.getAttribute('data-difficulty');
    });
});

// Start Game
startBtn.addEventListener('click', startGame);

function startGame() {
    // Feature: Filter by difficulty and shuffle questions
    const filteredQuestions = questionBank.filter(q => q.difficulty === currentDifficulty);
    currentQuestions = shuffleArray([...filteredQuestions]);
    
    // Reset state
    currentQuestionIndex = 0;
    score = 0;
    isLifelineUsed = false;
    currentScoreEl.textContent = score;
    lifelineBtn.disabled = false;
    totalQuestionsNumEl.textContent = currentQuestions.length;
    
    showScreen('quiz');
    loadQuestion();
}


// --- Feature: Quiz Core Logic ---

function loadQuestion() {
    // Check if game is over
    if (currentQuestionIndex >= currentQuestions.length) {
        endGame();
        return;
    }

    const q = currentQuestions[currentQuestionIndex];
    questionText.textContent = q.text;
    currentQuestionNumEl.textContent = currentQuestionIndex + 1;
    
    // Clear previous options
    optionsContainer.innerHTML = '';

    // Render options
    q.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.classList.add('option-btn');
        btn.textContent = opt;
        btn.addEventListener('click', () => handleAnswer(opt, btn));
        optionsContainer.appendChild(btn);
    });

    // Reset and start timer
    startTimer();
}

// Feature: Timer per question
function startTimer() {
    clearInterval(timer);
    timeLeft = 15;
    timeLeftEl.textContent = timeLeft;
    timeLeftEl.parentElement.classList.remove('timer-warning');

    timer = setInterval(() => {
        timeLeft--;
        timeLeftEl.textContent = timeLeft;

        if (timeLeft <= 5) {
            timeLeftEl.parentElement.classList.add('timer-warning');
        }

        if (timeLeft <= 0) {
            clearInterval(timer);
            handleAnswer(null, null); // Time's up
        }
    }, 1000);
}

// Feature: Score Tracking and Answer Validation
function handleAnswer(selectedOption, buttonElement) {
    clearInterval(timer); // Stop timer
    
    const q = currentQuestions[currentQuestionIndex];
    const isCorrect = selectedOption === q.answer;

    // Disable all options
    const allOptions = optionsContainer.querySelectorAll('.option-btn');
    allOptions.forEach(btn => {
        btn.disabled = true;
        // Highlight the correct answer
        if (btn.textContent === q.answer) {
            btn.classList.add('correct');
        }
    });

    if (isCorrect) {
        if (buttonElement) buttonElement.classList.add('correct');
        // Calculate score based on time left (max 15 points + base 10 points)
        score += 10 + timeLeft;
        currentScoreEl.textContent = score;
    } else {
        if (buttonElement) buttonElement.classList.add('wrong');
    }

    // Wait a moment before moving to next question
    setTimeout(() => {
        currentQuestionIndex++;
        loadQuestion();
    }, 1500);
}

// Feature: Additional Feature - 50:50 Lifeline
lifelineBtn.addEventListener('click', () => {
    if (isLifelineUsed) return;
    
    const q = currentQuestions[currentQuestionIndex];
    const allOptions = Array.from(optionsContainer.querySelectorAll('.option-btn'));
    
    // Find wrong options
    const wrongOptions = allOptions.filter(btn => btn.textContent !== q.answer);
    
    // Randomly select two wrong options to eliminate
    shuffleArray(wrongOptions);
    wrongOptions[0].classList.add('eliminated');
    wrongOptions[1].classList.add('eliminated');
    
    // Mark lifeline as used
    isLifelineUsed = true;
    lifelineBtn.disabled = true;
});


// --- Feature: Game Over & Leaderboard ---

function endGame() {
    clearInterval(timer);
    finalScoreEl.textContent = score;
    showScreen('result');
}

// Save Score to LocalStorage
saveScoreBtn.addEventListener('click', () => {
    const playerName = playerNameInput.value.trim();
    if (!playerName) {
        alert("Please enter your name!");
        return;
    }

    const newEntry = {
        name: playerName,
        score: score,
        difficulty: currentDifficulty,
        date: new Date().toISOString()
    };

    // Retrieve existing leaderboard or initialize empty array
    const existingLeaderboard = JSON.parse(localStorage.getItem('quizLeaderboard')) || [];
    existingLeaderboard.push(newEntry);
    
    // Sort descending by score
    existingLeaderboard.sort((a, b) => b.score - a.score);
    
    // Keep top 10
    const top10 = existingLeaderboard.slice(0, 10);
    
    localStorage.setItem('quizLeaderboard', JSON.stringify(top10));
    
    // Clear input and go to leaderboard
    playerNameInput.value = '';
    displayLeaderboard();
});

// View Leaderboard directly
viewLeaderboardBtn.addEventListener('click', displayLeaderboard);

// Render Leaderboard data
function displayLeaderboard() {
    const data = JSON.parse(localStorage.getItem('quizLeaderboard')) || [];
    leaderboardBody.innerHTML = '';

    if (data.length === 0) {
        leaderboardBody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No scores yet!</td></tr>';
    } else {
        data.forEach((entry, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>#${index + 1}</td>
                <td>${escapeHTML(entry.name)}</td>
                <td>${entry.score}</td>
                <td style="text-transform: capitalize;">${entry.difficulty}</td>
            `;
            leaderboardBody.appendChild(tr);
        });
    }

    showScreen('leaderboard');
}

// Basic HTML escaping to prevent XSS in leaderboard names
function escapeHTML(str) {
    const div = document.createElement('div');
    div.innerText = str;
    return div.innerHTML;
}

// Navigation Listeners
restartBtn.addEventListener('click', () => showScreen('welcome'));
backToHomeBtn.addEventListener('click', () => showScreen('welcome'));

// Initialize on load
showScreen('welcome');
