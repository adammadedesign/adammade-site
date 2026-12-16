// Custom code from Webflow site settings (footer). Requires jQuery, GSAP 3.11.3 + ScrollTrigger, SplitType.
window.addEventListener("DOMContentLoaded", (event) => {
  let typeSplit = new SplitType("[text-split]", { types: "words, chars", tagName: "span" });
  function createScrollTrigger(triggerElement, timeline) {
    ScrollTrigger.create({ trigger: triggerElement, start: "top bottom",
      onLeaveBack: () => { timeline.progress(0); timeline.pause(); } });
    ScrollTrigger.create({ trigger: triggerElement, start: "top 90%", onEnter: () => timeline.play() });
  }
  $("[words-slide-up]").each(function () {
    let tl = gsap.timeline({ paused: true });
    tl.from($(this).find(".word"), { opacity: 0, yPercent: 100, duration: 0.5, ease: "back.out(2)", stagger: { amount: 0.5 } });
    createScrollTrigger($(this), tl);
  });
  $("[words-slide-from-right]").each(function () {
    let tl = gsap.timeline({ paused: true });
    tl.from($(this).find(".word"), { opacity: 0, x: "1em", duration: 0.6, ease: "power2.out", stagger: { amount: 0.2 } });
    createScrollTrigger($(this), tl);
  });
  gsap.set("[text-split]", { opacity: 1 });
  if ($(window).width() >= 1024) {
    $("[gs-box-parent], .gs-box-parent").each(function () {
      const $boxes = $(this).find("[gs-box], .gs-box");
      const markers = $(this).attr("data-marker") === "true";
      const speed = $(this).attr("data-speed") ? parseFloat($(this).attr("data-speed")) : 0.005;
      gsap.to($boxes, { y: (i, el) => (1 - speed) * ScrollTrigger.maxScroll(window), ease: "none",
        scrollTrigger: { start: "top top", end: "max", trigger: $(this), invalidateOnRefresh: true, scrub: 0, markers } });
    });
  }
});
// Image magnifier (pages with .magnify) uses the imagezoomsl jQuery plugin (zoom.txt on Webflow's CDN).
