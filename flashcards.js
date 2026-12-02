/*
Student Names: Zhiger Serik, Azamat Baltabay, Rassul Rymtay
Student IDs: 240116031, 240116023, 240116038
Course: PED 379 — Web Programming
Section: 03 P
Assignment: Midterm 2 Project
*/

// Store all study sets
let studySets = [];
let lastId = 0;
let storageBlocked = false;

// Keep numeric IDs unique even when two items are created quickly.
function createId() {
    lastId = Math.max(Date.now(), lastId + 1);
    return lastId;
}

// Create a new study set
export function createStudySet(title, description) {
    const newSet = {
        id: createId(),
        title: title,
        description: description,
        cards: []
    };

    studySets.push(newSet);

    return newSet;
}

// Get all study sets
export function getStudySets() {
    return studySets;
}

// Find a study set by ID
export function getStudySetById(id) {
    return studySets.find(set => set.id === Number(id));
}

// Delete a study set
export function deleteStudySet(id) {
    studySets = studySets.filter(
        set => set.id !== Number(id)
    );
}

// Add a flashcard to a study set
export function addFlashcard(setId, term, definition) {
    const set = getStudySetById(setId);

    if (!set) {
        return false;
    }

    const newCard = {
        id: createId(),
        term: term,
        definition: definition
    };

    set.cards.push(newCard);

    return newCard;
}

// Delete a flashcard
export function deleteFlashcard(setId, cardId) {
    const set = getStudySetById(setId);

    if (!set) {
        return;
    }

    set.cards = set.cards.filter(
        card => card.id !== Number(cardId)
    );
}


// Save study sets in browser storage.
export function saveStudySets() {
    if (storageBlocked) return false;

    try {
        localStorage.setItem("memolearn-sets", JSON.stringify(studySets));
        return true;
    } catch (error) {
        return false;
    }
}

// Load study sets when the page opens.
export function loadStudySets() {
    try {
        const savedSets = localStorage.getItem("memolearn-sets");
        if (!savedSets) return true;

        const parsed = JSON.parse(savedSets);
        if (!Array.isArray(parsed) || !parsed.every(set =>
            set && Number.isSafeInteger(set.id) &&
            typeof set.title === "string" &&
            Array.isArray(set.cards) &&
            set.cards.every(card => card && Number.isSafeInteger(card.id) &&
                typeof card.term === "string" && typeof card.definition === "string")
        )) {
            throw new Error("Invalid saved data");
        }

        studySets = parsed;
        for (const set of studySets) {
            lastId = Math.max(lastId, set.id);
            for (const card of set.cards) {
                lastId = Math.max(lastId, card.id);
            }
        }
        return true;
    } catch (error) {
        // Do not overwrite unreadable saved data.
        storageBlocked = true;
        return false;
    }
}
