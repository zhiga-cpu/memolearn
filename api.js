/*
Student Names: Zhiger Serik, Azamat Baltabay, Rassul Rymtay
Student IDs: 240116031, 240116023, 240116038
Course: PED 379 — Web Programming
Section: 03 P
Assignment: Midterm 2 Project
*/

const API_URL = "https://api.dictionaryapi.dev/api/v2/entries/en/";

// Return null for an empty result; throw an error if the request fails.
export async function searchWord(word) {
    const cleanWord = word.trim().toLowerCase();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
        const response = await fetch(
            `${API_URL}${encodeURIComponent(cleanWord)}`,
            { signal: controller.signal }
        );

        // Dictionary API returns 404 for words it cannot find.
        if (response.status === 404) return null;
        if (!response.ok) {
            throw new Error("Dictionary service is unavailable. Please try again.");
        }

        const data = await response.json();
        if (!Array.isArray(data)) {
            throw new Error("Unexpected dictionary response.");
        }
        if (data.length === 0) return null;

        const meanings = [];
        for (const entry of data) {
            for (const meaning of entry.meanings || []) {
                const first = meaning.definitions?.[0];
                if (first?.definition) {
                    meanings.push({
                        partOfSpeech: meaning.partOfSpeech,
                        definition: first.definition,
                        example: first.example || "Not available"
                    });
                }
            }
        }
        if (meanings.length === 0) return null;

        return {
            word: data[0].word,
            phonetic: data[0].phonetic ||
                data[0].phonetics?.find(item => item.text)?.text || "Not available",
            meanings: meanings
        };
    } catch (error) {
        if (error.name === "AbortError") {
            throw new Error("Request timed out. Please try again.");
        }
        if (error instanceof TypeError) {
            throw new Error("Network error. Check your internet connection.");
        }
        throw error;
    } finally {
        clearTimeout(timeout);
    }
}
