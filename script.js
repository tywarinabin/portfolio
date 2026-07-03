// ========================================
// GOOGLE ANALYTICS HELPER
// ========================================
globalThis.trackEvent = function(eventName, eventParams = {}) {
  if (typeof gtag === 'function') {
    gtag('event', eventName, eventParams);
  }
};

function handleProgressBarIntersect(entries, obs) {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const bar = entry.target;
      const width = bar.dataset.width;
      setTimeout(() => {
        bar.style.width = width + '%';
      }, 200);
      obs.unobserve(bar);
    }
  });
}

function handleTimelineIntersect(entries, obs) {
  const timelineItems = document.querySelectorAll('.timeline-item');
  const itemsArray = Array.from(timelineItems);
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const item = entry.target;
      const index = itemsArray.indexOf(item);
      setTimeout(() => {
        item.classList.add('visible');
      }, index * 150);
      obs.unobserve(item);
    }
  });
}

function handleSectionReveal(entries, obs) {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('active');
      obs.unobserve(entry.target);
    }
  });
}

function handleCounterIntersect(entries, obs) {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const counter = entry.target;
      const target = Number.parseInt(counter.textContent);
      let current = 0;
      const increment = target / 50;
      const stepTime = 2000 / 50;
      
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          counter.textContent = target + '+';
          clearInterval(timer);
        } else {
          counter.textContent = Math.floor(current) + '+';
        }
      }, stepTime);
      
      obs.unobserve(counter);
    }
  });
}

