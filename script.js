const filters = document.querySelector(".filters");
const buttons = [...filters.querySelectorAll("button")];
const projects = [...document.querySelectorAll(".projects article")];
const status = document.querySelector("#filter-status");

filters.addEventListener("click", (event) => {
  const selected = event.target.closest("button[data-filter]");
  if (!selected) return;

  const category = selected.dataset.filter;
  let visibleCount = 0;

  for (const button of buttons) {
    button.setAttribute("aria-pressed", String(button === selected));
  }

  for (const project of projects) {
    const matches = category === "all" || project.dataset.category === category;
    project.hidden = !matches;
    if (matches) visibleCount += 1;
  }

  status.textContent = `${selected.textContent} 프로젝트 ${visibleCount}개`;
});

filters.hidden = false;

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      entry.target.classList.add("is-revealed");
      revealObserver.unobserve(entry.target);
    }
  }, {
    threshold: 0,
    rootMargin: "0px 0px 60px 0px",
  });

  const revealTargets = document.querySelectorAll(
    ".hero-inner, .section:not(#projects), .card"
  );

  for (const target of revealTargets) {
    revealObserver.observe(target);
  }
}
