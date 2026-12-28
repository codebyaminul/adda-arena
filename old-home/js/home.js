// HOME PAGE
// Four small parts: 1) slot board  2) squad finder  3) games list  4) refund calculator


// ---------- 1. SLOT BOARD ----------

let chosenDay = 0;       // 0 = today, 1 = tomorrow, and so on
let chosenZone = null;   // one item from the zones list
let chosenSlot = null;   // one item from the slots list
let quantity = 1;        // how many seats (or rooms)

const dayButtons = document.getElementById("day-buttons");
const boardBody = document.getElementById("board-body");
const summary = document.getElementById("summary");
const quantityBox = document.getElementById("quantity-box");
const quantityText = document.getElementById("quantity");
const bookButton = document.getElementById("book-button");

// Returns the real date: 0 gives today, 1 gives tomorrow, and so on
function getDate(dayNumber) {
  const date = new Date();
  date.setDate(date.getDate() + dayNumber);
  return date;
}

// Returns the name of a day: Today, Tomorrow, or something like "Wed 30"
function getDayName(dayNumber) {
  if (dayNumber === 0) return "Today";
  if (dayNumber === 1) return "Tomorrow";

  const date = getDate(dayNumber);
  const weekday = date.toLocaleDateString("en-GB", { weekday: "short" });
  return weekday + " " + date.getDate();
}

// Returns how many seats are free. Later days have fewer bookings.
function getSeatsLeft(dayNumber, slotNumber, zone) {
  const booked = Math.max(0, bookedToday[zone.id][slotNumber] - dayNumber * 2);
  return zone.capacity - booked;
}

// A slot is over if it is today and its start time has passed
function isSlotOver(dayNumber, slot) {
  return dayNumber === 0 && new Date().getHours() >= slot.startHour;
}

function showDays() {
  dayButtons.innerHTML = "";

  for (let day = 0; day < 5; day++) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = getDayName(day);
    button.setAttribute("aria-pressed", day === chosenDay);

    button.addEventListener("click", function () {
      chosenDay = day;
      chosenZone = null;
      chosenSlot = null;
      dayButtons.querySelector("[aria-pressed=true]").setAttribute("aria-pressed", "false");
      button.setAttribute("aria-pressed", "true");
      showBoard();
      showSummary();
    });

    dayButtons.appendChild(button);
  }
}

function showBoard() {
  boardBody.innerHTML = "";

  slots.forEach(function (slot, slotNumber) {
    const row = document.createElement("tr");
    row.innerHTML = "<th scope='row'>" + slot.label + "</th>";

    zones.forEach(function (zone) {
      const left = getSeatsLeft(chosenDay, slotNumber, zone);
      const over = isSlotOver(chosenDay, slot);

      const button = document.createElement("button");
      button.type = "button";
      button.className = "slot";
      button.setAttribute("aria-pressed", "false");

      if (over) {
        button.textContent = "Over";
        button.disabled = true;
      } else if (left === 0) {
        button.textContent = "Full";
        button.disabled = true;
      } else {
        button.textContent = left + " left";
      }

      button.setAttribute("aria-label", zone.name + ", " + slot.label + ", " + button.textContent);

      button.addEventListener("click", function () {
        // Un-mark the old choice, then mark this one
        const old = boardBody.querySelector("[aria-pressed=true]");
        if (old) old.setAttribute("aria-pressed", "false");
        button.setAttribute("aria-pressed", "true");

        chosenZone = zone;
        chosenSlot = slot;
        quantity = 1;
        showSummary();
      });

      const cell = document.createElement("td");
      cell.appendChild(button);
      row.appendChild(cell);
    });

    boardBody.appendChild(row);
  });
}

function showSummary() {
  const nothingChosen = chosenZone === null;
  quantityBox.hidden = nothingChosen;
  bookButton.disabled = nothingChosen;

  if (nothingChosen) {
    summary.textContent = "Pick a time to see the price.";
    bookButton.textContent = "Book a slot";
    return;
  }

  const total = chosenZone.price * quantity;
  summary.textContent = chosenZone.name + ", " + getDayName(chosenDay) + ", " + chosenSlot.label;
  quantityText.textContent = quantity + " " + chosenZone.unit + (quantity > 1 ? "s" : "");
  bookButton.textContent = "Book for ৳" + total;
}

function changeQuantity(change) {
  const slotNumber = slots.indexOf(chosenSlot);
  const left = getSeatsLeft(chosenDay, slotNumber, chosenZone);
  const newQuantity = quantity + change;

  // Validation: at least 1, and never more than what is free
  if (newQuantity >= 1 && newQuantity <= left) {
    quantity = newQuantity;
    showSummary();
  }
}

