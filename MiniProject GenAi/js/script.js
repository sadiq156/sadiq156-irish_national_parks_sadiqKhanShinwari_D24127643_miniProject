/* =========================================================
   Irish National Parks - Enhanced JavaScript (miniProjectGenAI)
   ========================================================= */

/* ---------------------------------------------------------
   1. REUSABLE FUNCTIONS (Parameters + Return Values)
   --------------------------------------------------------- */

// Calculates total hiking hours based on trip days and trail difficulty
function calculateHikingHours(days, difficulty) {
    let hoursPerDay = 0;

    if (difficulty === "Easy") {
        hoursPerDay = 2;
    } else if (difficulty === "Moderate") {
        hoursPerDay = 4;
    } else if (difficulty === "Strenuous") {
        hoursPerDay = 6;
    }

    let totalHours = days * hoursPerDay;
    return totalHours;
}

// Returns a short weather tip based on wind speed (km/h)
function getWeatherAdvice(windSpeed) {
    if (windSpeed > 30) {
        return "Strong mountain winds! Avoid high exposed ridges today.";
    } else if (windSpeed > 15) {
        return "Breezy conditions. Bring a windproof jacket.";
    } else {
        return "Calm conditions. Great weather for hitting the trails.";
    }
}

// Helper functions to save and load JSON data in localStorage
function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function loadData(key) {
    let saved = localStorage.getItem(key);
    if (saved) {
        return JSON.parse(saved);
    }
    return null;
}


/* ---------------------------------------------------------
   2. SAVED TRIP BANNER ON HOME PAGE (index.html)
   --------------------------------------------------------- */

const savedTripBanner = document.getElementById("saved_trip_banner");

if (savedTripBanner) {
    let savedTrip = loadData("savedTripPlan");
    if (savedTrip) {
        savedTripBanner.hidden = false;
        savedTripBanner.innerHTML =
            "Welcome back, <strong>" + savedTrip.hiker + "</strong>! Your trip to <strong>" +
            savedTrip.park + "</strong> (" + savedTrip.days + " day(s)) is saved. " +
            "<a href=\"planner.html\">View Plan</a>";
    }
}


/* ---------------------------------------------------------
   3. WEB API & JSON (Live Weather on parks.html)
   --------------------------------------------------------- */

const weatherSelect = document.getElementById("weather_park_select");
const weatherResult = document.getElementById("weather_result");

if (weatherSelect) {
    weatherSelect.addEventListener("change", function () {
        let selectedPark = weatherSelect.value;

        if (selectedPark === "") {
            weatherResult.className = "weather_result";
            weatherResult.innerHTML = "<p>Select a park from the dropdown above to view live weather conditions.</p>";
            return;
        }

        let parkName = "";
        let latitude = 0;
        let longitude = 0;

        if (selectedPark === "wicklow") {
            parkName = "Wicklow Mountains National Park";
            latitude = 53.08;
            longitude = -6.33;
        } else if (selectedPark === "killarney") {
            parkName = "Killarney National Park";
            latitude = 52.02;
            longitude = -9.58;
        } else if (selectedPark === "connemara") {
            parkName = "Connemara National Park";
            latitude = 53.54;
            longitude = -9.94;
        } else if (selectedPark === "glenveagh") {
            parkName = "Glenveagh National Park";
            latitude = 55.00;
            longitude = -8.00;
        } else if (selectedPark === "wildnephin") {
            parkName = "Wild Nephin National Park";
            latitude = 54.01;
            longitude = -9.70;
        }

        weatherResult.innerHTML = "<p>Loading live weather for " + parkName + "...</p>";

        let apiUrl = "https://api.open-meteo.com/v1/forecast?latitude=" + latitude + "&longitude=" + longitude + "&current_weather=true";

        fetch(apiUrl)
            .then(function (response) {
                return response.json();
            })
            .then(function (data) {
                let temperature = data.current_weather.temperature;
                let windSpeed = data.current_weather.windspeed;
                let advice = getWeatherAdvice(windSpeed);

                if (windSpeed > 30) {
                    weatherResult.className = "weather_result weather_alert";
                } else {
                    weatherResult.className = "weather_result";
                }

                weatherResult.innerHTML =
                    "<h3>" + parkName + " - Live Conditions</h3>" +
                    "<p><strong>Temperature:</strong> " + temperature + " &deg;C</p>" +
                    "<p><strong>Wind Speed:</strong> " + windSpeed + " km/h</p>" +
                    "<p><strong>Trail Advice:</strong> " + advice + "</p>";
            })
            .catch(function () {
                weatherResult.innerHTML = "<p>Sorry, live weather could not be loaded right now. Please check your internet connection.</p>";
            });
    });
}


