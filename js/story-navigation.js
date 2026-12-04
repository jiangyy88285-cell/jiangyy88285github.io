(() => {
  "use strict";
  const entries = [
    "showRestaurantEntrance", "showRestaurantRaid", "showPrisonSchoolTransport",
    "showPrisonFridayEscape", "showPrisonHomecomingD"
  ];
  const nav = document.createElement("nav");
  nav.className = "story-navigation";
  nav.setAttribute("aria-label", "이야기 바로가기");
  const part = new URLSearchParams(location.search).get("chapter");
  const links = [["시작", "opening", "처음 화면"],
    ...entries.map((_, i) => [String(i + 1), String(i + 1), `${i + 1}장`]),
    ["끝", "ending", "이야기 주제 정리"]];
  for (const [label, target, title] of links) {
    const link = document.createElement("a");
    link.className = "story-option";
    link.textContent = label;
    link.title = title;
    link.href = target === "opening" ? "index.html" : `index.html?chapter=${target}`;
    if (target === part || (!part && target === "opening")) link.setAttribute("aria-current", "page");
    if (target === "ending") link.addEventListener("click", () => {
      const ending = window.pendingStoryEnding?.ending;
      if (ending) sessionStorage.setItem("storyNavigationEnding", ending);
    });
    nav.append(link);
  }
  document.body.append(nav);
  const entry = part === "ending" ? "showStoryFinale" : entries[Number(part) - 1];
  if (!entry || typeof window[entry] !== "function") return;
  const opening = document.getElementById("opening-experience");
  const game = document.getElementById("game-view");
  if (opening) { opening.hidden = true; opening.inert = true; }
  if (game) game.hidden = true;
  const options = {preview: true};
  if (part === "ending") options.ending = sessionStorage.getItem("storyNavigationEnding") || "D";
  Promise.resolve(window[entry](null, options)).catch(() => {
    delete document.documentElement.dataset.chapterJump;
    if (opening) { opening.hidden = false; opening.inert = false; }
  });
})();