document.addEventListener('DOMContentLoaded', function() {
  // ========================================
  // CURSOR FOLLOWER EFFECT (Professional Touch)
  // ========================================
  const cursor = document.createElement('div');
  cursor.classList.add('cursor-follower');
  document.body.appendChild(cursor);
  
  const cursorDot = document.createElement('div');
  cursorDot.classList.add('cursor-dot');
  document.body.appendChild(cursorDot);

  let mouseX = 0, mouseY = 0;
  let cursorX = 0, cursorY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.left = mouseX + 'px';
    cursorDot.style.top = mouseY + 'px';
  });

  function animateCursor() {
    cursorX += (mouseX - cursorX) * 0.1;
    cursorY += (mouseY - cursorY) * 0.1;
    cursor.style.left = cursorX + 'px';
    cursor.style.top = cursorY + 'px';
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Scale cursor on hover over interactive elements
  const interactiveElements = document.querySelectorAll('a, button, .btn, .project-card, .skill-item, .contact-card');
  interactiveElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(1.5)';
      cursor.style.borderColor = 'var(--primary-color)';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(1)';
      cursor.style.borderColor = 'var(--accent-color)';
    });
  });

  // ========================================
  // MOBILE MENU TOGGLE
  // ========================================
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('nav');
  
  menuToggle.addEventListener('click', function() {
    nav.classList.toggle('active');
    menuToggle.classList.toggle('active');
    menuToggle.querySelector('i').classList.toggle('fa-bars');
    menuToggle.querySelector('i').classList.toggle('fa-times');
  });

  // ========================================
  // SMOOTH SCROLLING
  // ========================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        nav.classList.remove('active');
        menuToggle.classList.remove('active');
        menuToggle.querySelector('i').classList.add('fa-bars');
        menuToggle.querySelector('i').classList.remove('fa-times');
        
        window.scrollTo({
          top: targetElement.offsetTop - 80,
          behavior: 'smooth'
        });
      }
    });
  });

  // ========================================
  // BACK TO TOP BUTTON
  // ========================================
  const backToTopButton = document.getElementById('backToTop');
  
  window.addEventListener('scroll', () => {
    if (window.pageYOffset > 300) {
      backToTopButton.classList.add('show');
    } else {
      backToTopButton.classList.remove('show');
    }
  });
  
  backToTopButton.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  // ========================================
  // PROGRESS BAR ANIMATION
  // ========================================
  const animateProgressBars = () => {
    const progressBars = document.querySelectorAll('.progress');
    
    const observer = new IntersectionObserver(handleProgressBarIntersect, { threshold: 0.3 });
    
    progressBars.forEach(bar => {
      bar.style.width = '0';
      observer.observe(bar);
    });
  };

  // ========================================
  // TIMELINE ANIMATION
  // ========================================
  const animateTimelineItems = () => {
    const timelineItems = document.querySelectorAll('.timeline-item');
    
    const observer = new IntersectionObserver(handleTimelineIntersect, { threshold: 0.3 });
    
    timelineItems.forEach(item => observer.observe(item));
  };

  // ========================================
  // SECTION REVEAL ANIMATION
  // ========================================
  const revealSections = () => {
    const sections = document.querySelectorAll('section');
    
    const observer = new IntersectionObserver(handleSectionReveal, { threshold: 0.1 });
    
    sections.forEach(section => {
      section.classList.add('reveal');
      observer.observe(section);
    });
  };

  // ========================================
  // COUNTER ANIMATION FOR STATS
  // ========================================
  const animateCounters = () => {
    const counters = document.querySelectorAll('.stat-number');
    
    const observer = new IntersectionObserver(handleCounterIntersect, { threshold: 0.5 });
    
    counters.forEach(counter => observer.observe(counter));
  };

  // ========================================
  // HEADER SCROLL EFFECT
  // ========================================
  window.addEventListener('scroll', function() {
    const header = document.querySelector('header');
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // ========================================
  // PROJECT CARD TILT EFFECT
  // ========================================
  const projectCards = document.querySelectorAll('.project-card');
  projectCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = (y - centerY) / 20;
      const rotateY = (centerX - x) / 20;
      
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
    });
  });

  // ========================================
  // SKILL ITEMS HOVER EFFECT
  // ========================================
  const skillItems = document.querySelectorAll('.skill-item');
  skillItems.forEach(item => {
    item.addEventListener('mouseenter', () => {
      const progress = item.querySelector('.progress');
      if (progress) {
        progress.style.filter = 'brightness(1.2)';
      }
    });
    item.addEventListener('mouseleave', () => {
      const progress = item.querySelector('.progress');
      if (progress) {
        progress.style.filter = 'brightness(1)';
      }
    });
  });

  // ========================================
  // INITIALIZE ANIMATIONS
  // ========================================
  animateProgressBars();
  animateTimelineItems();
  revealSections();
  animateCounters();

  // ========================================
  // LAZY LOADING IMAGES
  // ========================================
  const images = document.querySelectorAll('img[data-src]');
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        delete img.dataset.src;
        observer.unobserve(img);
      }
    });
  }, { threshold: 0.1 });

  images.forEach(img => imageObserver.observe(img));

  // ========================================
  // ACTIVE NAVIGATION HIGHLIGHTING
  // ========================================
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('nav a');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      if (window.pageYOffset >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active-link');
      if (link.getAttribute('href').substring(1) === current) {
        link.classList.add('active-link');
      }
    });
  });

  // ========================================
  // TYPING EFFECT FOR HERO
  // ========================================
  const typingElement = document.querySelector('.typing-name');
  if (typingElement) {
    const text = typingElement.textContent;
    typingElement.textContent = '';
    typingElement.style.borderRight = '3px solid var(--primary-color)';
    
    let i = 0;
    const typeWriter = () => {
      if (i < text.length) {
        typingElement.textContent += text.charAt(i);
        i++;
        setTimeout(typeWriter, 100);
      } else {
        setTimeout(() => {
          typingElement.style.borderRight = 'none';
        }, 1000);
      }
    };
    
    setTimeout(typeWriter, 500);
  }

  // ========================================
  // OUTBOUND & CONTACT LINK TRACKING
  // ========================================
  document.querySelectorAll('a[target="_blank"]').forEach(link => {
    link.addEventListener('click', function() {
      globalThis.trackEvent('outbound_link_click', {
        link_url: this.href,
        link_classes: this.className
      });
    });
  });
  
  document.querySelectorAll('a[href^="mailto:"], a[href^="tel:"]').forEach(link => {
    link.addEventListener('click', function() {
      globalThis.trackEvent('contact_link_click', {
        link_url: this.href,
        link_type: this.href.startsWith('mailto:') ? 'email' : 'phone'
      });
    });
  });

  // ========================================
  // CONVOCATIONS SLIDER
  // ========================================
  const slider = document.querySelector('.slider');
  if(slider) {
    const slides = document.querySelectorAll('.slide');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    const dots = document.querySelectorAll('.dot');
    let currentIndex = 0;
    
    function updateSlider(index) {
      slider.style.transform = `translateX(-${index * 100}%)`;
      dots.forEach(dot => dot.classList.remove('active'));
      if(dots[index]) dots[index].classList.add('active');
      
      slides.forEach(slide => slide.classList.remove('active'));
      if(slides[index]) slides[index].classList.add('active');
    }
    
    if(nextBtn) {
      nextBtn.addEventListener('click', () => {
        currentIndex = (currentIndex + 1) % slides.length;
        updateSlider(currentIndex);
      });
    }
    
    if(prevBtn) {
      prevBtn.addEventListener('click', () => {
        currentIndex = (currentIndex - 1 + slides.length) % slides.length;
        updateSlider(currentIndex);
      });
    }
    
    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        currentIndex = idx;
        updateSlider(currentIndex);
      });
    });
  }
});

