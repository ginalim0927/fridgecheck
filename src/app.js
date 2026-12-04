import {
  LOCALSTORAGE_KEY,
  calculateDeadline,
  calculatePackageDeadline,
  getDaysRemaining,
  getCountdownLabel,
  getUrgencyLevel,
  isValidStartingDate,
  sortItemsByUrgency,
  getSummary,
  parseInventory,
} from "./storage.js";

let foods = { source: "", sourceUrl: "", foods: [] };
let inventory = [];

const foodForm = document.getElementById("food-form");
const foodNameInput = document.getElementById("food-name");
const foodCategorySelect = document.getElementById("food-category");
const foodDateInput = document.getElementById("food-date");
const foodPackageDateInput = document.getElementById("food-package-date");
const foodDateLabel = document.getElementById("food-date-label");
const foodPreview = document.getElementById("food-preview");
const foodError = document.getElementById("food-error");
const foodStatus = document.getElementById("food-status");
const inventoryList = document.getElementById("inventory-list");
const summaryTotal = document.getElementById("summary-total");
const summaryAttention = document.getElementById("summary-attention");
const summaryOverdue = document.getElementById("summary-overdue");
const fridgeHeading = document.getElementById("fridge-heading");
const fridgeSubtitle = document.getElementById("fridge-subtitle");

function toLocalDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getTodayString() {
  return toLocalDateString(new Date());
}

function toDateFromLocalString(value) {
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7)) - 1;
  const day = Number(value.slice(8, 10));
  return new Date(year, month, day);
}

function formatDate(date) {
  return toLocalDateString(date);
}

