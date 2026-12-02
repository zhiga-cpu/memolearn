/*
Student Names: Zhiger Serik, Azamat Baltabay, Rassul Rymtay
Student IDs: 240116031, 240116023, 240116038
Course: PED 379 — Web Programming
Section: 03 P
Assignment: Midterm 2 Project
*/
import {
    createStudySet,
    getStudySets,
    addFlashcard,
    deleteStudySet,
    deleteFlashcard,
    loadStudySets,
    saveStudySets
} from "./flashcards.js";

import {
    validateStudySet,
    validateFlashcard,
    validateWord
} from "./validation.js";

import {
    startQuiz,
    getCurrentQuestion,
    checkAnswer,
    getQuizResult,
    getQuizProgress
} from "./quiz.js";

import { searchWord } from "./api.js";

// HTML elements
const setsContainer = document.getElementById("sets-container");
const createSetForm = document.getElementById("create-set-form");
const formMessage = document.getElementById("form-message");

const flashcardsSection = document.getElementById("flashcards-section");
const currentSetTitle = document.getElementById("current-set-title");
const flashcardsContainer = document.getElementById("flashcards-container");

const quizSection = document.getElementById("quiz-section");
const quizContainer = document.getElementById("quiz-container");

const storageMessage = document.getElementById("storage-message");
const dictionaryForm = document.getElementById("dictionary-form");
const wordInput = document.getElementById("word-input");
const searchButton = document.getElementById("search-word-button");
const apiStatus = document.getElementById("api-status");
const apiResult = document.getElementById("api-result");

let selectedSetId = null;

// Load saved data when application starts
if (!loadStudySets()) {
    showStorageWarning("Saved data could not be loaded. Changes may not be saved.");
}
renderStudySets();

function showStorageWarning(message) {
    storageMessage.hidden = false;
    storageMessage.textContent = message;
}

// Show a warning if the browser cannot save data.
function persistStudySets() {
    if (!saveStudySets()) {
        showStorageWarning("Changes are temporary: browser storage is unavailable.");
    }
}

function showMessage(element, message, state) {
    element.textContent = message;
    element.dataset.state = state;
}

// Display all study sets
function renderStudySets() {
    setsContainer.innerHTML = "";

    const sets = getStudySets();

    if (sets.length === 0) {
        setsContainer.textContent = "No study sets yet. Create your first set!";
        return;
    }

    sets.forEach(set => {
        const card = document.createElement("article");
        card.className = "study-card";
        const title = document.createElement("h3");
        const description = document.createElement("p");
        const count = document.createElement("p");
        const openButton = document.createElement("button");
        const deleteButton = document.createElement("button");

        title.textContent = set.title;
        description.textContent = set.description || "No description";
        count.textContent = `${set.cards.length} flashcards`;

        openButton.textContent = "Open Set";
        deleteButton.textContent = "Delete Set";
        deleteButton.className = "danger-button";

        openButton.addEventListener("click", () => {
            selectedSetId = set.id;
            renderFlashcards();
            flashcardsSection.scrollIntoView({ behavior: "smooth" });
        });

        deleteButton.addEventListener("click", () => {
            if (!confirm(`Delete "${set.title}" and all its flashcards?`)) return;
            deleteStudySet(set.id);
            persistStudySets();

            if (selectedSetId === set.id) {
                selectedSetId = null;
                flashcardsSection.hidden = true;
                quizSection.hidden = true;
            }

            renderStudySets();
        });

        card.append(title, description, count, openButton, deleteButton);
        setsContainer.appendChild(card);
    });
}

// Create a study set
createSetForm.addEventListener("submit", event => {
    event.preventDefault();

    const title = document.getElementById("set-title").value.trim();
    const description = document.getElementById("set-description").value.trim();

    const validation = validateStudySet(title, description);

    showMessage(formMessage, validation.message, validation.valid ? "success" : "error");

    if (!validation.valid) {
        return;
    }

    createStudySet(title, description);
    persistStudySets();

    createSetForm.reset();
    showMessage(formMessage, "Study set created successfully!", "success");

    renderStudySets();
});

