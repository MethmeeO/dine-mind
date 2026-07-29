// Reveals feature cards + the Our Story section as they scroll into view.
// Respects prefers-reduced-motion — if the user has that on, everything
// just shows immediately with no animation (handled in CSS too, this JS
// only needs to skip adding a *delayed* reveal in that case).
//
// This script tag sits at the very end of <body>, so the DOM above it is
// already parsed by the time this file runs — no need to wait for
// DOMContentLoaded (and waiting for it here is unreliable in some engines
// since the event may have already fired).

(function () {
  // ---------- Split each hero title line into per-letter spans ----------
  // Turns "<span class='reveal-line'><span>Scan.</span></span>" into
  // individual animated letters, each with its own staggered delay —
  // gives a cascading letter-by-letter reveal instead of the whole
  // word just sliding up as one block.
  const lineDelays = [0.15, 0.4, 0.65]; // base start time per line, in seconds
  const letterStagger = 0.035; // seconds between each letter within a line

  document.querySelectorAll(".reveal-line > span").forEach((lineInner, lineIndex) => {
    const text = lineInner.textContent;
    lineInner.textContent = ""; // clear, we rebuild with letter spans
    const baseDelay = lineDelays[lineIndex] ?? lineDelays[lineDelays.length - 1];

    [...text].forEach((char, i) => {
      const letterSpan = document.createElement("span");
      letterSpan.className = "letter";
      letterSpan.textContent = char === " " ? "\u00A0" : char; // keep spaces visible/sized
      letterSpan.style.animationDelay = `${baseDelay + i * letterStagger}s`;
      lineInner.appendChild(letterSpan);
    });
  });

  const revealEls = document.querySelectorAll(".reveal-up");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReduced || !("IntersectionObserver" in window)) {
    // No animation support / requested — just show everything.
    revealEls.forEach((el) => el.classList.add("in-view"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target); // only animate in once
        }
      });
    },
    { threshold: 0.2, rootMargin: "0px 0px -40px 0px" }
  );

  revealEls.forEach((el) => observer.observe(el));

  // "Scroll down" arrow smoothly scrolls to the feature cards section
  const scrollCue = document.querySelector(".scroll-cue");
  const nextSection = document.querySelector(".feature-flow");
  if (scrollCue && nextSection) {
    scrollCue.addEventListener("click", () => {
      nextSection.scrollIntoView({ behavior: "smooth" });
    });
  }

  // Mobile nav toggle (hamburger button shows/hides the link list on small screens)
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }
})();