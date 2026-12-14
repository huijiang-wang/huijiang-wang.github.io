---
layout: page
title: Research
permalink: /research/
nav: true
nav_order: 2
sitemap: true
---

<h2 class="hj-section-title">Current Projects</h2>

<div class="hj-research-current">
  <article class="hj-research-featured">
    <a class="hj-research-featured-media" href="https://huijiang-wang.github.io/phantac/" target="_blank" rel="noopener noreferrer">
      <img
        src="{{ '/assets/img/research/phantac-strawberry.jpg' | relative_url }}"
        alt="The three sensorized phalanges of the PhanTac finger curling around a strawberry"
        loading="lazy"
        decoding="async"
      >
    </a>
    <div class="hj-research-featured-body">
      <span class="hj-research-tag">2026 &middot; IEEE/ASME T-MECH (Accepted)</span>
      <h3 class="hj-research-featured-title">PhanTac</h3>
      <p class="hj-research-featured-subtitle">A fully sensorized finger with phalanx-level 3D tactile sensing</p>
      <p>
        Fingertip-only sensors miss most of a real grasp: when a finger curls around a strawberry, its middle and proximal segments touch the fruit too.
        PhanTac distributes magnetic 3D tactile sensing across all three phalanges&mdash;silicone skin with embedded magnets over flexible Hall-sensor
        boards&mdash;and a neural network turns the field readings into each phalanx's contact location and three-axis force, reaching 94.6% mean
        localization accuracy.
      </p>
      <p class="hj-research-keywords"><strong>Keywords:</strong> tactile sensing, anthropomorphic fingers, magnetic skin, distributed sensing</p>
      <div class="hj-research-links" aria-label="Resources for PhanTac">
        <a href="https://huijiang-wang.github.io/phantac/" target="_blank" rel="noopener noreferrer">Project page</a>
        <a href="{{ '/publications/' | relative_url }}?paper=wang2026phantac">Publication</a>
      </div>
    </div>
  </article>

  <article class="hj-research-featured">
    <a class="hj-research-featured-media" href="https://huijiang-wang.github.io/selfsensing-hand/" target="_blank" rel="noopener noreferrer">
      <img
        src="{{ '/assets/img/research/selfsensing-hand-teleop.jpg' | relative_url }}"
        alt="An operator wearing a VR headset teleoperates the compliant robot hand on a UR5 arm, which pours water from a bottle into a cup"
        loading="lazy"
        decoding="async"
      >
    </a>
    <div class="hj-research-featured-body">
      <span class="hj-research-tag">2026 &middot; arXiv preprint</span>
      <h3 class="hj-research-featured-title">Self-Sensing Compliant Hand</h3>
      <p class="hj-research-featured-subtitle">Speed-dictated shared force control in VR teleoperation</p>
      <p>
        In VR teleoperation the operator sees the object but cannot feel it. We show that the elastic transmission of a compliant, tendon-driven
        anthropomorphic hand can itself act as the sensor: series springs in the tendons, read by potentiometers in the forearm, let the hand estimate
        joint states and finger forces without finger-mounted sensors. A contact-aware shared controller then hands over to finger-level force control
        whose set point is dictated by the operator's grasping speed.
      </p>
      <p class="hj-research-keywords"><strong>Keywords:</strong> compliant hands, self-sensing, shared control, VR teleoperation</p>
      <div class="hj-research-links" aria-label="Resources for the Self-Sensing Compliant Hand">
        <a href="https://huijiang-wang.github.io/selfsensing-hand/" target="_blank" rel="noopener noreferrer">Project page</a>
        <a href="https://arxiv.org/abs/2611.32937" target="_blank" rel="noopener noreferrer">arXiv</a>
        <a href="{{ '/publications/' | relative_url }}?paper=wang2026selfsensinghand">Publication</a>
      </div>
    </div>
  </article>

  <article class="hj-research-featured">
    <a class="hj-research-featured-media hj-research-featured-media-light" href="{{ '/assets/img/research/modular-hand.jpg' | relative_url }}" target="_blank" rel="noopener noreferrer" title="Open full figure">
      <img
        src="{{ '/assets/img/research/modular-hand.jpg' | relative_url }}"
        alt="Finger module designs, fabricated finger modules, the assembled modular hand, and a CAD rendering of the modular finger-palm interface with interchangeable finger modules"
        loading="lazy"
        decoding="async"
      >
    </a>
    <div class="hj-research-featured-body">
      <span class="hj-research-tag">2026 &middot; arXiv preprint</span>
      <h3 class="hj-research-featured-title">Modular Hand Design</h3>
      <p class="hj-research-featured-subtitle">Multi-parameter finger benchmarking and selection</p>
      <p>
        Dexterous hand design spans morphology, actuation, and sensing, judged by both task-agnostic and task-dependent metrics. We built a hand platform
        whose fingers snap into a teleoperated hand, so candidate fingers&mdash;varying joints, bones, skin, and sensor placement&mdash;can be screened
        with quantitative benchmarks before full-hand validation. The optimized hand improves multi-object grasping and light-bulb screwing.
      </p>
      <p class="hj-research-keywords"><strong>Keywords:</strong> anthropomorphic hands, modular design, benchmarking, embodiment</p>
      <div class="hj-research-links" aria-label="Resources for Modular Hand Design">
        <a href="https://arxiv.org/abs/2606.11826" target="_blank" rel="noopener noreferrer">arXiv</a>
        <a href="{{ '/publications/' | relative_url }}?paper=zhang2026modularhand">Publication</a>
      </div>
    </div>
  </article>
