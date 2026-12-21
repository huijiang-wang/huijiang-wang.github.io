---
layout: about
title: Home
permalink: /
nav: false
nav_order: 1
sitemap: true
subtitle: Postdoctoral Researcher, Swiss Federal Institute of Technology in Lausanne (EPFL)

profile:
  align: right
  image: huijiang-wang-lab-portrait.jpg
  image_circular: false
  more_info: >
    <p><span class="hj-red-bold">Dr. Huijiang Wang (王慧疆)</span></p>
    <p>Postdoc at EPFL<br>Lausanne, Switzerland. <br>huijiang.wang@epfl.ch</p>

selected_papers: false
social: false

announcements:
  enabled: false

latest_posts:
  enabled: false
---

<!-- ## About: profile photo refreshed with huijiang-wang-lab-portrait.jpg on 2026-10-20 -->
<h2 class="hj-section-title">About</h2>

Huijiang Wang is a Postdoctoral Researcher in the CREATE Lab at the Swiss Federal Institute of Technology Lausanne (EPFL). His research explores <span class="hj-red-bold">how morphology, materials, sensing, and control</span> can be integrated to create adaptive and intelligent robotic systems. During his PhD at the University of Cambridge, he conducted research in the Bio-Inspired Robotics Lab, focusing on embodied dynamics and bio-inspired mechanisms for adaptive robotic behaviour.

His work has encompassed variable-stiffness anthropomorphic fingers, form-flexible suction grippers, self-healing soft robotic grippers, human upper-limb coordination, expressive piano-playing robots and learning-based methods for human–robot cooperative piano playing. Prior to joining EPFL, he was a Postdoctoral Researcher at the Swiss Federal Laboratories for Materials Science and Technology (Empa), where he worked on bio-inspired robotic design. He was also a <span class="hj-red-bold">Marie Skłodowska-Curie ESR Fellow</span> in soft robotics within an EU-funded MSCA Innovative Training Network.

<!-- ## Research Interests -->
<h2 class="hj-section-title">Research Interests</h2>

- Soft robotics
- Variable-stiffness mechanisms
- Dexterous manipulation
- Tactile sensing
- Robotic teleoperation
- Human-robot collaboration

<div
  class="hj-affiliation-columns"
  style="clear: both; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.25rem; align-items: start; margin: 0.35rem 0 1.5rem;"
>
  <section class="hj-affiliation-column">
    <h2 class="hj-section-title">Education</h2>

    <div class="hj-affiliation-list">
      <article class="hj-affiliation-card">
        <img
          class="hj-affiliation-logo"
          src="{{ '/assets/img/logos/cambridge-logo.png' | relative_url }}"
          alt="University of Cambridge logo"
        >
        <div class="hj-affiliation-body">
          <div class="hj-affiliation-name">University of Cambridge</div>
          <div class="hj-affiliation-meta">
            <span>PhD</span>
            <span class="hj-affiliation-date">Jan 2021 - Mar 2025</span>
          </div>
        </div>
      </article>

      <article class="hj-affiliation-card">
        <img
          class="hj-affiliation-logo"
          src="{{ '/assets/img/logos/formhand-logo.jpg' | relative_url }}"
          alt="FormHand logo"
        >
        <div class="hj-affiliation-body">
          <div class="hj-affiliation-name">FormHand Automation GmbH</div>
          <div class="hj-affiliation-meta">
            <span>EU MSCA Industrial Secondment</span>
            <span class="hj-affiliation-date">Jun 2023 - Sep 2023</span>
          </div>
        </div>
      </article>

      <article class="hj-affiliation-card">
        <img
          class="hj-affiliation-logo"
          src="{{ '/assets/img/logos/vub-logo.png' | relative_url }}"
          alt="VUB logo"
        >
        <div class="hj-affiliation-body">
          <div class="hj-affiliation-name">Vrije Universiteit Brussel (VUB)</div>
          <div class="hj-affiliation-meta">
            <span>EU MSCA Academic Secondment</span>
            <span class="hj-affiliation-date">Mar 2022 - Jun 2022</span>
          </div>
        </div>
      </article>
    </div>
  </section>

  <section class="hj-affiliation-column">
    <h2 class="hj-section-title">Employment</h2>

    <div class="hj-affiliation-list">
      <article class="hj-affiliation-card">
        <img
          class="hj-affiliation-logo"
          src="{{ '/assets/img/logos/epfl-logo.png' | relative_url }}"
          alt="EPFL logo"
        >
        <div class="hj-affiliation-body">
          <div class="hj-affiliation-name">Swiss Federal Institute of Technology Lausanne (EPFL)</div>
          <div class="hj-affiliation-meta">
            <span>Postdoctoral Researcher</span>
            <span class="hj-affiliation-date">Jun 2025 - Present</span>
          </div>
        </div>
      </article>

      <article class="hj-affiliation-card">
        <img
          class="hj-affiliation-logo"
          src="{{ '/assets/img/logos/empa-logo.png' | relative_url }}"
          alt="EMPA logo"
        >
        <div class="hj-affiliation-body">
          <div class="hj-affiliation-name">Swiss Federal Laboratories for Materials Science and Technology (EMPA)</div>
          <div class="hj-affiliation-meta">
            <span>Postdoctoral Researcher</span>
            <span class="hj-affiliation-date">Dec 2024 - May 2025</span>
          </div>
        </div>
      </article>

      <article class="hj-affiliation-card">
        <img
          class="hj-affiliation-logo"
          src="{{ '/assets/img/logos/cambridge-logo.png' | relative_url }}"
          alt="University of Cambridge logo"
        >
        <div class="hj-affiliation-body">
          <div class="hj-affiliation-name">University of Cambridge</div>
          <div class="hj-affiliation-meta">
            <span>Marie Skłodowska-Curie ESR Fellow</span>
            <span class="hj-affiliation-date">Jan 2021 - Mar 2024</span>
          </div>
        </div>
      </article>
    </div>
  </section>
