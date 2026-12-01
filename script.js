const filters = document.querySelector(".filters");
const filterButtons = [...filters.querySelectorAll("button")];
const projects = [...document.querySelectorAll(".project")];
const filterStatus = document.querySelector("#filter-status");
const header = document.querySelector(".site-header");
const navigationLinks = [...document.querySelectorAll("[data-nav]")];
const navigationSections = [...document.querySelectorAll("[data-nav-section]")];

function filterProjects(category) {
  for (const button of filterButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === category));
  }

  let visibleCount = 0;
  for (const project of projects) {
    project.hidden = category !== "all" && project.dataset.category !== category;
    if (!project.hidden) visibleCount += 1;
  }

  const selectedButton = filterButtons.find(button => button.dataset.filter === category);
  filterStatus.textContent = `${selectedButton.textContent} 프로젝트 ${visibleCount}개`;
  scheduleNavigationUpdate();
}

filters.addEventListener("click", (event) => {
  const selected = event.target.closest("button[data-filter]");
  if (selected) filterProjects(selected.dataset.filter);
});
filters.hidden = false;

function revealLinkedProject() {
  const target = document.getElementById(window.location.hash.slice(1));
  const project = target?.closest(".project");
  if (project?.hidden) {
    filterProjects("all");
    target.scrollIntoView();
  }
}

window.addEventListener("hashchange", revealLinkedProject);

let activeNavigationGroup = null;
let navigationUpdatePending = false;

function updateNavigation() {
  const readingPosition = header.offsetHeight + 64;
  let nextGroup = null;

  for (const section of navigationSections) {
    if (section.getBoundingClientRect().top <= readingPosition) {
      nextGroup = section.dataset.navSection;
    }
  }

  const reachedPageEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  if (reachedPageEnd) {
    nextGroup = navigationSections[navigationSections.length - 1].dataset.navSection;
  }

  if (nextGroup === activeNavigationGroup) return;
  activeNavigationGroup = nextGroup;

  for (const link of navigationLinks) {
    if (link.dataset.nav === nextGroup) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

function scheduleNavigationUpdate() {
  if (navigationUpdatePending) return;
  navigationUpdatePending = true;

  requestAnimationFrame(() => {
    navigationUpdatePending = false;
    updateNavigation();
  });
}

window.addEventListener("scroll", scheduleNavigationUpdate, { passive: true });
window.addEventListener("resize", scheduleNavigationUpdate);
scheduleNavigationUpdate();
revealLinkedProject();

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("has-entered");
      revealObserver.unobserve(entry.target);
    }
  }, {
    threshold: 0,
    rootMargin: "0px 0px 40px 0px",
  });

  for (const section of document.querySelectorAll(".resume-section, .project")) {
    revealObserver.observe(section);
  }
}

let printState = null;

window.addEventListener("beforeprint", () => {
  if (printState) return;

  printState = {
    projects: projects.map(project => ({ element: project, hidden: project.hidden })),
    details: [...document.querySelectorAll("details")].map(details => ({
      element: details,
      open: details.open,
    })),
  };

  for (const project of projects) project.hidden = false;
  for (const details of printState.details) details.element.open = true;
});

window.addEventListener("afterprint", () => {
  if (!printState) return;

  for (const project of printState.projects) project.element.hidden = project.hidden;
  for (const details of printState.details) details.element.open = details.open;
  printState = null;
  scheduleNavigationUpdate();
});