</div>

<h2 class="hj-section-title">Research Themes</h2>

<div class="hj-research-grid">
  <article class="hj-research-card">
    <div class="hj-research-card-media">
      <img
        src="{{ '/assets/img/research/intelligent-soft-robot.jpg' | relative_url }}"
        alt="Self-healing soft robotic grippers featured on the cover of Advanced Intelligent Systems"
        loading="lazy"
        decoding="async"
      >
    </div>
    <div class="hj-research-card-body">
      <h3 class="hj-research-card-title">Soft &amp; Sensorised Grippers</h3>
      <p>
        Compliant, form-adaptive, and resilient robot bodies that use morphology and material intelligence to simplify physical interaction: hybrid
        suction-jamming and self-healing grippers, variable-stiffness fingers, and intrinsic sensing for reliable grasping in uncertain, industrial
        environments.
      </p>
      <p class="hj-research-keywords"><strong>Keywords:</strong> soft grippers, self-healing materials, variable stiffness, soft sensing</p>

      <h4 class="hj-research-subtitle">Selected papers</h4>
      <ul class="hj-research-paper-list">
        <li><a href="{{ '/publications/' | relative_url }}?paper=trehan2026eitgripper" title="An EIT-based Sensorised Universal Jamming Gripper for Intrinsic Localisation and Object Detection">IEEE/RSJ IROS, 2026</a></li>
        <li><a href="{{ '/publications/' | relative_url }}?paper=wang2025selfclosing" title="Self-Closing Suction Grippers for Industrial Grasping via Form-Flexible Design">IEEE RA-P, 2025</a></li>
        <li><a href="{{ '/publications/' | relative_url }}?paper=wang2023selfhealinggripper" title="Self-Regulated Self-Healing Robotic Gripper for Resilient and Adaptive Grasping">Adv. Intell. Syst., 2023 (Universal Gripper)</a> <span>(Issue Cover)</span></li>
        <li><a href="{{ '/publications/' | relative_url }}?paper=wang2023suctioncups" title="Self-Closing and Self-Healing Multi-Material Suction Cups for Energy-Efficient Vacuum Grippers">Adv. Intell. Syst., 2023 (Suction Cup)</a></li>
        <li><a href="{{ '/publications/' | relative_url }}?paper=legrand2024variablestiffness" title="A Variable Stiffness Anthropomorphic Finger Through Embodied Intelligence Design">IEEE RA-L, 2024</a></li>
        <li><a href="{{ '/publications/' | relative_url }}?paper=wang2026fibresensor" title="Integrated Sensing and Colour Expression of Spatial Status Using a Fibre Optic Sensor Pair">Opt. Laser Technol., 2026</a></li>
        <li><a href="{{ '/publications/' | relative_url }}?paper=sirithunge2023touchless" title="Soft Touchless Sensors and Touchless Sensing for Soft Robots">Front. Robot. AI, 2024</a></li>
      </ul>

      <div class="hj-research-links" aria-label="Resources for Soft and Sensorised Grippers">
        <a href="https://spectrum.ieee.org/video-friday-origami-microflyers" target="_blank" rel="noopener noreferrer">IEEE Spectrum</a>
        <a href="https://www.youtube.com/watch?v=96Zf6kjGASw" target="_blank" rel="noopener noreferrer">Robot video</a>
        <a href="https://www.eng.cam.ac.uk/news/self-healing-robotic-gripper-could-be-future-sustainable-soft-robotics" target="_blank" rel="noopener noreferrer">Cambridge news</a>
        <a href="{{ '/talks/#icra-2026-presentation-video' | relative_url }}">ICRA26 oral</a>
      </div>
    </div>
  </article>

  <article class="hj-research-card">
    <div class="hj-research-card-media">
      <img
        src="{{ '/assets/img/research/group2-new.jpg' | relative_url }}"
        alt="Dexterous robotic hand shown during teleoperation and physical interaction"
        loading="lazy"
        decoding="async"
      >
    </div>
    <div class="hj-research-card-body">
      <h3 class="hj-research-card-title">Dexterous Hands &amp; Teleoperation</h3>
      <p>
        Dexterous hands and arm-hand systems that manage high-dimensional motion through mechanical coordination, task-oriented morphology, and
        self-sensing compliance. Piano playing, hand-object interaction, and VR teleoperation serve as demanding testbeds for anthropomorphic design,
        contact-aware control, and shared human-robot authority.
      </p>
      <p class="hj-research-keywords"><strong>Keywords:</strong> dexterous hands, teleoperation, shared control, anthropomorphic design</p>

      <h4 class="hj-research-subtitle">Selected papers</h4>
      <ul class="hj-research-paper-list">
        <li><a href="{{ '/publications/' | relative_url }}?paper=wang2026phantac" title="PhanTac: A Fully Sensorized Anthropomorphic Finger with Phalanx-level Distributed 3D Tactile Sensing">IEEE/ASME T-MECH, 2026 (PhanTac)</a></li>
        <li><a href="{{ '/publications/' | relative_url }}?paper=wang2026selfsensinghand" title="Self-Sensing Compliant Anthropomorphic Hand for Speed-Dictated Shared Force Control in Teleoperation">arXiv, 2026 (Self-Sensing Hand)</a></li>
        <li><a href="{{ '/publications/' | relative_url }}?paper=wang2026anthropomorphism" title="Balancing Anthropomorphism and Task Specificity for Dexterous Hand Design">Embodied Intell. Conf., 2026</a></li>
        <li><a href="{{ '/publications/' | relative_url }}?paper=wang2024cooperativepiano" title="Human-Robot Cooperative Piano Playing with Learning-Based Real-Time Music Accompaniment">IEEE T-RO, 2024</a></li>
        <li><a href="{{ '/publications/' | relative_url }}?paper=yuan2025handobject" title="Hierarchical Procedural Framework for Low-Latency Robot-Assisted Hand-Object Interaction">IEEE SMC, 2025</a></li>
        <li><a href="{{ '/publications/' | relative_url }}?paper=wang2022expressivepiano" title="Data-Driven Simulation Framework for Expressive Piano Playing by an Anthropomorphic Hand with Variable Passive Properties">IEEE RoboSoft, 2022</a></li>
        <li><a href="{{ '/publications/' | relative_url }}?paper=wang2023reducedorder" title="Reduced-Order Modeling of a Soft Anthropomorphic Finger for Piano Keystrokes">TAROS, 2023</a></li>
      </ul>

      <div class="hj-research-links" aria-label="Resources for Dexterous Hands and Teleoperation">
        <a href="https://huijiang-wang.github.io/selfsensing-hand/" target="_blank" rel="noopener noreferrer">Self-Sensing Hand</a>
        <a href="{{ '/talks/#chia-2024-flash-talk-video' | relative_url }}">CHIA 2024 flash talk</a>
        <a href="https://www.eng.cam.ac.uk/news/research-human-robot-cooperative-piano-playing-hits-high-note-ai-conference" target="_blank" rel="noopener noreferrer">Cambridge feature</a>
      </div>
    </div>
  </article>

  <article class="hj-research-card">
    <div class="hj-research-card-media">
      <img
        src="{{ '/assets/img/research/group3-new.png' | relative_url }}"
        alt="Bio-inspired embodied control and human-robot cooperative piano-playing frameworks"
        loading="lazy"
        decoding="async"
      >
    </div>
    <div class="hj-research-card-body">
      <h3 class="hj-research-card-title">Bio-Inspired Design &amp; Control</h3>
      <p>
        Inspiration from nervous, musculoskeletal, and behavioural systems to co-design robot morphology and control&mdash;combining neural rhythm
        generation, embodied dynamics, adaptive locomotion, and human-robot co-adaptation, so that efficient behaviour emerges from the interplay of
        controller, body, environment, and human partner.
      </p>
      <p class="hj-research-keywords"><strong>Keywords:</strong> bio-inspired robotics, embodied control, neural rhythms, co-adaptation</p>

      <h4 class="hj-research-subtitle">Selected papers</h4>
      <ul class="hj-research-paper-list">
        <li><a href="{{ '/publications/' | relative_url }}?paper=zhang2026modularhand" title="Modular Anthropomorphic Hand Design via Multi-Parameter Finger Benchmarking and Selection">arXiv, 2026 (Hand Design)</a></li>
        <li><a href="{{ '/publications/' | relative_url }}?paper=wang2023upperlimbs" title="Coordinating Upper Limbs for Octave Playing on the Piano via Neuro-Musculoskeletal Modeling">Bioinspir. Biomim., 2023</a></li>
        <li><a href="{{ '/publications/' | relative_url }}?paper=wang2023selforganization" title="Self-Organization in Piano Playing: Why Pattern Transition?">Embodied Intell. Conf., 2023</a></li>
        <li><a href="{{ '/publications/' | relative_url }}?paper=wang2024emotionalalignment" title="Emotional Alignment for Human-Robot Cooperation in Musical Tasks">Embodied Intell. Conf., 2024</a></li>
        <li><a href="{{ '/publications/' | relative_url }}?paper=zhang2023locomotion" title="Adaptive Locomotion Learning for Quadruped Robots by Combining DRL with a Cosine Oscillator Based Rhythm Controller">Appl. Sci., 2023</a></li>
        <li><a href="{{ '/publications/' | relative_url }}?paper=chen2025footspine" title="Human-Inspired Foot-Spine Coordination Control for Stable Landing of Jumping Robots">CJME, 2025</a></li>
      </ul>

      <div class="hj-research-links" aria-label="Resources for Bio-Inspired Design and Control">
        <a href="{{ '/assets/video/cctv1-robot-fish-program-2016.mp4' | relative_url }}">Robot fish feature (Chinese)</a>
        <a href="{{ '/talks/' | relative_url }}">Talks</a>
      </div>
    </div>
  </article>