</div>

<section class="hj-highlights" aria-labelledby="research-highlights">
  {% assign media_path = '/assets/research-highlights/' | relative_url %}
  <link rel="stylesheet" href="{{ media_path }}highlights.css">
  <div class="hj-highlights-heading">
    <h2 class="hj-section-title" id="research-highlights">Research Highlights</h2>
    <a href="{{ '/research/' | relative_url }}">View all research <span aria-hidden="true">→</span></a>
  </div>
  <div class="hj-highlights-grid">
    {% assign highlights = site.data.research_highlights | sort: 'order' %}
    {% for project in highlights %}
    <a class="hj-highlight" href="{{ project.url | relative_url }}">
      <span class="hj-highlight-media">
        <video width="960" height="540" autoplay muted loop playsinline preload="none" aria-hidden="true" poster="{{ media_path }}{{ project.poster }}" data-src="{{ media_path }}{{ project.video }}" data-gif="{{ media_path }}{{ project.gif }}"></video>
      </span>
      <span class="hj-highlight-title">
        {{ project.title | escape }}
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 13 13 3M4 3h9v9"></path>
        </svg>
      </span>
      <span class="hj-highlight-subtitle">{{ project.subtitle | escape }}</span>
    </a>
    {% endfor %}
  </div>
  <div class="hj-highlights-footer">
    <button type="button" hidden>
      <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
        <path class="hj-pause-icon" d="M2 1h3v10H2zM7 1h3v10H7z"></path>
        <path class="hj-play-icon" d="M2 1v10l9-5z"></path>
      </svg>
      <span>Pause animations</span>
    </button>
  </div>
  <script defer src="{{ media_path }}highlights.js"></script>
</section>

<h2 class="hj-section-title">News</h2>

