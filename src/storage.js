// Local storage key used for the FridgeCheck inventory.

export const LOCALSTORAGE_KEY = "fridgecheck_inventory";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function toLocalDate(value, field) {
  let date;
  if (value instanceof Date) {
    date = value;
  } else if (typeof value === "string") {
    const [year, month, day] = value.split("-").map(Number);
    date = new Date(year || 1970, (month || 1) - 1, day || 1);
  } else {
    throw new Error(`Invalid ${field}: ${String(value)}`);
  }
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid ${field}: ${String(value)}`);
  }
  return date;
}

// Calculate the recommended storage deadline by adding the
// conservative storage duration to the storage date.
export function calculateDeadline(storageDate, durationDays) {
  const date = toLocalDate(storageDate, "storageDate");
  if (!Number.isInteger(durationDays) || durationDays < 0) {
    throw new Error(`Invalid durationDays: ${durationDays}`);
  }
  const deadline = new Date(date);
  deadline.setDate(deadline.getDate() + durationDays);
  return deadline;
}

// Use a manually entered package date directly as the deadline.
// No storage duration is invented for manual package-date entries.
export function calculatePackageDeadline(storageDate) {
  const date = toLocalDate(storageDate, "storageDate");
  return new Date(date);
}

// Compute whole calendar days between today and the deadline, using
// local calendar date parts (immune to time-of-day and DST offsets).
export function getDaysRemaining(deadline, today) {
  const d = toLocalDate(deadline, "deadline");
  const t = toLocalDate(today, "today");
  const deadlineUtc = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const todayUtc = Date.UTC(t.getFullYear(), t.getMonth(), t.getDate());
  return Math.round((deadlineUtc - todayUtc) / MS_PER_DAY);
}

// Return the countdown label from days remaining until the deadline.
export function getCountdownLabel(daysRemaining) {
  if (!Number.isInteger(daysRemaining)) {
    throw new Error(`Invalid daysRemaining: ${daysRemaining}`);
  }
  if (daysRemaining > 0) {
    const n = daysRemaining === 1 ? "1 day" : `${daysRemaining} days`;
    return `${n} left`;
  }
  if (daysRemaining === 0) {
    return "Due today";
  }
  const n = -daysRemaining === 1 ? "1 day" : `${-daysRemaining} days`;
  return `${n} overdue`;
}

// Return the urgency level from days remaining until the deadline.
export function getUrgencyLevel(daysRemaining) {
  if (!Number.isInteger(daysRemaining)) {
    throw new Error(`Invalid daysRemaining: ${daysRemaining}`);
  }
  if (daysRemaining < 0) return "red";
  if (daysRemaining === 0) return "orange";
  if (daysRemaining <= 2) return "yellow";
  return "green";
}

// Validate a starting date value (YYYY-MM-DD). Manual package-date
// entries accept any date; recommended storage start dates must not be
// in the future.
export function isValidStartingDate(dateValue, isManualEntry, todayValue) {
  if (typeof dateValue !== "string" || !dateValue) return false;
  if (isManualEntry) return true;
  if (dateValue > todayValue) return false;
  return true;
}

// Sort items from most urgent to least urgent.
export function sortItemsByUrgency(items, today) {
  const urgencyRank = { red: 0, orange: 1, yellow: 2, green: 3 };
  return [...items].sort((a, b) => {
    const daysA = getDaysRemaining(a.deadline, today);
    const daysB = getDaysRemaining(b.deadline, today);
    const rankA = urgencyRank[getUrgencyLevel(daysA)] ?? 3;
    const rankB = urgencyRank[getUrgencyLevel(daysB)] ?? 3;
    if (rankA !== rankB) return rankA - rankB;
    return daysA - daysB;
  });
}

// Compute summary counts from items: total, attention (0-2 days
// remaining), and overdue.
export function getSummary(items, today) {
  let attention = 0;
  let overdue = 0;
  for (const item of items) {
    const days = getDaysRemaining(item.deadline, today);
    if (days < 0) overdue += 1;
    else if (days <= 2) attention += 1;
  }
  return { total: items.length, attention, overdue };
}

// Parse raw LocalStorage data into a validated inventory array. Missing,
// corrupted, or unavailable data results in an empty inventory.
export function parseInventory(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item) => item && typeof item.deadline === "string");
}
