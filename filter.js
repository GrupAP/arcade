const hall = document.querySelector(".hall");
const cabinets = [...hall.querySelectorAll(".cabinet")];
const filterButtons = [...document.querySelectorAll("[data-filter][aria-pressed]")];

const matches = (cabinet, filter) => filter === "all" || cabinet.dataset.state === filter;

function applyFilter(filter) {
  hall.dataset.filter = filter;
  for (const cabinet of cabinets) cabinet.hidden = !matches(cabinet, filter);
  for (const button of filterButtons) button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
}

for (const button of filterButtons) {
  const { filter } = button.dataset;
  button.querySelector("b").textContent = cabinets.filter((cabinet) => matches(cabinet, filter)).length;
  button.addEventListener("click", () => applyFilter(filter));
}

applyFilter("all");