/* ---------------------------------------------------------
   4. PARK DIFFICULTY FILTER (parks.html)
   --------------------------------------------------------- */

const filterButtons = document.querySelectorAll(".filter_btn");
const parkCards = document.querySelectorAll(".park_card");
const filterStatus = document.getElementById("filter_status");

if (filterButtons.length > 0 && parkCards.length > 0) {
    filterButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            // Update active button styling
            filterButtons.forEach(function (btn) {
                btn.classList.remove("active");
            });
            button.classList.add("active");

            let selectedDifficulty = button.getAttribute("data-filter");
            let visibleCount = 0;

            // Show or hide park cards based on matching difficulty
            parkCards.forEach(function (card) {
                let cardDifficulty = card.getAttribute("data-difficulty");
                if (selectedDifficulty === "All" || cardDifficulty === selectedDifficulty) {
                    card.style.display = "block";
                    visibleCount++;
                } else {
                    card.style.display = "none";
                }
            });

            if (filterStatus) {
                filterStatus.textContent = "Showing " + visibleCount + " park(s)";
            }
        });
    });
}


/* ---------------------------------------------------------
   5. jQUERY VALIDATION, OBJECT & localStorage (planner.html)
   --------------------------------------------------------- */

const summaryBox = document.getElementById("trip_summary");
const clearTripBtn = document.getElementById("clear_trip_btn");

// Helper function to render the tripPlan Object into the DOM
function showTripSummary(tripPlan, labelText) {
    if (!summaryBox) return;

    summaryBox.innerHTML =
        "<span class=\"saved_tag\">" + labelText + "</span>" +
        "<p><strong>Hiker:</strong> " + tripPlan.hiker + "</p>" +
        "<p><strong>Destination:</strong> " + tripPlan.park + "</p>" +
        "<p><strong>Duration:</strong> " + tripPlan.days + " day(s)</p>" +
        "<p><strong>Trail Grade:</strong> " + tripPlan.difficulty + "</p>" +
        "<p><strong>Estimated Hiking Time:</strong> " + tripPlan.estimatedHours + " hours total</p>" +
        "<p><strong>Must-See Notes:</strong> " + tripPlan.notes + "</p>";

    if (clearTripBtn) {
        clearTripBtn.hidden = false;
    }
}