<div class="hj-news-ticker" aria-label="Recent news" style="--hj-news-visible-items: 4">
  <div class="hj-news-ticker-track">
    <ul class="hj-news-list">
      <li>
        <strong>6 - December 2026:</strong> Our
        <a href="https://huijiang-wang.github.io/phantac/" target="_blank" rel="noopener noreferrer">PhanTac</a> paper has been accepted at IEEE/ASME
        Transactions on Mechatronics.
      </li>
      <li class="hj-news-item-wrap">
        <span class="hj-news-entry">
          <strong>5 - November 2026:</strong>
          <span
            >Our
            <a href="https://huijiang-wang.github.io/selfsensing-hand/" target="_blank" rel="noopener noreferrer">Self-Sensing Compliant Hand</a>
            for speed-dictated shared force control in VR teleoperation is now on
            <a href="https://arxiv.org/abs/2611.32937" target="_blank" rel="noopener noreferrer">arXiv</a>.</span
          >
        </span>
      </li>
      <li class="hj-news-item-wrap">
        <span class="hj-news-entry">
          <strong>4 - August 2026:</strong>
          <span
            >I serve as Guest Editor for
            <a
              href="https://www.mdpi.com/journal/biomimetics/special_issues/62JH1B37TE?utm_source=chatgpt.com"
              target="_blank"
              rel="noopener noreferrer"
              >Special Issue on Biomimetic Humanoid Robotics</a
            >
            in Biomimetics, together with Prof. Junzhi Yu.</span
          >
        </span>
      </li>
      <li>
        <strong>3 - 04 June 2026:</strong> I gave an
        <a href="{{ '/talks/#icra-2026-presentation-video' | relative_url }}">oral presentation</a> at IEEE ICRA 2026.
      </li>
      <li>
        <strong>2 - 18-20 March 2026:</strong> I serve as Program Chair for the 6th
        <a href="https://embodied-intelligence.org/embodied-intelligence-conference-2026/" target="_blank" rel="noopener noreferrer">Embodied Intelligence</a>
        conference.
      </li>
      <li><strong>1 - 16 June 2026:</strong> This academic website was officially launched.</li>
      <li class="hj-news-loop-end" aria-hidden="true"></li>
    </ul>
    <ul class="hj-news-list" aria-hidden="true">
      <li>
        <strong>6 - December 2026:</strong> Our
        <a href="https://huijiang-wang.github.io/phantac/" target="_blank" rel="noopener noreferrer">PhanTac</a> paper has been accepted at IEEE/ASME
        Transactions on Mechatronics.
      </li>
      <li class="hj-news-item-wrap">
        <span class="hj-news-entry">
          <strong>5 - November 2026:</strong>
          <span
            >Our
            <a href="https://huijiang-wang.github.io/selfsensing-hand/" target="_blank" rel="noopener noreferrer">Self-Sensing Compliant Hand</a>
            for speed-dictated shared force control in VR teleoperation is now on
            <a href="https://arxiv.org/abs/2611.32937" target="_blank" rel="noopener noreferrer">arXiv</a>.</span
          >
        </span>
      </li>
      <li class="hj-news-item-wrap">
        <span class="hj-news-entry">
          <strong>4 - August 2026:</strong>
          <span
            >I serve as Guest Editor for
            <a
              href="https://www.mdpi.com/journal/biomimetics/special_issues/62JH1B37TE?utm_source=chatgpt.com"
              target="_blank"
              rel="noopener noreferrer"
              >Special Issue on Biomimetic Humanoid Robotics</a
            >
            in Biomimetics, together with Prof. Junzhi Yu.</span
          >
        </span>
      </li>
      <li>
        <strong>3 - 04 June 2026:</strong> I gave an
        <a href="{{ '/talks/#icra-2026-presentation-video' | relative_url }}">oral presentation</a> at IEEE ICRA 2026.
      </li>
      <li>
        <strong>2 - 18-20 March 2026:</strong> I serve as Program Chair for the 6th
        <a href="https://embodied-intelligence.org/embodied-intelligence-conference-2026/" target="_blank" rel="noopener noreferrer">Embodied Intelligence</a>
        conference.
      </li>
      <li><strong>1 - 16 June 2026:</strong> This academic website was officially launched.</li>
      <li class="hj-news-loop-end" aria-hidden="true"></li>
    </ul>
  </div>
</div>

<h2 class="hj-section-title">Links</h2>

<div class="hj-home-links" aria-label="Profile links">
  <a class="hj-home-link-card" href="mailto:huijiang.wang@epfl.ch">
    <i class="fa-solid fa-envelope" aria-hidden="true"></i>
    <span>Email</span>
  </a>
  <a class="hj-home-link-card" href="https://www.linkedin.com/in/huijiang-wang-93b367b7/" target="_blank" rel="noopener noreferrer">
    <i class="fa-brands fa-linkedin" aria-hidden="true"></i>
    <span>LinkedIn</span>
  </a>
  <a class="hj-home-link-card" href="https://scholar.google.com/citations?user=-d_88akAAAAJ&hl=EN&oi=ao" target="_blank" rel="noopener noreferrer">
    <i class="ai ai-google-scholar" aria-hidden="true"></i>
    <span>Google Scholar</span>
  </a>
</div>
