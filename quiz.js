/*
Student Names: Zhiger Serik, Azamat Baltabay, Rassul Rymtay
Student IDs: 240116031, 240116023, 240116038
Course: PED 379 — Web Programming
Section: 03 P
Assignment: Midterm 2 Project
*/

let currentQuestions = [];
let currentQuestionIndex = 0;
let score = 0;

// Start a quiz using flashcards
export function startQuiz(cards) {
    if (!cards || cards.length === 0) {
        return false;
    }

    currentQuestions = [...cards];

    // Shuffle without changing the original study set.
    for (let i = currentQuestions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [currentQuestions[i], currentQuestions[j]] = [currentQuestions[j], currentQuestions[i]];
    }
    currentQuestionIndex = 0;
    score = 0;

    return true;
}

// Get current question
export function getCurrentQuestion() {
    if (currentQuestionIndex >= currentQuestions.length) {
        return null;
    }

    return currentQuestions[currentQuestionIndex];
}

// Check user's answer
export function checkAnswer(answer) {
    const question = getCurrentQuestion();

    if (!question) {
        return false;
    }

    const isCorrect =
        answer.trim().toLowerCase() ===
        question.definition.trim().toLowerCase();

    if (isCorrect) {
        score++;
    }

    currentQuestionIndex++;

    return isCorrect;
}

// Get quiz progress
export function getQuizProgress() {
    return {
        current: currentQuestionIndex,
        total: currentQuestions.length,
        score: score
    };
}

// Get final quiz result
export function getQuizResult() {
    return {
        score: score,
        total: currentQuestions.length,
        percentage: currentQuestions.length > 0
            ? Math.round((score / currentQuestions.length) * 100)
            : 0
    };
}