$(document).ready(function () {
    if ($("#trip_form").length) {
        // Restore saved trip from localStorage on page load
        let existingTrip = loadData("savedTripPlan");
        if (existingTrip) {
            showTripSummary(existingTrip, "Saved in Browser");
            $("#hiker_name").val(existingTrip.hiker);
            $("#park_select").val(existingTrip.park);
            $("#trip_days").val(existingTrip.days);
            $('input[name="difficulty"][value="' + existingTrip.difficulty + '"]').prop("checked", true);
            $("#trip_notes").val(existingTrip.notes);
        }

        // Clear saved trip button
        if (clearTripBtn) {
            clearTripBtn.addEventListener("click", function () {
                localStorage.removeItem("savedTripPlan");
                document.getElementById("trip_form").reset();
                summaryBox.innerHTML = "<p>Saved trip cleared. Submit the form on the left to create a new trip.</p>";
                clearTripBtn.hidden = true;
            });
        }

        $("#trip_form").validate({
            rules: {
                hiker_name: {
                    required: true,
                    minlength: 2
                },
                park_select: {
                    required: true
                },
                trip_days: {
                    required: true,
                    number: true,
                    min: 1,
                    max: 14
                },
                difficulty: {
                    required: true
                },
                trip_notes: {
                    required: true,
                    minlength: 5
                }
            },
            messages: {
                hiker_name: {
                    required: "Please enter your name.",
                    minlength: "Name must be at least 2 characters."
                },
                park_select: {
                    required: "Please choose a National Park."
                },
                trip_days: {
                    required: "Please enter the number of days.",
                    number: "Please enter a valid number.",
                    min: "Trip must be at least 1 day.",
                    max: "Trip cannot exceed 14 days."
                },
                difficulty: {
                    required: "Please select a trail difficulty."
                },
                trip_notes: {
                    required: "Please enter at least one trail or attraction note.",
                    minlength: "Please write at least 5 characters."
                }
            },
            errorPlacement: function (error, element) {
                if (element.attr("name") === "difficulty") {
                    error.appendTo("#difficulty_error");
                } else {
                    error.insertAfter(element);
                }
            },
            submitHandler: function () {
                let hikerValue = document.getElementById("hiker_name").value;
                let parkValue = document.getElementById("park_select").value;
                let daysValue = Number(document.getElementById("trip_days").value);
                let difficultyValue = document.querySelector('input[name="difficulty"]:checked').value;
                let notesValue = document.getElementById("trip_notes").value;

                let totalHours = calculateHikingHours(daysValue, difficultyValue);

                // Store trip details inside a JavaScript Object
                let tripPlan = {
                    hiker: hikerValue,
                    park: parkValue,
                    days: daysValue,
                    difficulty: difficultyValue,
                    notes: notesValue,
                    estimatedHours: totalHours
                };

                // Save object to localStorage and update the DOM
                saveData("savedTripPlan", tripPlan);
                showTripSummary(tripPlan, "Trip Saved!");
            }
        });
    }
});


/* ---------------------------------------------------------
   6. ARRAYS (Add & Delete) + localStorage (planner.html)
   --------------------------------------------------------- */

// Load saved checklist array from localStorage or use default starter item
let hikeChecklist = loadData("savedHikeChecklist") || ["Waterproof Jacket"];

const checklistInput = document.getElementById("checklist_input");
const addChecklistBtn = document.getElementById("add_checklist_btn");
const checklistList = document.getElementById("checklist_list");
const checklistCount = document.getElementById("checklist_count");

function createChecklistRow(itemText, index) {
    let li = document.createElement("li");

    let span = document.createElement("span");
    span.textContent = itemText;

    let deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Remove";
    deleteBtn.className = "btn_delete";

    deleteBtn.addEventListener("click", function () {
        hikeChecklist.splice(index, 1);
        saveData("savedHikeChecklist", hikeChecklist);
        displayChecklist();
    });

    li.appendChild(span);
    li.appendChild(deleteBtn);
    return li;
}

function displayChecklist() {
    checklistList.innerHTML = "";

    if (checklistCount) {
        checklistCount.textContent = hikeChecklist.length + " item(s)";
    }

    for (let i = 0; i < hikeChecklist.length; i++) {
        let row = createChecklistRow(hikeChecklist[i], i);
        checklistList.appendChild(row);
    }
}

if (addChecklistBtn && checklistList) {
    displayChecklist();

    addChecklistBtn.addEventListener("click", function () {
        let newItem = checklistInput.value.trim();

        if (newItem === "") {
            alert("Please enter a trail, attraction, or gear item first.");
            return;
        }

        hikeChecklist.push(newItem);
        saveData("savedHikeChecklist", hikeChecklist);
        checklistInput.value = "";
        displayChecklist();
    });

    // Allow pressing Enter in the input box to add an item
    checklistInput.addEventListener("keypress", function (event) {
        if (event.key === "Enter") {
            event.preventDefault();
            addChecklistBtn.click();
        }
    });
}