</div>

<section class="hj-research-info-block" aria-labelledby="academic-services">
  <h2 id="academic-services" class="hj-section-title">Academic Services</h2>

  <div class="hj-research-info-card">
    <table class="hj-research-info-table">
      <thead>
        <tr>
          <th scope="col">Role</th>
          <th scope="col">Event Name</th>
          <th scope="col">Time/Venue</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Program Chair</td>
          <td>The 6th <a href="https://embodied-intelligence.org/embodied-intelligence-conference-2026/" target="_blank" rel="noopener noreferrer">International Conference on Embodied Intelligence</a></td>
          <td>Online, 2026</td>
        </tr>
        <tr>
          <td>Associate Chair</td>
          <td>The 24th Towards Autonomous Robotic Systems Conference (TAROS)</td>
          <td>Cambridge, 2023</td>
        </tr>
        <tr>
          <td>Guest Editor</td>
          <td><a href="https://www.mdpi.com/journal/biomimetics/special_issues/62JH1B37TE">Biomimetics Special Issue: <em>Biomimetic Humanoid Robotics: From Foundation Models to Whole-Body Control</em></a><br><small>Co-guest editor with Prof. Junzhi Yu</small></td>
          <td>Biomimetics (SCIE, JCR Q1), 2026-2027</td>
        </tr>
        <tr>
          <td>Review Editor</td>
          <td>Front. Robot. AI, Soft Robotics Section</td>
          <td>2023</td>
        </tr>
        <tr>
          <td>Special Issue Guest Editor</td>
          <td>Front. Robot. AI Special Issues</td>
          <td>2024, 2025</td>
        </tr>
        <tr>
          <td>Reviewer</td>
          <td>T-RO; T-SRO; T-ASE; MMT; SORO; RSS; RA-L; AISY; ARR; EAAI; SciRep; ICRA; IROS; RoboSoft; ASR; Front. Robot. AI; Sensors</td>
          <td>Selected journals and conferences</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>

