const CONTRIBUTIONS_URL = "https://github-contributions-api.jogruber.de/v4/xtditom?y=last";
const SVG_NS = "http://www.w3.org/2000/svg";
const DAY_SIZE = 9;
const DAY_PITCH = 12;
const MONTH_GAP = 4;
const GRID_TOP = 20;
const monthName = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" });

function svgElement(tag, attributes, label) {
  const element = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, value);
  }
  if (label !== undefined) element.textContent = label;
  return element;
}

function renderCalendar(contributions) {
  const months = new Map();
  const days = contributions.map(({ date, count, level }) => {
    const day = new Date(date + "T00:00:00Z");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(day.valueOf()) ||
        day.toISOString().slice(0, 10) !== date || !Number.isInteger(count) || count < 0 ||
        !Number.isInteger(level) || level < 0 || level > 4) {
      throw new Error("Invalid contribution day");
    }
    return { date, count, level, day };
  }).sort((a, b) => a.day - b.day);

  for (const entry of days) {
    const key = entry.date.slice(0, 7);
    if (!months.has(key)) months.set(key, []);
    months.get(key).push(entry);
  }

  const calendar = svgElement("svg", {
    class: "tech__chart-calendar",
    role: "img",
    "aria-label": "GitHub contribution activity over the past year",
  });

  for (const [weekday, label] of [[1, "Mon"], [3, "Wed"], [5, "Fri"]]) {
    calendar.append(svgElement("text", { x: 0, y: GRID_TOP + weekday * DAY_PITCH + 8 }, label));
  }

  let x = 28;
  for (const entries of months.values()) {
    const firstDay = entries[0].day;
    const month = svgElement("g", { transform: `translate(${x} 0)` });
    month.append(svgElement("text", { x: 0, y: 10 }, monthName.format(firstDay)));

    let lastWeek = 0;
    for (const { date, count, level, day } of entries) {
      const week = Math.floor((day.getUTCDate() - firstDay.getUTCDate() + firstDay.getUTCDay()) / 7);
      const cell = svgElement("rect", {
        x: week * DAY_PITCH,
        y: GRID_TOP + day.getUTCDay() * DAY_PITCH,
        width: DAY_SIZE,
        height: DAY_SIZE,
        rx: 1,
        "data-level": level,
      });
      cell.append(svgElement("title", {}, `${date}: ${count} ${count === 1 ? "contribution" : "contributions"}`));
      month.append(cell);
      lastWeek = week;
    }
    calendar.append(month);
    // Leave enough room for the month label even when only a few days are visible.
    x += Math.max((lastWeek + 1) * DAY_PITCH, 20) + MONTH_GAP;
  }
  calendar.setAttribute("viewBox", `0 0 ${x - MONTH_GAP} ${GRID_TOP + 7 * DAY_PITCH}`);
  return calendar;
}

export async function loadContributionChart(container) {
  try {
    const response = await fetch(CONTRIBUTIONS_URL, { credentials: "omit" });
    if (!response.ok) return false;
    const { contributions } = await response.json();
    if (!Array.isArray(contributions) || contributions.length === 0) return false;
    container.replaceChildren(renderCalendar(contributions));
    return true;
  } catch {
    // Keep the existing chart image when the data feed is unavailable.
    return false;
  }
}
