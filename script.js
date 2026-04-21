const assets = [
  "DSLR Camera - Media Lab",
  "Projector - Seminar Hall",
  "Laptop Set - CS Department",
  "3D Printer - Innovation Center",
  "PA System - Auditorium"
];

const bookings = [
  {
    asset: "DSLR Camera - Media Lab",
    date: "2026-04-22",
    start: "10:00",
    end: "12:00",
    requester: "Ananya Rao",
    department: "Media Studies"
  },
  {
    asset: "Projector - Seminar Hall",
    date: "2026-04-22",
    start: "13:00",
    end: "15:00",
    requester: "Rahul Verma",
    department: "Physics"
  },
  {
    asset: "3D Printer - Innovation Center",
    date: "2026-04-23",
    start: "11:00",
    end: "13:30",
    requester: "Isha Gupta",
    department: "Mechanical"
  }
];

let lastAvailabilityCheck = null;

const assetSelect = document.getElementById("asset");
const availabilityForm = document.getElementById("availability-form");
const bookingForm = document.getElementById("booking-form");
const availabilityResult = document.getElementById("availability-result");
const bookingResult = document.getElementById("booking-result");
const scheduleContainer = document.getElementById("schedule");

function populateAssets() {
  assets.forEach((assetName) => {
    const option = document.createElement("option");
    option.value = assetName;
    option.textContent = assetName;
    assetSelect.appendChild(option);
  });
}

function toMinutes(timeText) {
  const [hours, mins] = timeText.split(":").map(Number);
  return hours * 60 + mins;
}

function overlaps(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

function checkAvailability(asset, date, start, end) {
  const startMinutes = toMinutes(start);
  const endMinutes = toMinutes(end);

  if (endMinutes <= startMinutes) {
    return {
      isAvailable: false,
      reason: "End time must be later than start time.",
      conflicts: []
    };
  }

  const conflicts = bookings.filter((entry) => {
    if (entry.asset !== asset || entry.date !== date) {
      return false;
    }
    return overlaps(
      startMinutes,
      endMinutes,
      toMinutes(entry.start),
      toMinutes(entry.end)
    );
  });

  return {
    isAvailable: conflicts.length === 0,
    reason: conflicts.length === 0
      ? "Asset is available in this slot."
      : "Asset is unavailable because of time conflicts.",
    conflicts
  };
}

function renderSchedule() {
  if (bookings.length === 0) {
    scheduleContainer.innerHTML = "<p>No bookings yet.</p>";
    return;
  }

  const sorted = [...bookings].sort((a, b) => {
    const dateCompare = a.date.localeCompare(b.date);
    if (dateCompare !== 0) {
      return dateCompare;
    }
    return toMinutes(a.start) - toMinutes(b.start);
  });

  scheduleContainer.innerHTML = sorted.map((entry) => `
    <div class="booking-row">
      <div><strong>${entry.asset}</strong></div>
      <div>${entry.date} | ${entry.start} - ${entry.end}</div>
      <div>${entry.requester} (${entry.department})</div>
    </div>
  `).join("");
}

function setStatusCard(el, stateClass, message) {
  el.className = `status-card ${stateClass}`;
  el.innerHTML = message;
}

availabilityForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const asset = document.getElementById("asset").value;
  const date = document.getElementById("date").value;
  const start = document.getElementById("start-time").value;
  const end = document.getElementById("end-time").value;

  const result = checkAvailability(asset, date, start, end);
  lastAvailabilityCheck = { asset, date, start, end, ...result };

  if (result.isAvailable) {
    setStatusCard(
      availabilityResult,
      "available",
      `Available: <b>${asset}</b> is free on ${date} from ${start} to ${end}.`
    );
    return;
  }

  if (result.conflicts.length === 0) {
    setStatusCard(availabilityResult, "conflict", result.reason);
    return;
  }

  const conflictList = result.conflicts.map((item) =>
    `<li>${item.start} - ${item.end} booked by ${item.requester} (${item.department})</li>`
  ).join("");

  setStatusCard(
    availabilityResult,
    "conflict",
    `Conflict Found: <b>${asset}</b> already has bookings in this slot.<ul>${conflictList}</ul>`
  );
});

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const requester = document.getElementById("requester").value.trim();
  const department = document.getElementById("department").value.trim();

  if (!lastAvailabilityCheck) {
    setStatusCard(
      bookingResult,
      "conflict",
      "Run availability check first before booking."
    );
    return;
  }

  const recheck = checkAvailability(
    lastAvailabilityCheck.asset,
    lastAvailabilityCheck.date,
    lastAvailabilityCheck.start,
    lastAvailabilityCheck.end
  );

  if (!recheck.isAvailable) {
    setStatusCard(
      bookingResult,
      "conflict",
      "Booking blocked. Asset is no longer available in that slot."
    );
    return;
  }

  bookings.push({
    asset: lastAvailabilityCheck.asset,
    date: lastAvailabilityCheck.date,
    start: lastAvailabilityCheck.start,
    end: lastAvailabilityCheck.end,
    requester,
    department
  });

  renderSchedule();
  bookingForm.reset();
  setStatusCard(
    bookingResult,
    "available",
    `Booking Confirmed: ${lastAvailabilityCheck.asset} booked for ${lastAvailabilityCheck.date}, ${lastAvailabilityCheck.start} - ${lastAvailabilityCheck.end}.`
  );
});

populateAssets();
renderSchedule();
