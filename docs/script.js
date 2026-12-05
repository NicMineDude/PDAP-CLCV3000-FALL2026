// Makes the charts with Chart.js, using points from data.js

// average of a list
function average(list) {
  let total = 0;
  for (let i = 0; i < list.length; i++) {
    total = total + list[i];
  }
  return total / list.length;
}

// middle value of a sorted list
function median(list) {
  let sorted = list.slice();
  sorted.sort(function (a, b) {
    return a - b;
  });
  let middle = Math.floor(sorted.length / 2);
  if (sorted.length % 2 == 1) {
    return sorted[middle];
  } else {
    return (sorted[middle - 1] + sorted[middle]) / 2;
  }
}

// round to 1 decimal
function round1(number) {
  return Math.round(number * 10) / 10;
}

// chart colours
let mainColour = "#000000";
let otherColour = "#bbbbbb";

// no legends unless we turn them on
Chart.defaults.plugins.legend.display = false;
Chart.defaults.maintainAspectRatio = false;

// bars start at -90 dBm so longer = stronger
let weakest = -90;
let floorNames = ["Floor 1", "Floor 2", "Floor 3", "Floor 4", "Floor 5"];

// ===== chart 1 | average signal on each floor =====
let floorAverages = [];
for (let floor = 1; floor <= 5; floor++) {
  let signals = [];
  for (let i = 0; i < points.length; i++) {
    if (points[i].floor == floor) {
      signals.push(points[i].rssi);
    }
  }
  floorAverages.push(round1(average(signals)));
}

new Chart(document.getElementById("floorChart"), {
  type: "bar",
  data: {
    labels: floorNames,
    datasets: [{
      label: "Average signal (dBm)",
      data: floorAverages,
      base: weakest,
      backgroundColor: mainColour
    }]
  },
  options: {
    indexAxis: "y",
    scales: {
      x: { min: weakest, max: -40, title: { display: true, text: "Signal (dBm), longer = stronger" } }
    }
  }
});


// ===== chart 2 | front half vs back half =====
// average signal for one half of a floor
function halfAverage(floor, half) {
  let signals = [];
  for (let i = 0; i < points.length; i++) {
    if (points[i].floor == floor && points[i].area.includes(half)) {
      signals.push(points[i].rssi);
    }
  }
  return round1(average(signals));
}

let frontAverages = [];
let backAverages = [];
for (let floor = 1; floor <= 5; floor++) {
  frontAverages.push(halfAverage(floor, "front"));
  backAverages.push(halfAverage(floor, "back"));
}

new Chart(document.getElementById("halfChart"), {
  type: "bar",
  data: {
    labels: floorNames,
    datasets: [
      { label: "Front half", data: frontAverages, base: weakest, backgroundColor: otherColour },
      { label: "Back half", data: backAverages, base: weakest, backgroundColor: mainColour }
    ]
  },
  options: {
    plugins: { legend: { display: true } },
    scales: {
      y: { min: weakest, max: -40, title: { display: true, text: "Signal (dBm), taller = stronger" } }
    }
  }
});

// ===== chart 3 | busy days vs the quiet day =====

// Nov 28 was an almost empty Saturday
let quietDay = "2026-11-28";
let busySpeeds = [];
let quietSpeeds = [];

for (let i = 0; i < points.length; i++) {
  // skip failed speed tests
  if (points[i].download == null) {
    continue;
  }
  if (points[i].date == quietDay) {
    quietSpeeds.push(points[i].download);
  } else {
    busySpeeds.push(points[i].download);
  }
}

new Chart(document.getElementById("busyChart"), {
  type: "bar",
  data: {
    labels: ["Busy days (about half full)", "Nov 28 (almost empty)"],
    datasets: [{
      label: "Median download (Mbps)",
      data: [round1(median(busySpeeds)), round1(median(quietSpeeds))],
      backgroundColor: [otherColour, mainColour]
    }]
  },
  options: {
    scales: {
      y: { beginAtZero: true, title: { display: true, text: "Median download (Mbps)" } }
    }
  }
});

// ===== chart 4 | signal vs how full the area was ====
let dots = [];
for (let i = 0; i < points.length; i++) {
  if (points[i].occupancy != null) {
    dots.push({ x: points[i].rssi, y: Math.round(points[i].occupancy * 100) });
  }
}

new Chart(document.getElementById("scatterChart"), {
  type: "scatter",
  data: {
    datasets: [{
      label: "Reading",
      data: dots,
      backgroundColor: mainColour,
      pointRadius: 5
    }]
  },
  options: {
    scales: {
      x: { min: weakest, max: -40, title: { display: true, text: "Signal (dBm), right = stronger" } },
      y: { beginAtZero: true, title: { display: true, text: "How full the area was (%)" } }
    }
  }
});

// ===== chart 5 | do laptop users sit where the signal is strong? =====

// people were counted per half-floor, so only use each count once
let usedCounts = [];
let visits = [];
for (let i = 0; i < points.length; i++) {
  let p = points[i];
  if (p.people == null || p.laptops == null || p.occupancy == null) {
    continue;
  }
  let key = p.date + " floor " + p.floor + " " + p.people;
  if (usedCounts.includes(key) == false) {
    usedCounts.push(key);
    visits.push(p);
  }
}

