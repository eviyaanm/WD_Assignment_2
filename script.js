// ===== Things you can change =====
var whatsappNumber = "919177711912";   // country code 91 + number
var morningPrice = 1200;               // per hour, before 4 PM
var eveningPrice = 1500;               // per hour, 4 PM onwards
// =================================

var selectedCourt = "";
var selectedSlots = [];   // each item: { time, price }

// Turn an hour number (like 17) into text (like "5:00 PM")
function hourToText(hour) {
  var ampm = hour >= 12 ? "PM" : "AM";
  var h = hour % 12;
  if (h === 0) {
    h = 12;
  }
  return h + ":00 " + ampm;
}

// ----- Step 1: courts -----
var courtButtons = document.querySelectorAll(".court");

for (var i = 0; i < courtButtons.length; i++) {
  courtButtons[i].addEventListener("click", function () {
    for (var j = 0; j < courtButtons.length; j++) {
      courtButtons[j].classList.remove("selected");
    }
    this.classList.add("selected");
    selectedCourt = this.getAttribute("data-name");
    updateSummary();
  });
}

// ----- Step 2: date and time slots -----
var dateInput = document.getElementById("date");

// Do not allow dates in the past
dateInput.min = new Date().toISOString().split("T")[0];
dateInput.addEventListener("change", updateSummary);

// Make slot buttons from hour "start" up to (not including) hour "end"
function makeSlots(start, end, price, boxId) {
  var box = document.getElementById(boxId);

  for (var hour = start; hour < end; hour++) {
    var btn = document.createElement("button");
    btn.className = "slot";
    btn.textContent = hourToText(hour);
    btn.setAttribute("data-time", hourToText(hour) + " - " + hourToText(hour + 1));
    btn.setAttribute("data-price", price);

    btn.addEventListener("click", function () {
      this.classList.toggle("selected");
      collectSlots();
      updateSummary();
    });

    box.appendChild(btn);
  }
}

// Look at all the slot buttons and remember the selected ones
function collectSlots() {
  selectedSlots = [];
  var all = document.querySelectorAll(".slot.selected");
  for (var i = 0; i < all.length; i++) {
    selectedSlots.push({
      time: all[i].getAttribute("data-time"),
      price: Number(all[i].getAttribute("data-price"))
    });
  }
}

makeSlots(5, 16, morningPrice, "morning-slots");   // 5 AM to 4 PM
makeSlots(16, 23, eveningPrice, "evening-slots");  // 4 PM to 11 PM

// ----- Step 3: summary and total -----
var summaryBox = document.getElementById("summary");

function getTotal() {
  var total = 0;
  for (var i = 0; i < selectedSlots.length; i++) {
    total = total + selectedSlots[i].price;
  }
  return total;
}

function getSlotText() {
  var times = [];
  for (var i = 0; i < selectedSlots.length; i++) {
    times.push(selectedSlots[i].time);
  }
  return times.join(", ");
}

function updateSummary() {
  var html = "";
  html += "<p><strong>Court:</strong> " + (selectedCourt || "not chosen yet") + "</p>";
  html += "<p><strong>Date:</strong> " + (dateInput.value || "not chosen yet") + "</p>";
  html += "<p><strong>Time slots:</strong> " + (getSlotText() || "not chosen yet") + "</p>";
  html += "<p><strong>Total: Rs " + getTotal() + "</strong> (pay at the venue)</p>";
  summaryBox.innerHTML = html;
}

updateSummary();

// ----- Book on WhatsApp -----
var error = document.getElementById("error");

document.getElementById("book-btn").addEventListener("click", function () {
  var name = document.getElementById("name").value.trim();

  // Check that everything is filled
  if (selectedCourt === "") {
    error.textContent = "Please choose a court.";
    return;
  }
  if (dateInput.value === "") {
    error.textContent = "Please pick a date.";
    return;
  }
  if (selectedSlots.length === 0) {
    error.textContent = "Please pick at least one time slot.";
    return;
  }
  if (name === "") {
    error.textContent = "Please enter your name.";
    return;
  }

  error.textContent = "";

  var text =
    "Hi, I want to book " + selectedCourt + " on " + dateInput.value +
    " at " + getSlotText() + ".\n" +
    "Name: " + name + "\n" +
    "Total: Rs " + getTotal();

  var link = "https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent(text);
  window.open(link, "_blank");
});