// Display flashcards inside selected set
function renderFlashcards() {
    const set = getStudySets().find(item => item.id === selectedSetId);

    if (!set) return;

    flashcardsSection.hidden = false;
    quizSection.hidden = true;
    currentSetTitle.textContent = set.title;
    flashcardsContainer.innerHTML = "";

    // Add flashcard form
    const form = document.createElement("form");
    form.id = "add-card-form";
    form.noValidate = true;

    form.innerHTML = `
        <h3>Add a Flashcard</h3>

        <label for="card-term">Term:</label>
        <input type="text" id="card-term" required>

        <label for="card-definition">Definition:</label>
        <textarea id="card-definition" required></textarea>

        <button type="submit">Add Flashcard</button>
        <p id="card-message" aria-live="polite"></p>
    `;

    flashcardsContainer.appendChild(form);

    form.addEventListener("submit", event => {
        event.preventDefault();

        const term = document.getElementById("card-term").value.trim();
        const definition = document.getElementById("card-definition").value.trim();

        const validation = validateFlashcard(term, definition);
        const message = document.getElementById("card-message");

        showMessage(message, validation.message, validation.valid ? "success" : "error");

        if (!validation.valid) return;

        addFlashcard(selectedSetId, term, definition);
        persistStudySets();

        renderFlashcards();
        renderStudySets();
        showMessage(document.getElementById("card-message"), "Flashcard added successfully!", "success");
    });

    // Display existing flashcards
    if (set.cards.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "No flashcards yet. Add your first card above.";
        emptyMessage.className = "muted";
        flashcardsContainer.appendChild(emptyMessage);
    }

    set.cards.forEach(card => {
        const cardElement = document.createElement("article");
        cardElement.className = "study-card";
        const term = document.createElement("h3");
        const definition = document.createElement("p");
        const flipButton = document.createElement("button");
        const deleteButton = document.createElement("button");

        term.textContent = card.term;
        definition.textContent = "Click to reveal definition";
        definition.hidden = true;

        flipButton.textContent = "Show Answer";
        flipButton.setAttribute("aria-expanded", "false");
        deleteButton.textContent = "Delete Card";
        deleteButton.className = "danger-button";

        flipButton.addEventListener("click", () => {
            definition.hidden = !definition.hidden;
            flipButton.setAttribute("aria-expanded", String(!definition.hidden));
            definition.textContent = definition.hidden
                ? "Click to reveal definition"
                : card.definition;

            flipButton.textContent = definition.hidden
                ? "Show Answer"
                : "Hide Answer";
        });

        deleteButton.addEventListener("click", () => {
            deleteFlashcard(selectedSetId, card.id);
            persistStudySets();
            renderFlashcards();
            renderStudySets();
        });

        cardElement.append(term, definition, flipButton, deleteButton);
        flashcardsContainer.appendChild(cardElement);
    });

    // Start quiz button
    const quizButton = document.createElement("button");
    quizButton.textContent = "Start Quiz";

    quizButton.addEventListener("click", () => {
        if (!startQuiz(set.cards)) {
            showMessage(document.getElementById("card-message"), "Add at least one flashcard before starting a quiz.", "error");
            return;
        }

        renderQuiz();
        quizSection.scrollIntoView({ behavior: "smooth" });
    });

    flashcardsContainer.appendChild(quizButton);
}

// Display quiz questions
function renderQuiz() {
    flashcardsSection.hidden = true;
    quizSection.hidden = false;
    quizContainer.innerHTML = "";

    const question = getCurrentQuestion();

    // Show final result
    if (!question) {
        const result = getQuizResult();

        quizContainer.textContent =
            `Quiz completed! Score: ${result.score}/${result.total} (${result.percentage}%)`;

        const backButton = document.createElement("button");
        backButton.textContent = "Back to Flashcards";

        backButton.addEventListener("click", renderFlashcards);
        quizContainer.appendChild(backButton);

        return;
    }

    const progress = getQuizProgress();
    const progressText = document.createElement("p");
    progressText.className = "muted";
    progressText.textContent = `Question ${progress.current + 1} of ${progress.total}`;
    const questionTitle = document.createElement("h3");
    questionTitle.textContent = `What is the definition of: ${question.term}?`;

    const answerForm = document.createElement("form");

    answerForm.noValidate = true;
    answerForm.innerHTML = `
        <label for="quiz-answer">Your answer:</label>
        <input type="text" id="quiz-answer" required>
        <button type="submit">Submit Answer</button>
        <p id="quiz-message" aria-live="polite"></p>
    `;

    quizContainer.append(progressText, questionTitle, answerForm);

    answerForm.addEventListener("submit", event => {
        event.preventDefault();

        const answer = document.getElementById("quiz-answer").value.trim();

        if (!answer) {
            showMessage(document.getElementById("quiz-message"), "Please enter an answer.", "error");
            return;
        }

        const correct = checkAnswer(answer);

        const feedback = document.createElement("p");
        feedback.setAttribute("role", "status");
        showMessage(feedback, correct ? "Correct!" : `Incorrect! Answer: ${question.definition}`, correct ? "success" : "error");

        quizContainer.appendChild(feedback);

        answerForm.remove();

        const nextButton = document.createElement("button");
        nextButton.textContent = getCurrentQuestion() ? "Next Question" : "See Results";

        nextButton.addEventListener("click", renderQuiz);
        quizContainer.appendChild(nextButton);
    });
}

// Search dictionary API
dictionaryForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (searchButton.disabled) return;
    const word = wordInput.value.trim();

    apiResult.innerHTML = "";

    const validation = validateWord(word);
    if (!validation.valid) {
        showMessage(apiStatus, validation.message, "error");
        return;
    }

    // Loading state
    showMessage(apiStatus, "Loading...", "loading");
    searchButton.disabled = true;

    try {
        const result = await searchWord(word);

        // Empty state
        if (!result || result.meanings.length === 0) {
            showMessage(apiStatus, "No definitions found. Try another word.", "empty");
            return;
        }

        // Success state
        showMessage(apiStatus, "Word found successfully!", "success");

        const title = document.createElement("h3");
        title.textContent = result.word;

        const phonetic = document.createElement("p");
        phonetic.textContent = `Pronunciation: ${result.phonetic}`;

        apiResult.append(title, phonetic);

        result.meanings.forEach(meaning => {
            const article = document.createElement("article");

            const part = document.createElement("h4");
            part.textContent = meaning.partOfSpeech;

            const definition = document.createElement("p");
            definition.textContent = meaning.definition;

            const example = document.createElement("p");
            example.textContent = `Example: ${meaning.example}`;

            article.append(part, definition, example);
            apiResult.appendChild(article);
        });

    } catch (error) {
        // Error state
        showMessage(apiStatus, error.message, "error");
    } finally {
        searchButton.disabled = false;
    }
});