// -67 dBm is the usual "good enough" line
let goodSignal = -67;
let strongLaptop = [];
let weakLaptop = [];
let strongFull = [];
let weakFull = [];

for (let i = 0; i < visits.length; i++) {
  let laptopShare = visits[i].laptops / visits[i].people * 100;
  let full = visits[i].occupancy * 100;
  if (visits[i].rssi >= goodSignal) {
    strongLaptop.push(laptopShare);
    strongFull.push(full);
  } else {
    weakLaptop.push(laptopShare);
    weakFull.push(full);
  }
}

new Chart(document.getElementById("laptopChart"), {
  type: "bar",
  data: {
    labels: ["% of people on laptops", "% of seats taken"],
    datasets: [
      {
        label: "Strong signal (-67 dBm or better), " + strongLaptop.length + " visits",
        data: [Math.round(average(strongLaptop)), Math.round(average(strongFull))],
        backgroundColor: mainColour
      },
      {
        label: "Weak signal (worse than -67 dBm), " + weakLaptop.length + " visits",
        data: [Math.round(average(weakLaptop)), Math.round(average(weakFull))],
        backgroundColor: otherColour
      }
    ]
  },
  options: {
    plugins: { legend: { display: true } },
    scales: {
      y: { beginAtZero: true, max: 100, title: { display: true, text: "Percent" } }
    }
  }
});


// ===== chart 6 | what furniture people moved =====

// codes from maps/scenario_codes.txt (01 = nothing moved)
let furnitureCodes = ["02", "03", "04", "06", "07", "08", "09", "11", "12"];
let furnitureNames = [
  "Tables pushed together",
  "Couches pushed together",
  "Chairs pulled up to another table",
  "Chair moved to an outlet",
  "Chair moved next to a window",
  "Furniture moved into a walkway",
  "Couch or armchair moved",
  "Whiteboard or divider moved",
  "Furniture stacked or put away"
];

// count each code once per visit
let usedFurniture = [];
let furnitureCounts = [0, 0, 0, 0, 0, 0, 0, 0, 0];
let movedSignals = [];
let stillSignals = [];

for (let i = 0; i < points.length; i++) {
  let p = points[i];
  if (p.furniture.length == 0) {
    continue;
  }
  let key = p.date + " floor " + p.floor + " " + p.furniture.join(";");
  if (usedFurniture.includes(key)) {
    continue;
  }
  usedFurniture.push(key);

  let somethingMoved = false;
  for (let j = 0; j < p.furniture.length; j++) {
    let code = p.furniture[j];
    if (code != "01") {
      somethingMoved = true;
      let spot = furnitureCodes.indexOf(code);
      furnitureCounts[spot] = furnitureCounts[spot] + 1;
    }
  }

  if (somethingMoved) {
    movedSignals.push(p.rssi);
  } else {
    stillSignals.push(p.rssi);
  }
}

let furnitureLabels = [];
let furnitureData = [];
for (let i = 0; i < furnitureCodes.length; i++) {
  if (furnitureCounts[i] > 0) {
    furnitureLabels.push(furnitureNames[i]);
    furnitureData.push(furnitureCounts[i]);
  }
}

document.getElementById("movedSignal").textContent = round1(average(movedSignals));
document.getElementById("stillSignal").textContent = round1(average(stillSignals));
document.getElementById("movedVisits").textContent = movedSignals.length;
document.getElementById("stillVisits").textContent = stillSignals.length;

new Chart(document.getElementById("furnitureChart"), {
  type: "bar",
  data: {
    labels: furnitureLabels,
    datasets: [{
      label: "Visits",
      data: furnitureData,
      backgroundColor: mainColour
    }]
  },
  options: {
    indexAxis: "y",
    scales: {
      x: { beginAtZero: true, ticks: { stepSize: 1 }, title: { display: true, text: "Number of visits it was seen" } }
    }
  }
});


// ===== table | weather =====

// put weather into 3 groups
function weatherGroup(weather) {
  let w = weather.toLowerCase();
  if (w.includes("rain") || w.includes("drizzle")) {
    return "Rain or drizzle";
  } else if (w.includes("overcast")) {
    return "Overcast";
  } else {
    return "Clear or partly cloudy";
  }
}

let weatherGroups = ["Clear or partly cloudy", "Overcast", "Rain or drizzle"];
let tableRows = "";

for (let g = 0; g < weatherGroups.length; g++) {
  let days = [];
  let signals = [];
  let downloads = [];
  let pings = [];
  for (let i = 0; i < points.length; i++) {
    let p = points[i];
    // skip Saturday and missing weather
    if (p.day == "Saturday" || p.weather == "" || weatherGroup(p.weather) != weatherGroups[g]) {
      continue;
    }
    if (days.includes(p.date) == false) {
      days.push(p.date);
    }
    signals.push(p.rssi);
    pings.push(p.ping);
    if (p.download != null) {
      downloads.push(p.download);
    }
  }
  tableRows = tableRows + "<tr>" +
    "<td class='label'>" + weatherGroups[g] + "</td>" +
    "<td>" + days.length + "</td>" +
    "<td>" + signals.length + "</td>" +
    "<td>" + round1(average(signals)) + " dBm</td>" +
    "<td>" + round1(median(downloads)) + " Mbps</td>" +
    "<td>" + round1(median(pings)) + " ms</td>" +
    "</tr>";
}

document.getElementById("weatherRows").innerHTML = tableRows;
