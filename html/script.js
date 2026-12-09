(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Ensure the hero backdrop word never clips past the hero edges on any font/viewport
  const fitHeroWord = () => {
    const heroEl = document.querySelector('.hero');
    const wordEl = document.querySelector('.hero-word');
    const spanEl = wordEl ? wordEl.querySelector('span') : null;
    if (!heroEl || !wordEl || !spanEl) return;
    const maxW = heroEl.clientWidth - 20;
    const rawW = spanEl.offsetWidth;
    if (!rawW || maxW <= 0) return;
    const fitted = Math.min(0.82, maxW / rawW);
    wordEl.style.setProperty('--word-scale', fitted.toFixed(4));
  };

  fitHeroWord();
  window.addEventListener('resize', fitHeroWord, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitHeroWord);
  }

  // Stagger tags cleanly inside each vertical section
  document.querySelectorAll('.stack-body').forEach(body => {
    body.querySelectorAll('.tag').forEach((tag, idx) => {
      tag.style.transitionDelay = `${idx * 45}ms`;
    });
  });

  // Interactive skill details panel populated strictly from resume
  const SKILL_DETAILS = {
    languages: {
      kicker: 'Technical · Programming Languages',
      title: 'Python · Java · C · SQL',
      desc: 'Core programming languages from my technical toolkit. Used Python to build the computer vision system for automatic number plate detection and vehicle tracking, alongside Java, C, and SQL fundamentals.'
    },
    mern: {
      kicker: 'Technical · Web Development',
      title: 'React · Node · Express',
      desc: 'Used to build full-stack web applications, including the web-based AI CRM platform to organize customer information, manage interactions, handle user authentication, and power the customer details dashboard.'
    },
    frontend: {
      kicker: 'Technical · Web Development',
      title: 'HTML · CSS · JavaScript',
      desc: 'Core front-end web technologies used for designing responsive, accessible interfaces, including the web-based interface for blockchain certificate verification.'
    },
    ai: {
      kicker: 'Technical · Generative AI & Automation',
      title: 'AI · LLMs · Automation',
      desc: 'Applied in generative AI media tooling for image, video, and audio workflows, testing models and media pipelines, prompt engineering, API/model integration, and AI-based CRM decision support.'
    },
    cv: {
      kicker: 'Technical · Computer Vision',
      title: 'OpenCV · YOLO',
      desc: 'Used with EasyOCR in my Automatic Number Plate Detection and Vehicle Tracking System to detect vehicles, extract number plate text automatically, and log entry and exit records.'
    },
    data: {
      kicker: 'Technical · Data & Databases',
      title: 'Pandas · NumPy · MongoDB',
      desc: 'Used for data handling, preparing datasets, and evaluating model outputs, with MongoDB powering database storage in the AI-based CRM system.'
    },
    premiere: {
      kicker: 'Creative & Marketing · Video Editing',
      title: 'Premiere Pro',
      desc: 'Used for video editing and post-production for college events and social media content—recognized with the Youth Red Cross Club Best Video Editor Award.'
    },
    davinci: {
      kicker: 'Creative & Marketing · Video Editing',
      title: 'DaVinci Resolve',
      desc: 'Used for video editing and post-production workflows to produce and finish media content for college events and social media.'
    },
    capcut: {
      kicker: 'Creative & Marketing · Video Editing',
      title: 'CapCut',
      desc: 'Used alongside Premiere Pro and DaVinci Resolve for editing video content for social media and college activities.'
    },
    seo: {
      kicker: 'Creative & Marketing · Digital Marketing',
      title: 'SEO',
      desc: 'Search engine optimization paired with keyword research and marketing analytics to support discoverability, backed by HubSpot Academy Digital Marketing certification.'
    },
    content: {
      kicker: 'Creative & Marketing · Digital Marketing',
      title: 'Content marketing',
      desc: 'Creating and structuring digital and video content for social media and audience engagement, aligned with HubSpot Academy Digital Marketing training.'
    },
    ads: {
      kicker: 'Creative & Marketing · Digital Marketing',
      title: 'Digital ads',
      desc: 'Digital advertising and campaign optimization backed by HubSpot Academy Digital Marketing and Google Ads Skillshop AI-Powered Performance Ads certifications.'
    }
  };

  const skillTags = Array.from(document.querySelectorAll('.skill-tag[data-skill]'));
  const skillPanelInner = document.getElementById('skill-panel-inner');
  const skillKicker = document.getElementById('skill-kicker');
  const skillTitle = document.getElementById('skill-title');
  const skillDesc = document.getElementById('skill-desc');

  let activeSkillKey = 'languages';
  let skillSwapTimer = null;

  const showSkillDetail = key => {
    const detail = SKILL_DETAILS[key];
    if (!detail || !skillPanelInner) return;

    skillTags.forEach(btn => {
      const isMatch = btn.dataset.skill === key;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });

    if (key === activeSkillKey) return;
    activeSkillKey = key;

    if (reduced) {
      skillKicker.textContent = detail.kicker;
      skillTitle.textContent = detail.title;
      skillDesc.textContent = detail.desc;
      return;
    }

    if (skillSwapTimer) clearTimeout(skillSwapTimer);
    skillPanelInner.classList.add('is-swapping');
    skillSwapTimer = setTimeout(() => {
      skillKicker.textContent = detail.kicker;
      skillTitle.textContent = detail.title;
      skillDesc.textContent = detail.desc;
      requestAnimationFrame(() => {
        skillPanelInner.classList.remove('is-swapping');
      });
    }, 130);
  };

  skillTags.forEach(btn => {
    const key = btn.dataset.skill;
    btn.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'touch') showSkillDetail(key);
    });
    btn.addEventListener('focus', () => showSkillDetail(key));
    btn.addEventListener('click', () => showSkillDetail(key));
  });

  // Assign deterministic stagger delays per group
  ['.contact .reveal'].forEach(selector => {
    document.querySelectorAll(selector).forEach((el, idx) => {
      el.dataset.delay = String(idx * 110);
    });
  });

  // Scroll reveal observer & smooth motion effects (skipped when reduced motion is preferred)
  const reveals = document.querySelectorAll('.reveal');
  const projectsStage = document.querySelector('.projects-stage');
  const projectsDeck = document.querySelector('.projects');
  const experienceBody = document.getElementById('experience-body');
  let onProjectsRevealed = null;
  let onExperienceRevealed = null;

  if (reduced) {
    reveals.forEach(el => el.classList.add('visible'));
  } else {
    // Prepare subtle, zero-layout-shift typing targets for Experience & Process
    const expTargets = Array.from(document.querySelectorAll('#experience .type-target')).map(el => {
      const fullText = el.textContent;
      const ghost = document.createElement('span');
      ghost.className = 'type-ghost';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.textContent = fullText;

      const live = document.createElement('span');
      live.className = 'type-live';
      live.setAttribute('aria-hidden', 'true');

      el.classList.add('type-wrap');
      el.setAttribute('aria-label', fullText);
      el.textContent = '';
      el.appendChild(ghost);
      el.appendChild(live);
      return { el, live, fullText };
    });

    let experienceTyped = false;
    const typeTarget = (item, charsPerSec) => new Promise(resolve => {
      const { live, fullText } = item;
      const textNode = document.createTextNode('');
      const caret = document.createElement('span');
      caret.className = 'type-caret';
      caret.setAttribute('aria-hidden', 'true');
      live.textContent = '';
      live.appendChild(textNode);
      live.appendChild(caret);

      const start = performance.now();
      const step = now => {
        const count = Math.min(fullText.length, Math.floor(((now - start) / 1000) * charsPerSec));
        textNode.nodeValue = fullText.slice(0, count);
        if (count < fullText.length) {
          requestAnimationFrame(step);
        } else {
          resolve(caret);
        }
      };
      requestAnimationFrame(step);
    });

    onExperienceRevealed = async () => {
      if (experienceTyped || !expTargets.length) return;
      experienceTyped = true;
      await new Promise(r => setTimeout(r, 240));
      for (let i = 0; i < expTargets.length; i++) {
        const speed = i === 0 ? 88 : 165;
        const caret = await typeTarget(expTargets[i], speed);
        if (i < expTargets.length - 1) {
          caret.remove();
          await new Promise(r => setTimeout(r, i === 0 ? 140 : 45));
        } else {
          caret.classList.add('is-done');
          setTimeout(() => {
            expTargets.forEach(({ el, fullText }) => {
              el.classList.remove('type-wrap');
              el.removeAttribute('aria-label');
              el.textContent = fullText;
            });
          }, 380);
        }
      }
    };

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const delay = entry.target.dataset.delay || '0';
        entry.target.style.transitionDelay = `${delay}ms`;
        entry.target.classList.add('visible');
        if (entry.target === projectsStage && typeof onProjectsRevealed === 'function') {
          onProjectsRevealed();
        }
        if (entry.target === experienceBody && typeof onExperienceRevealed === 'function') {
          onExperienceRevealed();
        }
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    reveals.forEach(el => observer.observe(el));

    // Smooth stat count-up
    document.querySelectorAll('.stat strong').forEach((el, idx) => {
      const raw = el.textContent.trim();
      const target = parseInt(raw, 10);
      if (Number.isNaN(target)) return;
      const pad = raw.length;
      const startVal = target > 100 ? target - 18 : 0;
      const duration = 1100;
      const startDelay = 450 + idx * 120;

      setTimeout(() => {
        const startTime = performance.now();
        const step = now => {
          const t = Math.min((now - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          const current = Math.round(startVal + (target - startVal) * eased);
          el.textContent = String(current).padStart(pad, '0');
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, startDelay);
    });

    // Smooth RAF-interpolated scroll progress, hero parallax & pointer tilt
    const progressBar = document.querySelector('.scroll-progress');
    const hero = document.querySelector('.hero');
    const heroWord = document.querySelector('.hero-word');
    const portrait = document.querySelector('.portrait');
    const device = document.querySelector('.device');

    let targetScroll = window.scrollY;
    let smoothScroll = targetScroll;
    let pointerX = 0;
    let pointerY = 0;
    let smoothPX = 0;
    let smoothPY = 0;
    let devRX = 0;
    let devRY = 0;
    let targetDevRX = 0;
    let targetDevRY = 0;
    let rafId = null;

    const tick = () => {
      smoothScroll += (targetScroll - smoothScroll) * 0.12;
      smoothPX += (pointerX - smoothPX) * 0.08;
      smoothPY += (pointerY - smoothPY) * 0.08;
      devRX += (targetDevRX - devRX) * 0.12;
      devRY += (targetDevRY - devRY) * 0.12;

      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      if (progressBar) {
        progressBar.style.transform = `scaleX(${Math.min(Math.max(smoothScroll / maxScroll, 0), 1).toFixed(4)})`;
      }

      const heroHeight = hero ? hero.offsetHeight : 660;
      const heroScroll = Math.min(smoothScroll, heroHeight);
      if (heroWord) {
        heroWord.style.transform = `translate3d(${(-heroScroll * 0.06 + smoothPX * -10).toFixed(2)}px, ${(heroScroll * 0.14).toFixed(2)}px, 0)`;
      }
      if (portrait) {
        portrait.style.translate = `${(smoothPX * 10).toFixed(2)}px ${(heroScroll * 0.08 + smoothPY * 6).toFixed(2)}px`;
      }
      if (device && device.classList.contains('visible')) {
        device.style.setProperty('--rx', `${devRX.toFixed(2)}deg`);
        device.style.setProperty('--ry', `${devRY.toFixed(2)}deg`);
      }

      const settled =
        Math.abs(targetScroll - smoothScroll) < 0.2 &&
        Math.abs(pointerX - smoothPX) < 0.002 &&
        Math.abs(pointerY - smoothPY) < 0.002 &&
        Math.abs(targetDevRX - devRX) < 0.02 &&
        Math.abs(targetDevRY - devRY) < 0.02;

      if (settled) {
        if (device && targetDevRX === 0 && targetDevRY === 0) {
          device.classList.remove('is-tilting');
        }
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', () => {
      targetScroll = window.scrollY;
      kick();
    }, { passive: true });

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (hero && finePointer) {
      hero.addEventListener('pointermove', e => {
        const rect = hero.getBoundingClientRect();
        pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        kick();
      });
      hero.addEventListener('pointerleave', () => {
        pointerX = 0;
        pointerY = 0;
        kick();
      });
    }

    if (device && finePointer) {
      device.addEventListener('pointermove', e => {
        device.classList.add('is-tilting');
        const rect = device.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        targetDevRX = -ny * 10;
        targetDevRY = nx * 12;
        kick();
      });
      device.addEventListener('pointerleave', () => {
        targetDevRX = 0;
        targetDevRY = 0;
        kick();
      });
    }

    if (window.scrollY > 0) kick();
  }

  // Stack-and-fan project carousel motion (mirrors 4-3.mp4)
  const projectCards = Array.from(document.querySelectorAll('.projects .project'));
  const deckDots = Array.from(document.querySelectorAll('.deck-dot'));
  const deckPrevBtn = document.getElementById('deck-prev');
  const deckNextBtn = document.getElementById('deck-next');

  let activeDeckIdx = 1;
  let deckAnimating = false;
  let deckHovering = false;
  let deckTimer = null;
  let deckPhaseTimer = null;

  const syncDeckSlots = () => {
    const total = projectCards.length;
    projectCards.forEach((card, idx) => {
      const rel = (idx - activeDeckIdx + total) % total;
      const slot = rel === 0 ? '0' : rel === 1 ? '1' : '-1';
      card.dataset.slot = slot;
    });
    deckDots.forEach((dot, idx) => {
      const active = idx === activeDeckIdx;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-current', active ? 'true' : 'false');
    });
  };

  const stopDeckCycle = () => {
    if (deckTimer) {
      clearInterval(deckTimer);
      deckTimer = null;
    }
  };

  const goToDeckIndex = nextIdx => {
    if (reduced || !projectsDeck || deckAnimating || !projectCards.length) return;
    const total = projectCards.length;
    const target = ((nextIdx % total) + total) % total;
    if (target === activeDeckIdx && projectsDeck.dataset.phase === 'spread') return;

    deckAnimating = true;
    projectsDeck.dataset.phase = 'stacking';
    if (deckPhaseTimer) clearTimeout(deckPhaseTimer);

    deckPhaseTimer = setTimeout(() => {
      activeDeckIdx = target;
      syncDeckSlots();
      requestAnimationFrame(() => {
        projectsDeck.dataset.phase = 'spread';
        setTimeout(() => {
          deckAnimating = false;
        }, 720);
      });
    }, 440);
  };

  const startDeckCycle = () => {
    if (reduced || !projectsDeck || deckTimer) return;
    deckTimer = setInterval(() => {
      const modalOpen = modalBackdrop && modalBackdrop.classList.contains('open');
      if (!deckHovering && !modalOpen && !document.hidden) {
        goToDeckIndex(activeDeckIdx + 1);
      }
    }, 4000);
  };

  if (!reduced && projectsDeck && projectCards.length) {
    syncDeckSlots();

    onProjectsRevealed = () => {
      setTimeout(() => {
        projectsDeck.dataset.phase = 'spread';
        startDeckCycle();
      }, 280);
    };

    if (projectsStage) {
      projectsStage.addEventListener('pointerenter', () => {
        deckHovering = true;
      });
      projectsStage.addEventListener('pointerleave', () => {
        deckHovering = false;
      });
      projectsStage.addEventListener('focusin', () => {
        deckHovering = true;
      });
      projectsStage.addEventListener('focusout', e => {
        if (!projectsStage.contains(e.relatedTarget)) deckHovering = false;
      });

      let touchStartX = 0;
      projectsStage.addEventListener('touchstart', e => {
        if (e.touches[0]) touchStartX = e.touches[0].clientX;
      }, { passive: true });
      projectsStage.addEventListener('touchend', e => {
        if (!e.changedTouches[0]) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 40) {
          stopDeckCycle();
          goToDeckIndex(activeDeckIdx + (dx < 0 ? 1 : -1));
          startDeckCycle();
        }
      }, { passive: true });
    }

    if (deckPrevBtn) {
      deckPrevBtn.addEventListener('click', () => {
        stopDeckCycle();
        goToDeckIndex(activeDeckIdx - 1);
        startDeckCycle();
      });
    }
    if (deckNextBtn) {
      deckNextBtn.addEventListener('click', () => {
        stopDeckCycle();
        goToDeckIndex(activeDeckIdx + 1);
        startDeckCycle();
      });
    }
    deckDots.forEach(dot => {
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.dataset.index || '0', 10);
        stopDeckCycle();
        goToDeckIndex(idx);
        startDeckCycle();
      });
    });
  }

  // Certification right-side logo showcase & tap/hover/focus support
  const CERT_DETAILS = {
    hubspot: {
      kicker: 'Issued by · HubSpot Academy',
      title: 'HubSpot Digital Marketing',
      logo: 'logos/hubspot.svg',
      alt: 'HubSpot logo'
    },
    google: {
      kicker: 'Issued by · Google Ads Skillshop',
      title: 'Google AI-Powered Performance Ads',
      logo: 'logos/google.svg',
      alt: 'Google logo'
    },
    infosys: {
      kicker: 'Issued by · Infosys Springboard',
      title: 'Infosys Springboard Microcontrollers & Coding',
      logo: 'logos/infosys-springboard.png',
      alt: 'Infosys Springboard logo'
    },
    redhat: {
      kicker: 'Issued by · Red Hat',
      title: 'Red Hat System Administration',
      logo: 'logos/redhat.svg',
      alt: 'Red Hat logo'
    },
    uipath: {
      kicker: 'Issued by · UiPath Academy',
      title: 'UiPath Automation Developer Associate',
      logo: 'logos/uipath.svg',
      alt: 'UiPath logo'
    }
  };

  const certItems = Array.from(document.querySelectorAll('.cert-item[data-cert]'));
  const certPanelInner = document.getElementById('cert-panel-inner');
  const certKicker = document.getElementById('cert-kicker');
  const certPreviewImg = document.getElementById('cert-preview-img');
  const certTitle = document.getElementById('cert-title');

  let activeCertKey = 'hubspot';
  let certSwapTimer = null;

  const showCertDetail = key => {
    const detail = CERT_DETAILS[key];
    if (!detail || !certPanelInner) return;

    certItems.forEach(btn => {
      const match = btn.dataset.cert === key;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-pressed', match ? 'true' : 'false');
    });

    if (key === activeCertKey) return;
    activeCertKey = key;

    if (reduced) {
      certKicker.textContent = detail.kicker;
      certPreviewImg.src = detail.logo;
      certPreviewImg.alt = detail.alt;
      certTitle.textContent = detail.title;
      return;
    }

    if (certSwapTimer) clearTimeout(certSwapTimer);
    certPanelInner.classList.add('is-swapping');
    certSwapTimer = setTimeout(() => {
      certKicker.textContent = detail.kicker;
      certPreviewImg.src = detail.logo;
      certPreviewImg.alt = detail.alt;
      certTitle.textContent = detail.title;
      requestAnimationFrame(() => {
        certPanelInner.classList.remove('is-swapping');
      });
    }, 130);
  };

  certItems.forEach(item => {
    const key = item.dataset.cert;
    item.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'touch') showCertDetail(key);
    });
    item.addEventListener('focus', () => showCertDetail(key));
    item.addEventListener('click', () => showCertDetail(key));
  });

  // Smooth back-to-top anchor
  const backTop = document.querySelector('.back-top');
  if (backTop) {
    backTop.addEventListener('click', e => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  // Project details modal populated strictly from resume details
  const PROJECT_ORDER = ['crm', 'plate', 'cert'];
  const PROJECTS = {
    crm: {
      number: '01',
      category: 'AI · Web Platform',
      title: 'AI-Based Customer Relationship Management (CRM) System',
      image: 'project-crm.jpg',
      imageAlt: 'AI-based CRM system interface',
      overview: 'A web-based CRM platform built to organize customer information, manage customer interactions, and support decision-making using AI-based features.',
      problem: 'Organizing customer information, securing access to customer records, and analyzing customer data to support decision-making.',
      contributions: [
        'Built a web-based CRM platform to organize customer information and manage customer interactions.',
        'Added user authentication and a dashboard for managing customer details.',
        'Added AI-based features to analyze customer information and support decision-making.'
      ],
      technologies: ['React.js', 'Node.js', 'Express.js', 'MongoDB'],
      features: [
        'Customer information organization and interaction management',
        'User authentication and management dashboard for customer details',
        'AI-based customer analysis features to support decision-making'
      ],
      results: 'Not provided in resume — add measurable outcomes, live demo link, repository URL, or additional screenshots here.'
    },
    plate: {
      number: '02',
      category: 'Computer Vision · Automation',
      title: 'Automatic Number Plate Detection and Vehicle Tracking System',
      image: 'project-plate.jpg',
      imageAlt: 'Automatic number plate detection and vehicle tracking system',
      overview: 'A computer vision system built to detect vehicles, read number plates automatically, and automate vehicle entry and exit logging with date and time records.',
      problem: 'Manual detection of vehicle number plates and manual recording of vehicle entry and exit logs with date and time.',
      contributions: [
        'Built a computer vision system to detect and read vehicle number plates automatically.',
        'Used YOLO and EasyOCR to detect vehicles and extract number plate information.',
        'Automated vehicle entry and exit logging with date and time records.'
      ],
      technologies: ['Python', 'OpenCV', 'YOLO', 'EasyOCR'],
      features: [
        'Automated vehicle detection using YOLO',
        'Number plate extraction using OpenCV and EasyOCR',
        'Automated vehicle entry and exit logging with date and time records'
      ],
      results: 'Not provided in resume — add accuracy metrics, sample output, demo link, or repository URL here.'
    },
    cert: {
      number: '03',
      category: 'Blockchain · Web',
      title: 'Blockchain-Based Certificate Verification System',
      image: 'project-cert.jpg',
      imageAlt: 'Blockchain-based certificate verification system',
      overview: 'A blockchain-based system with an accessible web-based interface for secure and reliable certificate authenticity verification.',
      problem: 'Reducing the risk of fake or modified certificates by enabling users to verify certificate authenticity securely and reliably.',
      contributions: [
        'Developed a blockchain-based system for secure and reliable certificate verification.',
        'Enabled users to verify certificate authenticity and reduce the risk of fake or modified certificates.',
        'Designed a web-based interface to make certificate verification accessible.'
      ],
      technologies: ['Blockchain', 'Web Technologies'],
      features: [
        'Blockchain-based system for secure and reliable certificate verification',
        'Authenticity checks to reduce the risk of fake or modified certificates',
        'Accessible web-based verification interface'
      ],
      results: 'Not provided in resume — add deployment notes, demo link, repository URL, or additional screenshots here.'
    }
  };

  const modalBackdrop = document.getElementById('project-modal');
  const modalBody = document.getElementById('modal-body');
  const modalNum = document.getElementById('modal-num');
  const modalCat = document.getElementById('modal-cat');
  const modalImg = document.getElementById('modal-img');
  const modalTitle = document.getElementById('modal-title');
  const modalTags = document.getElementById('modal-tags');
  const modalOverview = document.getElementById('modal-overview');
  const modalProblem = document.getElementById('modal-problem');
  const modalContributions = document.getElementById('modal-contributions');
  const modalFeatures = document.getElementById('modal-features');
  const modalResults = document.getElementById('modal-results');
  const closeBtn = document.getElementById('modal-close');
  const backBtn = document.getElementById('modal-back');
  const prevBtn = document.getElementById('modal-prev');
  const nextBtn = document.getElementById('modal-next');

  let activeProjectId = null;
  let lastTriggerEl = null;

  const fillList = (el, items) => {
    el.innerHTML = '';
    items.forEach(text => {
      const li = document.createElement('li');
      li.textContent = text;
      el.appendChild(li);
    });
  };

  const renderProjectModal = id => {
    const data = PROJECTS[id];
    if (!data) return;
    activeProjectId = id;
    modalNum.textContent = data.number;
    modalCat.textContent = data.category;
    modalImg.src = data.image;
    modalImg.alt = data.imageAlt;
    modalTitle.textContent = data.title;
    modalOverview.textContent = data.overview;
    modalProblem.textContent = data.problem;

    modalTags.innerHTML = '';
    data.technologies.forEach(tech => {
      const span = document.createElement('span');
      span.className = 'tag';
      span.textContent = tech;
      modalTags.appendChild(span);
    });

    fillList(modalContributions, data.contributions);
    fillList(modalFeatures, data.features);

    modalResults.innerHTML = '';
    const noteLabel = document.createElement('strong');
    noteLabel.textContent = 'Pending details';
    modalResults.appendChild(noteLabel);
    modalResults.appendChild(document.createTextNode(data.results));

    if (modalBody) modalBody.scrollTop = 0;
  };

  const openModal = (id, triggerEl) => {
    if (!PROJECTS[id] || !modalBackdrop) return;
    lastTriggerEl = triggerEl || document.activeElement;
    renderProjectModal(id);
    modalBackdrop.classList.add('open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  };

  const closeModal = () => {
    if (!modalBackdrop || !modalBackdrop.classList.contains('open')) return;
    modalBackdrop.classList.remove('open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus({ preventScroll: true });
    }
    if (document.getElementById('projects') && window.location.hash.startsWith('#project-')) {
      history.replaceState(null, '', '#projects');
    }
    activeProjectId = null;
  };

  document.querySelectorAll('.project[data-project]').forEach(card => {
    card.addEventListener('click', e => {
      e.preventDefault();
      openModal(card.dataset.project, card);
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      closeModal();
      const projectsSec = document.getElementById('projects');
      if (projectsSec) {
        projectsSec.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      }
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const idx = PROJECT_ORDER.indexOf(activeProjectId);
      renderProjectModal(PROJECT_ORDER[(idx - 1 + PROJECT_ORDER.length) % PROJECT_ORDER.length]);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const idx = PROJECT_ORDER.indexOf(activeProjectId);
      renderProjectModal(PROJECT_ORDER[(idx + 1) % PROJECT_ORDER.length]);
    });
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', e => {
      if (e.target === modalBackdrop) closeModal();
    });
  }

  window.addEventListener('keydown', e => {
    if (!modalBackdrop || !modalBackdrop.classList.contains('open')) return;
    if (e.key === 'Escape') {
      closeModal();
    } else if (e.key === 'ArrowLeft' && prevBtn) {
      prevBtn.click();
    } else if (e.key === 'ArrowRight' && nextBtn) {
      nextBtn.click();
    }
  });

  const initialHash = window.location.hash.replace('#project-', '');
  if (PROJECTS[initialHash]) {
    openModal(initialHash, document.querySelector(`.project[data-project="${initialHash}"]`));
  }
})();
