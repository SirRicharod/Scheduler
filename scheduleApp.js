// !🕒 Advanced Exercise: Event Scheduler with Countdown & Live Clock Goal
// ! Build a small webpage where the user can:

// -------------------------------------------------------------------------------------------------------------------------------------------------------------
// * See the current date and time (live updating clock).

const localeEl = document.getElementById("localeSelect");
const clock = document.getElementById("clock");

const displayCurrentTime = () => {
    const currentTime = new Date().toLocaleString(localeEl.value);
    clock.innerHTML = currentTime;
};

// Display current time before interval
displayCurrentTime();
// Change time every second
setInterval(displayCurrentTime, 1000);
// Immediately change time when changing the locale value
localeEl.addEventListener("change", () => {
    displayCurrentTime();
});

// -------------------------------------------------------------------------------------------------------------------------------------------------------------
// Helper Functions for localStorage
// -------------------------------------------------------------------------------------------------------------------------------------------------------------

const getEventsFromStorage = () => {
    try {
        const stored = localStorage.getItem("eventData");
        if (stored) {
            const parsed = JSON.parse(stored);
            return Array.isArray(parsed) ? parsed : [];
        }
    } catch (e) {
        console.error("Error reading from localStorage:", e);
    }
    return [];
};

const saveEventsToStorage = (events) => {
    try {
        localStorage.setItem("eventData", JSON.stringify(events));
    } catch (e) {
        console.error("Error saving to localStorage:", e);
    }
};

// -------------------------------------------------------------------------------------------------------------------------------------------------------------
// Helper Functions for Countdown Calculations
// -------------------------------------------------------------------------------------------------------------------------------------------------------------

const calculateTimeDifference = (target) => {
    return new Date(target).getTime() - new Date().getTime();
};

const formatCountdown = (distance) => {
    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);
    
    return { days, hours, minutes, seconds };
};

// -------------------------------------------------------------------------------------------------------------------------------------------------------------

// * Enter a future date and time (like a meeting or deadline).

// Handle event form submission
const eventForm = document.getElementById("eventForm");

eventForm.addEventListener("submit", (data) => {
    // Prevent default form submission behavior
    data.preventDefault();

    // Extract event name and date from form
    const eventName = data.target.event.value.trim();
    const eventDate = data.target.date.value;

    // Validate inputs
    if (!eventName || !eventDate) {
        alert("Please enter both event name and date.");
        return;
    }

    // Validate that the date is in the future
    const selectedDate = new Date(eventDate);
    if (selectedDate <= new Date()) {
        alert("Please select a future date.");
        return;
    }

    const eventData = {
        event: eventName,
        date: eventDate
    };

    // Get existing events and add new one
    const currentEvents = getEventsFromStorage();
    currentEvents.push(eventData);

    // Save updated events array to localStorage
    saveEventsToStorage(currentEvents);

    // Clear form after submission
    data.target.reset();

    // Display all countdowns
    displayCountdowns();
});

// -------------------------------------------------------------------------------------------------------------------------------------------------------------

// * Display a countdown to that event (days, hours, minutes, seconds).
// * Use getTime() to calculate the difference between now and the chosen event.
// * Show a message when the event time arrives.

const countdownList = document.getElementById("countdownList");

// Store active intervals to prevent memory leaks
let activeIntervals = [];

const displayCountdowns = () => {
    // Clear all existing intervals to prevent memory leaks
    activeIntervals.forEach(intervalId => clearInterval(intervalId));
    activeIntervals = [];

    const currentEvents = getEventsFromStorage();

    // Reset list contents
    countdownList.innerHTML = "";

    // Add each element in local storage
    currentEvents.forEach((event, index) => {
        const li = document.createElement("li");
        
        // Create delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.className = "deleteBtn";
        deleteBtn.innerHTML = "⛌";
        deleteBtn.addEventListener("click", () => deleteEntry(index));

        // Create countdown text span
        const countdownText = document.createElement("span");

        const updateCountdown = () => {
            const distance = calculateTimeDifference(event.date);

            if (distance > 0) {
                const { days, hours, minutes, seconds } = formatCountdown(distance);
                countdownText.innerHTML = `${event.event}: ${days}d ${hours}h ${minutes}m ${seconds}s`;
            } else {
                countdownText.innerHTML = `${event.event}: ❌ EXPIRED`;
                // Stop updating this countdown when expired
                const intervalIndex = activeIntervals.indexOf(intervalId);
                if (intervalIndex > -1) {
                    clearInterval(intervalId);
                    activeIntervals.splice(intervalIndex, 1);
                }
            }
        };

        // Initial display
        updateCountdown();

        // Update every second
        const intervalId = setInterval(updateCountdown, 1000);
        activeIntervals.push(intervalId);

        // Append elements to list item
        li.appendChild(countdownText);
        li.appendChild(deleteBtn);
        countdownList.appendChild(li);
    });
};

// Run once to display countdowns on startup
displayCountdowns();

// -------------------------------------------------------------------------------------------------------------------------------------------------------------

const deleteEntry = (index) => {
    const currentEvents = getEventsFromStorage();
    currentEvents.splice(index, 1);
    saveEventsToStorage(currentEvents);
    displayCountdowns();
};