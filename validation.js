/*
Student Names: Zhiger Serik, Azamat Baltabay, Rassul Rymtay
Student IDs: 240116031, 240116023, 240116038
Course: PED 379 — Web Programming
Section: 03 P
Assignment: Midterm 2 Project
*/

// Validate study set form
export function validateStudySet(title, description = "") {
    if (!title || title.trim() === "") {
        return {
            valid: false,
            message: "Please enter a study set title."
        };
    }

    if (title.trim().length < 3) {
        return {
            valid: false,
            message: "Title must contain at least 3 characters."
        };
    }

    if (title.trim().length > 50) {
        return {
            valid: false,
            message: "Title cannot exceed 50 characters."
        };
    }

    if (description.trim().length > 250) {
        return { valid: false, message: "Description cannot exceed 250 characters." };
    }

    return {
        valid: true,
        message: "Validation successful!"
    };
}

// Validate flashcard form
export function validateFlashcard(term, definition) {
    if (!term.trim() || !definition.trim()) {
        return {
            valid: false,
            message: "Both term and definition are required."
        };
    }

    if (term.trim().length > 100 || definition.trim().length > 500) {
        return {
            valid: false,
            message: "Term: maximum 100 characters. Definition: maximum 500 characters."
        };
    }

    return {
        valid: true,
        message: "Flashcard is valid!"
    };
}

// Validate an English dictionary search.
export function validateWord(word) {
    if (!word.trim()) {
        return { valid: false, message: "Please enter a word." };
    }
    if (!/^[a-zA-Z]+(?:['-][a-zA-Z]+)*$/.test(word) || word.length > 60) {
        return { valid: false, message: "Enter one English word (up to 60 letters)." };
    }
    return { valid: true, message: "" };
}
