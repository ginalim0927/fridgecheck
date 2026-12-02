import {
  LOCALSTORAGE_KEY,
  calculateDeadline,
  calculatePackageDeadline,
  getDaysRemaining,
  getCountdownLabel,
  getUrgencyLevel,
  isValidStartingDate,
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
    : `Deadline: ${formatDate(deadline)} (${countdownText})`;
}

function renderInventory() {
  inventoryList.innerHTML = "";
  const emptyItem = document.createElement("li");
  emptyItem.textContent = "No items in the fridge yet.";
  if (inventory.length === 0) {
    inventoryList.appendChild(emptyItem);
    return;
  }
  inventory.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item.deadlineType === "package"
      ? `${item.name} — Category: ${item.category}, Expiration / best-by: ${item.deadline}`
      : `${item.name} — Category: ${item.category}, Started: ${item.storageDate}, Deadline: ${item.deadline}`;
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
  foodStatus.textContent = `Added item. In-memory items: ${inventory.length}`;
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
loadFoods();