// ========================================
// VIEW MORE PROJECTS
// ========================================
document.querySelector('.view-more-btn').addEventListener('click', function () {
  const hiddenProjects = document.querySelectorAll('.hidden-project');
  const isExpanded = this.classList.contains('expanded');

  hiddenProjects.forEach((project, index) => {
    if (isExpanded) {
      project.style.display = 'none';
    } else {
      project.style.display = 'block';
      project.style.animation = `fadeInUp 0.5s ease-out ${index * 0.1}s forwards`;
    }
  });

  this.classList.toggle('expanded');
  this.innerHTML = isExpanded 
    ? '<i class="fas fa-plus"></i> View More' 
    : '<i class="fas fa-minus"></i> View Less';

  globalThis.trackEvent('view_more_projects', {
    action: isExpanded ? 'collapse' : 'expand'
  });
});

// ========================================
// CONTACT FORM SUBMISSION
// ========================================
document.getElementById('contactForm').addEventListener('submit', function (e) {
  e.preventDefault();

  const submitBtn = this.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;

  const data = {
    name: document.getElementById('name').value.trim(),
    email: document.getElementById('email').value.trim(),
    subject: document.getElementById('subject').value.trim(),
    message: document.getElementById('message').value.trim()
  };

  if (!data.name || !data.email || !data.subject || !data.message) return;

  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
  submitBtn.disabled = true;

  globalThis.trackEvent('generate_lead', {
    form_id: 'contactForm',
    lead_subject: data.subject
  });

  setTimeout(() => {
    document.getElementById('contactForm').reset();
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
    showCongrats(data.name);
  }, 1500);

  console.log('Form submitted:', data);
});

function showCongrats(name) {
  const overlay = document.getElementById('congratsOverlay');
  document.getElementById('senderName').textContent = name;
  spawnConfetti();
  overlay.classList.add('show');

  document.getElementById('congratsClose').onclick = () => {
    overlay.classList.remove('show');
  };

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.classList.remove('show');
  }, { once: true });
}

function spawnConfetti() {
  const container = document.getElementById('confettiContainer');
  container.innerHTML = '';
  const colors = ['#1164d9', '#7c3aed', '#f59e0b', '#ef4444', '#10b981', '#ec4899', '#06b6d4'];
  for (let i = 0; i < 60; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = Math.random() * 100 + '%';
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.width = (Math.random() * 8 + 6) + 'px';
    piece.style.height = (Math.random() * 8 + 6) + 'px';
    piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    piece.style.animationDuration = (Math.random() * 1.5 + 1) + 's';
    piece.style.animationDelay = (Math.random() * 0.8) + 's';
    container.appendChild(piece);
  }
}