const DATE_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatReadableDate(dateStr) {
  const date = toDateFromLocalString(dateStr);
  return `${DATE_MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

async function loadFoods() {
  const response = await fetch("./data/foods.json");
  foods = await response.json();
  const categories = Array.from(new Set(foods.foods.map((food) => food.category)));
  foodCategorySelect.innerHTML = "";
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Select a category";
  placeholder.disabled = true;
  placeholder.selected = true;
  foodCategorySelect.appendChild(placeholder);
  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    foodCategorySelect.appendChild(option);
  });
}

function getSelectedFood() {
  const category = foodCategorySelect.value;
  if (!category) return null;
  return foods.foods.find((food) => food.category === category) || null;
}

function isManualEntry(food) {
  return Boolean(food) && (food.dateType === "manual" || food.conservativeStorageDays === null);
}

function updateDateLabel() {
  const food = getSelectedFood();
  if (!food) {
    foodDateLabel.textContent = "Select a date";
    return;
  }
  let labelText = "Purchase date";
  if (food.dateType === "opening") labelText = "Opening date";
  else if (food.dateType === "cooking") labelText = "Cooking date";
  else if (food.dateType === "manual") labelText = "Expiration / best-by date";
  foodDateLabel.textContent = labelText;
}

function updateDateInputVisibility() {
  const food = getSelectedFood();
  const isManual = isManualEntry(food);
  foodDateInput.hidden = isManual;
  foodPackageDateInput.hidden = !isManual;
}

function getEffectiveDateValue() {
  const food = getSelectedFood();
  if (isManualEntry(food)) return foodPackageDateInput.value;
  return foodDateInput.value;
}

function updatePreview() {
  const category = foodCategorySelect.value;
  const food = getSelectedFood();
  const dateValue = getEffectiveDateValue();
  if (!category || !food || !dateValue) {
    foodPreview.textContent = "";
    return;
  }
  const storageDate = toDateFromLocalString(dateValue);
  const isManual = isManualEntry(food);
  const { deadline, deadlineType } = isManual
    ? { deadline: calculatePackageDeadline(storageDate), deadlineType: "package" }
    : { deadline: calculateDeadline(storageDate, food.conservativeStorageDays), deadlineType: "recommended" };
  const daysRemaining = getDaysRemaining(deadline, new Date());
  const countdownText = getCountdownLabel(daysRemaining);
  foodPreview.textContent = isManual
    ? `Expiration / best-by: ${formatDate(deadline)} (${countdownText})`
    : `Estimated expiration date: ${formatDate(deadline)} (${countdownText})`;
}

function getFoodEmoji(category) {
  switch (category) {
    case "Raw chicken or turkey": return "🍗";
    case "Raw ground meat": return "🥩";
    case "Raw steak, pork chops, or roasts": return "🥩";
    case "Raw salmon": return "🐟";
    case "Cooked meat or poultry": return "🍖";
    case "Soup and stew": return "🍲";
    case "Leftover pizza": return "🍕";
    case "Raw eggs in shell": return "🥚";
    case "Hard-boiled eggs": return "🍳";
    case "Opened deli meat": return "🥪";
    case "Bacon": return "🥓";
    case "Other": return "📦";
    default: return "🧊";
  }
}

function getUrgencyInfo(daysRemaining) {
  const level = getUrgencyLevel(daysRemaining);
  let label = "Low urgency";
  if (level === "red") label = "Overdue";
  else if (level === "orange") label = "Due today";
  else if (level === "yellow") label = "Moderate urgency";
  return { level, label };
}

function renderSummary() {
  const summary = getSummary(inventory, new Date());
  summaryTotal.textContent = String(summary.total);
  summaryAttention.textContent = String(summary.attention);
  summaryOverdue.textContent = String(summary.overdue);
  if (fridgeHeading) fridgeHeading.textContent = `My fridge (${summary.total})`;
  if (fridgeSubtitle) fridgeSubtitle.textContent = "Most urgent first";
}

function renderInventory() {
  inventoryList.innerHTML = "";
  if (inventory.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.className = "card empty-state";
    emptyLi.textContent = "Your fridge is empty. Add your first food item to start tracking.";
    inventoryList.appendChild(emptyLi);
    return;
  }
  const sorted = sortItemsByUrgency(inventory, new Date());
  sorted.forEach((item) => {
    const li = document.createElement("li");
    li.className = "card food-card";
    const emojiWrap = document.createElement("div");
    emojiWrap.className = "food-card-emoji-wrap";
    const emojiEl = document.createElement("span");
    emojiEl.className = "food-card-emoji";
    emojiEl.textContent = getFoodEmoji(item.category);
    emojiWrap.appendChild(emojiEl);
    const body = document.createElement("div");
    body.className = "food-card-body";
    const nameEl = document.createElement("h3");
    nameEl.className = "food-card-name";
    nameEl.textContent = item.name;
    const categoryEl = document.createElement("p");
    categoryEl.className = "food-card-category";
    categoryEl.textContent = `Category: ${item.category}`;
    const dateEl = document.createElement("p");
    dateEl.className = "food-card-date";
    dateEl.textContent = item.deadlineType === "package"
      ? `Expiration / best-by: ${formatReadableDate(item.deadline)}`
      : `${item.dateType === "opening" ? "Opening date" : item.dateType === "cooking" ? "Cooking date" : "Purchase date"}: ${formatReadableDate(item.storageDate)}, Estimated expiration date: ${formatReadableDate(item.deadline)}`;
    body.append(nameEl, categoryEl, dateEl);
    const right = document.createElement("div");
    right.className = "food-card-right";
    const urgencyInfo = getUrgencyInfo(getDaysRemaining(item.deadline, new Date()));
    const countdownEl = document.createElement("p");
    countdownEl.className = "food-card-countdown";
    countdownEl.textContent = getCountdownLabel(getDaysRemaining(item.deadline, new Date()));
    const urgencyEl = document.createElement("span");
    urgencyEl.className = `urgency-badge urgency-${urgencyInfo.level}`;
    urgencyEl.textContent = urgencyInfo.label;
    const removeBtn = document.createElement("button");
    removeBtn.className = "food-card-remove";
    removeBtn.type = "button";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => {
      if (!window.confirm(`Remove "${item.name}" from your fridge?`)) return;
      inventory = inventory.filter((i) => i.id !== item.id);
      saveInventory();
      renderSummary();
      renderInventory();
    });
    right.append(countdownEl, urgencyEl, removeBtn);
    li.append(emojiWrap, body, right);
    inventoryList.appendChild(li);
  });
}

function validateFoodForm() {
  const name = foodNameInput.value.trim();
  const category = foodCategorySelect.value;
  const food = getSelectedFood();
  const dateValue = getEffectiveDateValue();
  const isManual = isManualEntry(food);
  if (!name) return "Food name is required.";
  if (!category) return "Please select a category.";
  if (!dateValue) {
    return isManual ? "Please enter an expiration / best-by date." : "Please enter a valid starting date.";
  }
  if (!isValidStartingDate(dateValue, isManual, getTodayString())) {
    return "Starting date cannot be in the future.";
  }
  return null;
}

function resetForm() {
  foodNameInput.value = "";
  foodCategorySelect.value = "";
  foodDateInput.value = getTodayString();
  foodPackageDateInput.value = "";
  foodPreview.textContent = "";
  foodError.textContent = "";
  foodStatus.textContent = "";
}

function saveInventory() {
  try {
    localStorage.setItem(LOCALSTORAGE_KEY, JSON.stringify(inventory));
  } catch (error) {
    // Ignore persistence failures; the app keeps working in memory.
  }
}

function loadInventory() {
  try {
    const raw = localStorage.getItem(LOCALSTORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    inventory = parseInventory(parsed);
  } catch (error) {
    inventory = [];
  }
  renderSummary();
  renderInventory();
}

function handleAdd(event) {
  event.preventDefault();
  const error = validateFoodForm();
  if (error) {
    foodError.textContent = error;
    foodStatus.textContent = "";
    return;
  }
  const category = foodCategorySelect.value;
  const food = getSelectedFood();
  const dateValue = getEffectiveDateValue();
  const storageDate = toDateFromLocalString(dateValue);
  const isManual = isManualEntry(food);
  const { deadline, deadlineType } = isManual
    ? { deadline: calculatePackageDeadline(storageDate), deadlineType: "package" }
    : { deadline: calculateDeadline(storageDate, food.conservativeStorageDays), deadlineType: "recommended" };
  inventory.push({
    id: crypto.randomUUID(),
    name: foodNameInput.value.trim(),
    category,
    dateType: food.dateType,
    storageDate: dateValue,
    deadline: formatDate(deadline),
    deadlineType,
  });
  resetForm();
  foodStatus.textContent = "Food added successfully!";
  saveInventory();
  renderSummary();
  renderInventory();
}

foodForm.addEventListener("submit", handleAdd);
foodCategorySelect.addEventListener("change", () => {
  updateDateLabel();
  updateDateInputVisibility();
  updatePreview();
  foodError.textContent = "";
});
foodNameInput.addEventListener("input", () => {
  foodError.textContent = "";
});
foodDateInput.addEventListener("change", () => {
  foodError.textContent = "";
  updatePreview();
});
foodPackageDateInput.addEventListener("change", () => {
  foodError.textContent = "";
  updatePreview();
});

resetForm();
updateDateLabel();
updateDateInputVisibility();
updatePreview();
loadInventory();
loadFoods();

let lastRenderedDay = getTodayString();
setInterval(() => {
  const today = getTodayString();
  if (today !== lastRenderedDay) {
    lastRenderedDay = today;
    renderSummary();
    renderInventory();
  }
}, 60000);
