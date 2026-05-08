function getDateParts(date = new Date()) {
  return {
    year: date.getFullYear(),
    month: String(date.getMonth() + 1).padStart(2, '0'),
    day: String(date.getDate()).padStart(2, '0')
  };
}

function getDayKey(date = new Date()) {
  const parts = getDateParts(date);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function getMonthKey(date = new Date()) {
  const parts = getDateParts(date);
  return `${parts.year}-${parts.month}`;
}

function secondsUntilEndOfDay(date = new Date()) {
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return Math.max(1, Math.ceil((end.getTime() - date.getTime()) / 1000));
}

function secondsUntilEndOfMonth(date = new Date()) {
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
  return Math.max(1, Math.ceil((end.getTime() - date.getTime()) / 1000));
}

function parseDateOnly(value) {
  if (!value) {
    return null;
  }
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return date;
}

function isDateInRange({ startDate, endDate }, now = new Date()) {
  const start = parseDateOnly(startDate);
  const end = parseDateOnly(endDate);

  if (start && now < start) {
    return false;
  }
  if (end) {
    end.setHours(23, 59, 59, 999);
    if (now > end) {
      return false;
    }
  }
  return true;
}

module.exports = {
  getDayKey,
  getMonthKey,
  secondsUntilEndOfDay,
  secondsUntilEndOfMonth,
  parseDateOnly,
  isDateInRange
};
