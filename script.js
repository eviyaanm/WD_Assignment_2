// ===== Things you can change =====
var whatsappNumber = "919177711912";   // country code 91 + number
var morningPrice = 1200;               // per hour, morning slots
var eveningPrice = 1500;               // per hour, evening slots
// =================================

// This tells the CSS that JavaScript is working (needed for the scroll animation)
document.documentElement.classList.add("js");

var selectedCourt = "";
var selectedSlots = [];   // each item: { time, price }
var lastTotal = 0;

// Turn an hour number (like 17) into text (like "5:00 PM")
function hourToText(hour) {
  var ampm = hour >= 12 ? "PM" : "AM";
  var h = hour % 12;
  if (h === 0) {
    h = 12;
  }
  return h + ":00 " + ampm;
}

// ----- Keyboard press animation for every button with class "key" -----
document.addEventListener("click", function (event) {
  var key = event.target.closest(".key");
  if (key) {
    key.classList.remove("pop");
    void key.offsetWidth;          // restarts the animation
    key.classList.add("pop");
  }
});

document.addEventListener("animationend", function (event) {
  event.target.classList.remove("pop");
});

// ----- Sections fade in when you scroll to them -----
var revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  var observer = new IntersectionObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].isIntersecting) {
        entries[i].target.classList.add("visible");
      }
    }
  }, { threshold: 0.1 });

  for (var i = 0; i < revealItems.length; i++) {
    observer.observe(revealItems[i]);
  }
} else {
  for (var i = 0; i < revealItems.length; i++) {
    revealItems[i].classList.add("visible");
  }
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

// Make slot buttons. Each slot starts at "start" hour and the last slot starts at "end" - 1
function makeSlots(start, end, price, boxId) {
  var box = document.getElementById(boxId);

  for (var hour = start; hour < end; hour++) {
    var btn = document.createElement("button");
    btn.className = "slot key";
    btn.textContent = hourToText(hour) + " - " + hourToText(hour + 1);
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

makeSlots(5, 11, morningPrice, "morning-slots");   // 5 AM to 11 AM
makeSlots(16, 23, eveningPrice, "evening-slots");  // 4 PM to 11 PM

// Clear slots button
document.getElementById("clear-btn").addEventListener("click", function () {
  var all = document.querySelectorAll(".slot.selected");
  for (var i = 0; i < all.length; i++) {
    all[i].classList.remove("selected");
  }
  collectSlots();
  updateSummary();
});

// ----- Step 3: summary, total and progress bar -----
var summaryBox = document.getElementById("summary");
var progressBar = document.getElementById("progress-bar");
var progressText = document.getElementById("progress-text");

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

// One line of the summary. A tick shows when that part is done.
function makeRow(label, value, done) {
  var cls = done ? "row done" : "row";
  var tick = done ? "&#10003;" : "&#9675;";
  return "<p class='" + cls + "'><span class='tick'>" + tick + "</span><strong>" + label + ":</strong> " + value + "</p>";
}

function updateSummary() {
  var hasCourt = selectedCourt !== "";
  var hasDate = dateInput.value !== "";
  var hasSlots = selectedSlots.length > 0;
  var total = getTotal();

  var html = "";
  html += makeRow("Court", selectedCourt || "not chosen yet", hasCourt);
  html += makeRow("Date", dateInput.value || "not chosen yet", hasDate);
  html += makeRow("Time slots", getSlotText() || "not chosen yet", hasSlots);
  html += "<p class='total'>Total: Rs <span id='total-num'>" + total + "</span> <span class='small'>(pay at the venue)</span></p>";
  summaryBox.innerHTML = html;

  // Small bounce when the total changes
  if (total !== lastTotal) {
    document.getElementById("total-num").classList.add("bump");
    lastTotal = total;
  }

  // Progress bar
  var done = 0;
  if (hasCourt) { done++; }
  if (hasDate) { done++; }
  if (hasSlots) { done++; }
  progressBar.style.width = (done / 3 * 100) + "%";
  progressText.textContent = done + " of 3 steps done";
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