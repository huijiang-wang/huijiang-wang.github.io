(() => {
  const section = document.querySelector(".hj-highlights");
  if (!section) return;

  const videos = section.querySelectorAll("video");
  const toggle = section.querySelector("button");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const visible = new Set();
  let paused = motion.matches;

  function sync(video) {
    const play = visible.has(video) && !paused && !document.hidden;
    if (video.error) {
      // Only request a GIF when the browser cannot load the MP4.
      video.poster = play ? video.dataset.gif : video.dataset.poster;
      return;
    }

    video.autoplay = play;
    if (!play) {
      video.pause();
      return;
    }
    video.muted = true;
    if (!video.src) video.src = video.dataset.src;
    video.play().catch((error) => {
      // Some mobile browsers require an explicit gesture even for muted playback.
      if (error.name === "NotAllowedError" && !paused) setPaused(true);
    });
  }

  function setPaused(value) {
    paused = value;
    toggle.classList.toggle("paused", paused);
    toggle.querySelector("span").textContent = paused ? "Play animations" : "Pause animations";
    videos.forEach(sync);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) visible.add(target);
      else visible.delete(target);
      sync(target);
    }
  });

  videos.forEach((video) => {
    video.dataset.poster = video.poster;
    video.addEventListener("error", () => sync(video));
    observer.observe(video);
  });

  toggle.hidden = false;
  toggle.addEventListener("click", () => setPaused(!paused));
  motion.addEventListener("change", () => setPaused(motion.matches));
  document.addEventListener("visibilitychange", () => videos.forEach(sync));
  setPaused(paused);
})();
