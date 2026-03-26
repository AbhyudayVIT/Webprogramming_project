// Sample prompts to keep the test interesting
const PROMPTS = [
    "The quick brown fox jumps over the lazy dog near the riverbank.",
    "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    "In computer science, algorithms are step-by-step procedures used for calculations and data processing.",
    "Artificial intelligence and machine learning are transforming the modern technological landscape.",
    "Consistency is the key to unlocking your true potential in any discipline or hobby."
];

// DOM Elements
const quoteDisplayElement = document.getElementById('quote-display');
const quoteInputElement = document.getElementById('quote-input');
const timerElement = document.getElementById('timer');
const wpmElement = document.getElementById('wpm');
const accuracyElement = document.getElementById('accuracy');
const highScoreElement = document.getElementById('high-score');
const resetBtn = document.getElementById('reset-btn');

// State Variables
let timerDuration = 60; // Standard 60 second test
let timeLeft = timerDuration;
let timerInterval = null;
let isTimerRunning = false;
let totalErrors = 0;

// Initialize App
document.addEventListener("DOMContentLoaded", () => {
    loadHighScore();
    startNewTest();
});

// Reset Functionality
function startNewTest() {
    clearInterval(timerInterval);
    isTimerRunning = false;
    timeLeft = timerDuration;
    totalErrors = 0;

    quoteInputElement.value = '';
    quoteInputElement.disabled = false;
    
    timerElement.innerText = `${timeLeft}s`;
    wpmElement.innerText = "0";
    accuracyElement.innerText = "100%";

    renderNewPrompt();
    quoteInputElement.focus();
}

// Generate random prompt & wrap characters in spans for manipulation
function renderNewPrompt() {
    const randomIndex = Math.floor(Math.random() * PROMPTS.length);
    const quote = PROMPTS[randomIndex];
    quoteDisplayElement.innerHTML = '';

    quote.split('').forEach(char => {
        const characterSpan = document.createElement('span');
        characterSpan.innerText = char;
        quoteDisplayElement.appendChild(characterSpan);
    });
}

// Typing Event Listener
quoteInputElement.addEventListener('input', () => {
    const arrayQuote = quoteDisplayElement.querySelectorAll('span');
    const arrayValue = quoteInputElement.value.split('');

    if (!isTimerRunning && arrayValue.length > 0) {
        startTimer();
    }

    let correctCharacters = 0;
    totalErrors = 0;

    arrayQuote.forEach((characterSpan, index) => {
        const typedChar = arrayValue[index];

        if (typedChar == null) {
            // Case 1: Character hasn't been typed yet
            characterSpan.classList.remove('correct');
            characterSpan.classList.remove('incorrect');
        } else if (typedChar === characterSpan.innerText) {
            // Case 2: Typed correctly
            characterSpan.classList.add('correct');
            characterSpan.classList.remove('incorrect');
            correctCharacters++;
        } else {
            // Case 3: Typed incorrectly
            characterSpan.classList.add('incorrect');
            characterSpan.classList.remove('correct');
            totalErrors++;
        }
    });

    // Dynamically calculate metrics on keystroke
    calculateMetrics(correctCharacters, arrayValue.length);

    // Auto-complete if finished the passage before time
    if (arrayValue.length >= arrayQuote.length) {
        endTest();
    }
});

// Timer Machinery
function startTimer() {
    isTimerRunning = true;
    timerInterval = setInterval(() => {
        timeLeft--;
        timerElement.innerText = `${timeLeft}s`;

        if (timeLeft <= 0) {
            endTest();
        }
    }, 1000);
}

// Calculate WPM and Accuracy
function calculateMetrics(correctChars, typedLength) {
    if (typedLength === 0) return;

    // Standard metric: 1 word = 5 characters
    const timeElapsedInMinutes = (timerDuration - timeLeft) / 60 || 1 / 60; // Guard against 0
    const wordsTyped = correctChars / 5;
    const wpm = Math.round(wordsTyped / timeElapsedInMinutes);
    
    const accuracy = Math.round((correctChars / typedLength) * 100);

    wpmElement.innerText = wpm;
    accuracyElement.innerText = `${accuracy}%`;
}

// End Game Mechanics
function endTest() {
    clearInterval(timerInterval);
    quoteInputElement.disabled = true;
    
    const finalWPM = parseInt(wpmElement.innerText);
    saveHighScore(finalWPM);
}

// Browser Local Storage integration
function saveHighScore(score) {
    const currentBest = localStorage.getItem('typingBest') || 0;
    if (score > currentBest) {
        localStorage.setItem('typingBest', score);
        highScoreElement.innerText = score;
    }
}

function loadHighScore() {
    const bestScore = localStorage.getItem('typingBest') || 0;
    highScoreElement.innerText = bestScore;
}

resetBtn.addEventListener('click', startNewTest);