document.getElementById("less").addEventListener("click", function () { changeQuantity(-1); });
document.getElementById("more").addEventListener("click", function () { changeQuantity(1); });

bookButton.addEventListener("click", function () {
  // Save the choice in the browser. The checkout page will read it from here.
  const booking = {
    zone: chosenZone.name,
    date: getDate(chosenDay).toDateString(),
    slot: chosenSlot.label,
    quantity: quantity,
    total: chosenZone.price * quantity
  };
  localStorage.setItem("booking", JSON.stringify(booking));
  summary.textContent = "Slot saved. The checkout page is built in the next step.";
});


// ---------- 2. SQUAD FINDER ----------

const squadGame = document.getElementById("squad-game");
const chairs = document.getElementById("chairs");
const findButton = document.getElementById("find-button");
const squadMessage = document.getElementById("squad-message");

games.forEach(function (game, number) {
  const option = document.createElement("option");
  option.value = number;
  option.textContent = game.name;
  squadGame.appendChild(option);
});
squadGame.value = 1; // start with PUBG

// Draws one chair for each player. The first chair is always "You".
function showChairs(teammates) {
  const game = games[squadGame.value];
  chairs.innerHTML = "";

  for (let i = 0; i < game.players; i++) {
    const chair = document.createElement("li");

    if (i === 0) {
      chair.textContent = "You";
      chair.className = "taken";
    } else if (teammates[i - 1]) {
      chair.textContent = teammates[i - 1];
      chair.className = "taken";
    } else {
      chair.textContent = "Open";
    }
    chairs.appendChild(chair);
  }
}

function resetSquad() {
  const needed = games[squadGame.value].players - 1;
  showChairs([]);
  findButton.textContent = needed === 1 ? "Find an opponent" : "Find " + needed + " players";
  squadMessage.textContent = "";
}

// Mix the list randomly (Fisher-Yates shuffle) and return a new list
function shuffle(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

findButton.addEventListener("click", function () {
  const game = games[squadGame.value];
  const found = shuffle(waitingPlayers).slice(0, game.players - 1);
  let seated = 0;

  findButton.disabled = true;
  squadGame.disabled = true;
  squadMessage.textContent = "Looking for players…";
  showChairs([]);

  // Seat one player every half second
  const timer = setInterval(function () {
    seated++;
    showChairs(found.slice(0, seated));

    if (seated === found.length) {
      clearInterval(timer);
      findButton.disabled = false;
      squadGame.disabled = false;
      findButton.textContent = "Find again";
      squadMessage.textContent = "You're playing " + game.name + " with " + found.join(", ") + ".";
    }
  }, 500);
});

squadGame.addEventListener("change", resetSquad);


// ---------- 3. GAMES LIST AND WISHLIST ----------

const gameList = document.getElementById("game-list");
let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

games.forEach(function (game) {
  const item = document.createElement("li");
  item.innerHTML =
    "<div><h3>" + game.name + "</h3><p>" + game.type + ", " + game.zone + "</p></div>" +
    "<button type='button' class='save'></button>";

  const saveButton = item.querySelector(".save");

  function showSaved() {
    const saved = wishlist.includes(game.name);
    saveButton.textContent = saved ? "Saved" : "Save";
    saveButton.setAttribute("aria-pressed", saved);
    saveButton.setAttribute("aria-label", (saved ? "Remove " : "Save ") + game.name);
  }

  saveButton.addEventListener("click", function () {
    if (wishlist.includes(game.name)) {
      wishlist = wishlist.filter(function (name) { return name !== game.name; });
    } else {
      wishlist.push(game.name);
    }
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
    showSaved();
  });

  showSaved();
  gameList.appendChild(item);
});


// ---------- 4. REFUND CALCULATOR ----------

const paidInput = document.getElementById("paid");

function showRefund() {
  const paid = Number(paidInput.value);
  const refund = paid * REFUND_PERCENT / 100;

  document.getElementById("paid-text").textContent = "৳" + paid;
  document.getElementById("refund-text").textContent = "৳" + refund;
  document.getElementById("kept-text").textContent = "৳" + (paid - refund);
}

paidInput.addEventListener("input", showRefund);


// ---------- START THE PAGE ----------

// If the last slot of today has started, open the board on tomorrow
if (isSlotOver(0, slots[slots.length - 1])) {
  chosenDay = 1;
}

showDays();
showBoard();
showSummary();
resetSquad();
showRefund();