<section class="hj-research-info-block" aria-labelledby="mentoring-experience">
  <h2 id="mentoring-experience" class="hj-section-title">Mentoring Experience</h2>

  <div class="hj-research-info-card">
    <table class="hj-research-info-table">
      <thead>
        <tr>
          <th scope="col">Year</th>
          <th scope="col">Mentee</th>
          <th scope="col">Project / Institution</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>2026-2027</td>
          <td>Yijun Liu</td>
          <td>Semester Project, TUM&ndash;EPFL Double Degree</td>
        </tr>
        <tr>
          <td>2026</td>
          <td>Baptiste Ferrer</td>
          <td>Semester Project, EPFL</td>
        </tr>
        <tr>
          <td>2026</td>
          <td>Victor Van den Heuvel</td>
          <td>Master Project, École Polytechnique Fédérale de Lausanne</td>
        </tr>
        <tr>
          <td>2025</td>
          <td>Yu (Antares) Zhang</td>
          <td>PhD, École Polytechnique Fédérale de Lausanne</td>
        </tr>
        <tr>
          <td>2024</td>
          <td>Mingqi Yuan</td>
          <td>PhD student, The Hong Kong Polytechnic University</td>
        </tr>
        <tr>
          <td>2023</td>
          <td>Lawrence Schofield</td>
          <td>Master Thesis, University of Cambridge</td>
        </tr>
        <tr>
          <td>2022</td>
          <td>Emily Zhang</td>
          <td>Undergraduate, University of Cambridge</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>

<section class="hj-research-info-block" aria-labelledby="teaching-assistant">
  <h2 id="teaching-assistant" class="hj-section-title">Teaching Assistant</h2>

  <div class="hj-research-info-card">
    <table class="hj-research-info-table">
      <thead>
        <tr>
          <th scope="col">Term</th>
          <th scope="col">Course</th>
          <th scope="col">Details</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>2022 Fall</td>
          <td>Integrated Design Project, University of Cambridge, Part IB</td>
          <td>Undergraduate course; Instructor: Dr. Gemma Bale</td>
        </tr>
        <tr>
          <td>2021 Fall</td>
          <td>4M20: Introduction to Robotics, University of Cambridge, Tripos Part IIB</td>
          <td>Undergraduate and postgraduate course; Instructors: Prof. Fumiya Iida and Prof. Amanda Prorok</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>
