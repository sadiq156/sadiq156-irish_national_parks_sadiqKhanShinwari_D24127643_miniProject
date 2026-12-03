/*
   Irish National Parks - JavaScript File
*/

/*
   REUSABLE FUNCTIONS (Parameters + Return Values)
*/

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
    return totalHours; // returns the calculated result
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


/* 
   WEB API & JSON (Live Weather on parks.html)
*/

const weatherSelect = document.getElementById("weather_park_select");
const weatherResult = document.getElementById("weather_result");

// Only run this code if the weather dropdown exists on the current page
if (weatherSelect) {
    weatherSelect.addEventListener("change", function () {
        let selectedPark = weatherSelect.value;

        // Reset box if the user picks the default blank option
        if (selectedPark === "") {
            weatherResult.className = "weather_result";
            weatherResult.innerHTML = "<p>Select a park from the dropdown above to view live weather conditions.</p>";
            return;
        }

        // Match the selected park to its latitude, longitude, and full name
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

        // Show loading message while waiting for the API
        weatherResult.innerHTML = "<p>Loading live weather for " + parkName + "...</p>";

        // Build the free Open-Meteo API URL
        let apiUrl = "https://api.open-meteo.com/v1/forecast?latitude=" + latitude + "&longitude=" + longitude + "&current_weather=true";

        // Fetch JSON data from the public API
        fetch(apiUrl)
            .then(function (response) {
                return response.json();
            })
            .then(function (data) {
                let temperature = data.current_weather.temperature;
                let windSpeed = data.current_weather.windspeed;
                let advice = getWeatherAdvice(windSpeed);

                // Highlight box in red if wind speed is over 30 km/h
                if (windSpeed > 30) {
                    weatherResult.className = "weather_result weather_alert";
                } else {
                    weatherResult.className = "weather_result";
                }

                // Update the DOM with the live JSON weather data
                weatherResult.innerHTML =
                    "<h3>" + parkName + "  Live Conditions</h3>" +
                    "<p><strong>Temperature:</strong> " + temperature + " &deg;C</p>" +
                    "<p><strong>Wind Speed:</strong> " + windSpeed + " km/h</p>" +
                    "<p><strong>Trail Advice:</strong> " + advice + "</p>";
            })
            .catch(function () {
                weatherResult.innerHTML = "<p>Sorry, live weather could not be loaded right now. Please check your internet connection.</p>";
            });
    });
}


/* 
   jQUERY VALIDATION & OBJECT (Trip Form on planner.html)
    */

$(document).ready(function () {
    // Only run validation if the trip form exists on the current page
    if ($("#trip_form").length) {
        $("#trip_form").validate({
            // Validation rules for 5 input types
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
            // Custom error messages shown to the user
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
            // Place radio button error neatly inside #difficulty_error
            errorPlacement: function (error, element) {
                if (element.attr("name") === "difficulty") {
                    error.appendTo("#difficulty_error");
                } else {
                    error.insertAfter(element);
                }
            },
            // Runs when all 5 form fields pass validation
            submitHandler: function (form) {
                let hikerValue = document.getElementById("hiker_name").value;
                let parkValue = document.getElementById("park_select").value;
                let daysValue = Number(document.getElementById("trip_days").value);
                let difficultyValue = document.querySelector('input[name="difficulty"]:checked').value;
                let notesValue = document.getElementById("trip_notes").value;

                // Call reusable function to calculate total hiking hours
                let totalHours = calculateHikingHours(daysValue, difficultyValue);

                // Store the trip details inside a single JavaScript Object
                let tripPlan = {
                    hiker: hikerValue,
                    park: parkValue,
                    days: daysValue,
                    difficulty: difficultyValue,
                    notes: notesValue,
                    estimatedHours: totalHours
                };

                // Update the DOM to display the Object's properties
                let summaryBox = document.getElementById("trip_summary");
                summaryBox.innerHTML =
                    "<p><strong>Hiker:</strong> " + tripPlan.hiker + "</p>" +
                    "<p><strong>Destination:</strong> " + tripPlan.park + "</p>" +
                    "<p><strong>Duration:</strong> " + tripPlan.days + " day(s)</p>" +
                    "<p><strong>Trail Grade:</strong> " + tripPlan.difficulty + "</p>" +
                    "<p><strong>Estimated Hiking Time:</strong> " + tripPlan.estimatedHours + " hours total</p>" +
                    "<p><strong>Must-See Notes:</strong> " + tripPlan.notes + "</p>";
            }
        });
    }
});


/* 
   ARRAYS (Add & Delete) & DOM MANIPULATION (planner.html)
    */

// Simple array of hiking items/attractions (no search needed)
let hikeChecklist = ["Waterproof Jacket"];

const checklistInput = document.getElementById("checklist_input");
const addChecklistBtn = document.getElementById("add_checklist_btn");
const checklistList = document.getElementById("checklist_list");

// Helper function to create one <li> row with a Remove button
function createChecklistRow(itemText, index) {
    let li = document.createElement("li");

    let span = document.createElement("span");
    span.textContent = itemText;

    let deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Remove";
    deleteBtn.className = "btn_delete";

    // Event listener to delete item from the array and re-render the list
    deleteBtn.addEventListener("click", function () {
        hikeChecklist.splice(index, 1); // removes 1 item at this index
        displayChecklist(); // updates the DOM
    });

    li.appendChild(span);
    li.appendChild(deleteBtn);
    return li;
}

// Displays all items from the hikeChecklist array on the page
function displayChecklist() {
    checklistList.innerHTML = ""; // clear current list before redrawing

    for (let i = 0; i < hikeChecklist.length; i++) {
        let row = createChecklistRow(hikeChecklist[i], i);
        checklistList.appendChild(row);
    }
}

// Only run checklist code if the checklist exists on the current page
if (addChecklistBtn && checklistList) {
    // Show the starter items when the page loads
    displayChecklist();

    // Event listener to add a new item to the array
    addChecklistBtn.addEventListener("click", function () {
        let newItem = checklistInput.value.trim();

        if (newItem === "") {
            alert("Please enter a trail, attraction, or gear item first.");
            return;
        }

        hikeChecklist.push(newItem); // adds item to the end of the array
        checklistInput.value = ""; // clears the text box
        displayChecklist(); // updates the DOM
    });
}