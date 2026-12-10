const { isoDateToEpochDay, epochDayToIso } = require('./epoch');

function todayIso(timeZone = process.env.APP_TIMEZONE || 'Asia/Kolkata') {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function isValidIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  try {
    isoDateToEpochDay(value);
    return true;
  } catch {
    return false;
  }
}

function isFutureDate(isoOrEpoch) {
  const iso =
    typeof isoOrEpoch === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(isoOrEpoch)
      ? isoOrEpoch
      : epochDayToIso(isoOrEpoch);
  return iso > todayIso();
}

function monthStart(isoDate) {
  return `${isoDate.slice(0, 7)}-01`;
}

function previousMonthRange(isoDate) {
  const [year, month] = isoDate.split('-').map(Number);
  const prevMonthDate = new Date(Date.UTC(year, month - 2, 1));
  const startYear = prevMonthDate.getUTCFullYear();
  const startMonth = String(prevMonthDate.getUTCMonth() + 1).padStart(2, '0');
  const start = `${startYear}-${startMonth}-01`;

  const endDate = new Date(Date.UTC(year, month - 1, 0));
  const end = endDate.toISOString().slice(0, 10);
  return { start, end };
}

function reportRange(type, isoDate) {
  let startIso;
  let endIso;

  if (type === 'daily') {
    startIso = isoDate;
    endIso = isoDate;
  } else if (type === 'mtd') {
    startIso = monthStart(isoDate);
    endIso = isoDate;
  } else if (type === 'monthly') {
    ({ start: startIso, end: endIso } = previousMonthRange(isoDate));
  } else {
    throw Object.assign(new Error('Report type must be daily, mtd, or monthly.'), {
      status: 400,
    });
  }

  return {
    start: isoDateToEpochDay(startIso),
    end: isoDateToEpochDay(endIso),
    start_iso: startIso,
    end_iso: endIso,
  };
}

module.exports = {
  todayIso,
  isValidIsoDate,
  isFutureDate,
  monthStart,
  previousMonthRange,
  reportRange,
};
