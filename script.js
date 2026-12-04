// ===== Things you can change =====
var whatsappNumber = "910000000000";   // court's WhatsApp number (country code + number)
var morningPrice = 1200;               // price per hour in the morning
var eveningPrice = 1500;               // price per hour in the evening

var morningSlots = ["6:00 AM", "7:00 AM", "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM"];
var eveningSlots = ["4:00 PM", "5:00 PM", "6:00 PM", "7:00 PM", "8:00 PM", "9:00 PM"];

var refreshments = [
  { name: "Water bottle", price: 20 },
  { name: "Soda", price: 40 },
  { name: "Sports drink", price: 60 },
  { name: "Energy drink", price: 120 },
  { name: "Protein bar", price: 80 },
  { name: "Paddle rental", price: 100 }
];
// ==================================

var selectedCourt = "";
var selectedSlots = [];     // list of objects: { time, price }
var quantities = [];        // how many of each refreshment

// Fill the quantity list with zeros
for (var i = 0; i < refreshments.length; i++) {
  quantities.push(0);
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

function makeSlots(list, price, boxId) {
  var box = document.getElementById(boxId);

  for (var i = 0; i < list.length; i++) {
    var btn = document.createElement("button");
    btn.className = "slot";
    btn.textContent = list[i] + " (Rs " + price + ")";
    btn.setAttribute("data-time", list[i]);
    btn.setAttribute("data-price", price);

    btn.addEventListener("click", function () {
      this.classList.toggle("selected");
      collectSlots();
      updateSummary();
    });

    box.appendChild(btn);
  }
}

// Look at all slot buttons and remember the selected ones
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

makeSlots(morningSlots, morningPrice, "morning-slots");
makeSlots(eveningSlots, eveningPrice, "evening-slots");

// ----- Step 3: refreshments -----
var itemsBox = document.getElementById("items");

function makeItems() {
  for (var i = 0; i < refreshments.length; i++) {
    var row = document.createElement("div");
    row.className = "item";
    row.innerHTML =
      "<span>" + refreshments[i].name + " - Rs " + refreshments[i].price + "</span>" +
      "<div class='qty'>" +
      "<button data-index='" + i + "' data-change='-1'>-</button>" +
      "<span id='qty-" + i + "'>0</span>" +
      "<button data-index='" + i + "' data-change='1'>+</button>" +
      "</div>";
    itemsBox.appendChild(row);
  }
}

makeItems();

// One click listener for all the + and - buttons
itemsBox.addEventListener("click", function (event) {
  var btn = event.target;
  if (btn.tagName !== "BUTTON") {
    return;
  }

  var index = Number(btn.getAttribute("data-index"));
  var change = Number(btn.getAttribute("data-change"));

  quantities[index] = quantities[index] + change;
  if (quantities[index] < 0) {
    quantities[index] = 0;
  }

  document.getElementById("qty-" + index).textContent = quantities[index];
  updateSummary();
});

// ----- Step 4: summary and total -----
var summaryBox = document.getElementById("summary");

function getTotals() {
  var courtTotal = 0;
  for (var i = 0; i < selectedSlots.length; i++) {
    courtTotal = courtTotal + selectedSlots[i].price;
  }

  var foodTotal = 0;
  for (var j = 0; j < refreshments.length; j++) {
    foodTotal = foodTotal + refreshments[j].price * quantities[j];
  }

  return { court: courtTotal, food: foodTotal, all: courtTotal + foodTotal };
}

function getSlotText() {
  var times = [];
  for (var i = 0; i < selectedSlots.length; i++) {
    times.push(selectedSlots[i].time);
  }
  return times.join(", ");
}

function getFoodText() {
  var lines = [];
  for (var i = 0; i < refreshments.length; i++) {
    if (quantities[i] > 0) {
      lines.push(quantities[i] + " x " + refreshments[i].name);
    }
  }
  return lines.join(", ");
}

function updateSummary() {
  var totals = getTotals();
  var html = "";

  html += "<p><strong>Court:</strong> " + (selectedCourt || "not chosen yet") + "</p>";
  html += "<p><strong>Date:</strong> " + (dateInput.value || "not chosen yet") + "</p>";
  html += "<p><strong>Time slots:</strong> " + (getSlotText() || "not chosen yet") + "</p>";
  html += "<p><strong>Court charge:</strong> Rs " + totals.court + "</p>";
  html += "<p><strong>Refreshments:</strong> " + (getFoodText() || "none") + " (Rs " + totals.food + ")</p>";
  html += "<p><strong>Total: Rs " + totals.all + "</strong></p>";

  summaryBox.innerHTML = html;
}

updateSummary();

// ----- Confirm booking on WhatsApp -----
var error = document.getElementById("error");

document.getElementById("book-btn").addEventListener("click", function () {
  var name = document.getElementById("name").value.trim();
  var phone = document.getElementById("phone").value.trim();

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
  if (name === "" || phone === "") {
    error.textContent = "Please enter your name and phone number.";
    return;
  }

  error.textContent = "";

  var totals = getTotals();
  var text =
    "Hi, I want to book a pickleball court.\n" +
    "Name: " + name + "\n" +
    "Phone: " + phone + "\n" +
    "Court: " + selectedCourt + "\n" +
    "Date: " + dateInput.value + "\n" +
    "Slots: " + getSlotText() + "\n" +
    "Refreshments: " + (getFoodText() || "none") + "\n" +
    "Total: Rs " + totals.all;

  var link = "https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent(text);
  window.open(link, "_blank");
});