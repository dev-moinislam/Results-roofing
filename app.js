/* ==========================================================================
   RESULTS ROOFING - Premium JavaScript Application
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize all modular elements
  initStickyHeader();
  initMobileMenu();
  initStatsCounters();
  initBeforeAfterSliders();
  initFAQAccordion();
  initFormValidation();
  initSwiperReviews();
  initGSAPAnimations();
});

/* ==========================================================================
   1. Sticky Header & Scroll Progress
   ========================================================================== */
function initStickyHeader() {
  const header = document.getElementById('main-header');
  const scrollProgress = document.getElementById('scroll-progress');

  if (!header) return;

  const handleScroll = () => {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    
    // Update scroll progress bar
    if (scrollProgress && docHeight > 0) {
      const progress = (scrollY / docHeight) * 100;
      scrollProgress.style.width = `${progress}%`;
    }

    // Sticky header appearance
    if (scrollY > 50) {
      header.classList.remove('bg-transparent', 'py-5');
      header.classList.add('bg-white/95', 'py-3', 'shadow-md', 'border-b', 'border-slate-100', 'backdrop-blur-md');
    } else {
      header.classList.remove('bg-white/95', 'py-3', 'shadow-md', 'border-b', 'border-slate-100', 'backdrop-blur-md');
      header.classList.add('bg-transparent', 'py-5');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // Run once in case page loads scrolled down
}

/* ==========================================================================
   2. Mobile Hamburger Menu with Focus Trap
   ========================================================================== */
function initMobileMenu() {
  const menuBtn = document.getElementById('menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const closeBtn = document.getElementById('close-menu-btn');
  const menuLinks = mobileMenu ? mobileMenu.querySelectorAll('a') : [];

  if (!menuBtn || !mobileMenu) return;

  const openMenu = () => {
    mobileMenu.classList.remove('translate-x-full');
    document.body.style.overflow = 'hidden'; // Prevent background scroll
    menuBtn.setAttribute('aria-expanded', 'true');
    
    // Focus close button for accessibility
    setTimeout(() => {
      if (closeBtn) closeBtn.focus();
    }, 100);
  };

  const closeMenu = () => {
    mobileMenu.classList.add('translate-x-full');
    document.body.style.overflow = '';
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.focus();
  };

  menuBtn.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);

  // Close menu when clicking a section link
  menuLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close menu when pressing ESC key
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !mobileMenu.classList.contains('translate-x-full')) {
      closeMenu();
    }
  });

  // Focus trap inside mobile menu drawer for accessibility
  mobileMenu.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    
    const focusable = mobileMenu.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey) { // Shift + Tab
      if (document.activeElement === first) {
        last.focus();
        e.preventDefault();
      }
    } else { // Tab
      if (document.activeElement === last) {
        first.focus();
        e.preventDefault();
      }
    }
  });
}

/* ==========================================================================
   3. Animated Stats Counters
   ========================================================================== */
function initStatsCounters() {
  const counterSections = document.querySelectorAll('.stat-counter');
  
  if (counterSections.length === 0) return;

  const animateCount = (el) => {
    const target = parseFloat(el.getAttribute('data-target'));
    const isPercentage = el.getAttribute('data-type') === 'percent';
    const isPlus = el.getAttribute('data-type') === 'plus';
    const duration = 2000; // 2 seconds
    const startTime = performance.now();

    const update = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function (cubic ease-out)
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(ease * target);
      
      if (isPercentage) {
        el.textContent = `${current}%`;
      } else if (isPlus) {
        el.textContent = `${current}+`;
      } else {
        el.textContent = current;
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        // Guarantee final value is exact
        if (isPercentage) {
          el.textContent = `${target}%`;
        } else if (isPlus) {
          el.textContent = `${target}+`;
        } else {
          el.textContent = target;
        }
      }
    };

    requestAnimationFrame(update);
  };

  const observerOptions = {
    root: null,
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        obs.unobserve(entry.target); // Animate once
      }
    });
  }, observerOptions);

  counterSections.forEach(counter => observer.observe(counter));
}

/* ==========================================================================
   4. Premium Before & After Comparison Sliders (Headlight Restoration)
   ========================================================================== */
function initBeforeAfterSliders() {
  const sliders = document.querySelectorAll('.slider-container');

  sliders.forEach(slider => {
    const afterImgContainer = slider.querySelector('.slider-after');
    const handle = slider.querySelector('.slider-handle');
    let isDragging = false;

    if (!afterImgContainer || !handle) return;

    // Position slider split point at percentage
    const moveSlider = (clientX) => {
      const rect = slider.getBoundingClientRect();
      const x = clientX - rect.left;
      
      // Boundaries check
      let percentage = (x / rect.width) * 100;
      if (percentage < 3) percentage = 3;
      if (percentage > 97) percentage = 97;

      // Apply styles
      afterImgContainer.style.width = `${percentage}%`;
      handle.style.left = `${percentage}%`;

      // Prevent image distortion by keeping its width matching the container
      const img = afterImgContainer.querySelector('img');
      if (img) {
        img.style.width = `${rect.width}px`;
      }
    };

    // Initialize image width
    const initImgWidth = () => {
      const rect = slider.getBoundingClientRect();
      const img = afterImgContainer.querySelector('img');
      if (img) {
        img.style.width = `${rect.width}px`;
      }
    };
    
    initImgWidth();
    window.addEventListener('resize', initImgWidth);

    // Desktop Mouse Events
    handle.addEventListener('mousedown', (e) => {
      isDragging = true;
      slider.classList.add('active');
      e.preventDefault();
    });

    window.addEventListener('mouseup', () => {
      if (isDragging) {
        isDragging = false;
        slider.classList.remove('active');
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      moveSlider(e.clientX);
    });

    // Touch Support for Mobile
    handle.addEventListener('touchstart', (e) => {
      isDragging = true;
      slider.classList.add('active');
    }, { passive: true });

    window.addEventListener('touchend', () => {
      if (isDragging) {
        isDragging = false;
        slider.classList.remove('active');
      }
    });

    window.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      if (e.touches.length > 0) {
        moveSlider(e.touches[0].clientX);
      }
    }, { passive: true });

    // Slider click repositioning
    slider.addEventListener('click', (e) => {
      if (e.target === handle || handle.contains(e.target)) return;
      moveSlider(e.clientX);
    });
  });
}

/* ==========================================================================
   5. Dynamic FAQ Accordions
   ========================================================================== */
function initFAQAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const button = item.querySelector('.faq-trigger');
    const content = item.querySelector('.faq-content');

    if (!button || !content) return;

    button.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      // Close all other FAQ items for a clean single-open accordion feel
      faqItems.forEach(otherItem => {
        if (otherItem !== item && otherItem.classList.contains('active')) {
          otherItem.classList.remove('active');
          const otherContent = otherItem.querySelector('.faq-content');
          const otherBtn = otherItem.querySelector('.faq-trigger');
          if (otherContent) otherContent.style.maxHeight = '0px';
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        }
      });

      // Toggle current item
      if (isActive) {
        item.classList.remove('active');
        content.style.maxHeight = '0px';
        button.setAttribute('aria-expanded', 'false');
      } else {
        item.classList.add('active');
        content.style.maxHeight = `${content.scrollHeight}px`;
        button.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/* ==========================================================================
   6. Service Select Helper Function (Auto-populate dropdown + Scroll)
   ========================================================================== */
window.selectService = function(serviceVal) {
  const dropdown = document.getElementById('hero-service');
  if (dropdown) {
    // Look for matching option value
    for (let i = 0; i < dropdown.options.length; i++) {
      if (dropdown.options[i].value === serviceVal || dropdown.options[i].textContent.includes(serviceVal)) {
        dropdown.selectedIndex = i;
        // Trigger style change/validation check if needed
        break;
      }
    }
  }
};

/* ==========================================================================
   7. Form Validation & Local Storage Capture
   ========================================================================== */
function initFormValidation() {
  const forms = [
    { id: 'hero-quote-form', name: 'Hero Quote Booking Request' },
    { id: 'contact-page-form', name: 'Contact Page Inquiry' }
  ];

  forms.forEach(formConfig => {
    const form = document.getElementById(formConfig.id);
    if (!form) return;

    // Real-time error removal on input
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
      input.addEventListener('input', () => {
        removeFieldError(input);
      });
      input.addEventListener('change', () => {
        removeFieldError(input);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      let isValid = true;

      // Validation Checks
      inputs.forEach(input => {
        if (input.hasAttribute('required') && !input.value.trim()) {
          showFieldError(input, 'This field is required.');
          isValid = false;
        } else if (input.type === 'email' && input.value.trim()) {
          const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
          if (!emailPattern.test(input.value.trim())) {
            showFieldError(input, 'Please enter a valid email address.');
            isValid = false;
          }
        } else if (input.type === 'tel' && input.value.trim()) {
          // Standard North American 10 digit or international phone validation
          const cleanPhone = input.value.trim().replace(/\D/g, '');
          if (cleanPhone.length < 10) {
            showFieldError(input, 'Please enter a valid 10-digit phone number.');
            isValid = false;
          }
        }
      });

      if (isValid) {
        // Collect lead data
        const formData = new FormData(form);
        const lead = {};
        formData.forEach((value, key) => {
          lead[key] = value;
        });
        lead.formName = formConfig.name;
        lead.timestamp = new Date().toISOString();

        // Save to LocalStorage to simulate database backend integration
        const existingLeads = JSON.parse(localStorage.getItem('results_roofing_leads') || '[]');
        existingLeads.push(lead);
        localStorage.setItem('results_roofing_leads', JSON.stringify(existingLeads));

        // Display Success Modal
        showSuccessModal(lead.fullName || lead.name || 'Valued Client');
        form.reset();
      }
    });
  });
}

function showFieldError(input, message) {
  // Remove existing errors to prevent duplicates
  removeFieldError(input);

  input.classList.add('form-input-error');
  
  const errorMsg = document.createElement('span');
  errorMsg.className = 'form-error-msg';
  errorMsg.textContent = message;
  
  // Append after element
  input.parentNode.appendChild(errorMsg);
}

function removeFieldError(input) {
  input.classList.remove('form-input-error');
  const container = input.parentNode;
  const error = container.querySelector('.form-error-msg');
  if (error) {
    container.removeChild(error);
  }
}

function showSuccessModal(clientName) {
  // Create modal container
  const modal = document.createElement('div');
  modal.className = 'fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 transition-opacity duration-300';
  modal.id = 'success-modal';
  
  // HTML layout matching modern brand aesthetics (Light Theme + Clean Blue Accent)
  modal.innerHTML = `
    <div class="glass-panel text-center max-w-md w-full p-8 rounded-2xl border border-slate-200 bg-white shadow-2xl transform scale-95 opacity-0 transition-all duration-300 relative overflow-hidden">
      <!-- Top Accent Line -->
      <div class="absolute top-0 left-0 right-0 h-1.5 bg-primary"></div>
      
      <!-- Icon Wrapper -->
      <div class="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-primary border border-primary/20">
        <i class="fa-solid fa-circle-check text-4xl"></i>
      </div>
      
      <!-- Headline & Text -->
      <h3 class="text-2xl font-bold text-slate-800 mb-3">Inspection Request Received!</h3>
      <p class="text-slate-600 text-sm leading-relaxed mb-6">
        Thank you, <strong class="text-primary">${clientName}</strong>. Results Roofing has received your project details and location in New York. Our team will review our schedule and contact you within 1-2 hours to confirm your roof inspection.
      </p>
      
      <!-- Call out CTA inside Modal -->
      <div class="bg-slate-50 p-4 rounded-xl border border-slate-200/60 mb-6">
        <p class="text-[10px] text-slate-400 uppercase tracking-wider mb-1 font-bold">Need Immediate Emergency Repair?</p>
        <a href="tel:2125550199" class="text-lg font-bold text-slate-800 hover:text-primary transition-colors flex items-center justify-center gap-2">
          <i class="fa-solid fa-phone text-primary"></i>
          (212) 555-0199
        </a>
      </div>

      <!-- Action Button -->
      <button id="close-modal-btn" class="w-full bg-primary hover:bg-primary-hover text-white font-bold py-3 rounded-lg transition-colors shadow-md uppercase tracking-wider text-xs">
        Close Window
      </button>
    </div>
  `;

  document.body.appendChild(modal);
  document.body.style.overflow = 'hidden';

  // Animate Entry
  setTimeout(() => {
    modal.querySelector('.glass-panel').classList.remove('scale-95', 'opacity-0');
    modal.querySelector('.glass-panel').classList.add('scale-100', 'opacity-100');
  }, 50);

  // Close Actions
  const closeModal = () => {
    modal.querySelector('.glass-panel').classList.remove('scale-100', 'opacity-100');
    modal.querySelector('.glass-panel').classList.add('scale-95', 'opacity-0');
    setTimeout(() => {
      document.body.removeChild(modal);
      document.body.style.overflow = '';
    }, 300);
  };

  modal.querySelector('#close-modal-btn').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
}

/* ==========================================================================
   8. Swiper Reviews Carousel Initialization
   ========================================================================== */
function initSwiperReviews() {
  if (typeof Swiper === 'undefined') return;

  new Swiper('.reviews-slider', {
    slidesPerView: 1,
    spaceBetween: 30,
    loop: true,
    autoplay: {
      delay: 5000,
      disableOnInteraction: false,
    },
    pagination: {
      el: '.swiper-pagination',
      clickable: true,
      dynamicBullets: true,
    },
    breakpoints: {
      768: {
        slidesPerView: 2,
        spaceBetween: 30,
      }
    }
  });
}

/* ==========================================================================
   9. GSAP Scroll Animations
   ========================================================================== */
function initGSAPAnimations() {
  // Check if GSAP is available
  if (typeof gsap === 'undefined') return;

  // Register ScrollTrigger plugin
  gsap.registerPlugin(ScrollTrigger);

  // Standard Scroll Reveal Effects for Sections
  const reveals = document.querySelectorAll('.gsap-reveal');
  reveals.forEach((el) => {
    gsap.fromTo(el, 
      { opacity: 0, y: 35 }, 
      { 
        opacity: 1, 
        y: 0, 
        duration: 0.8, 
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none'
        }
      }
    );
  });

  // Staggered Entry for Cards (Services, Stats, Served Areas)
  const staggerContainers = document.querySelectorAll('.gsap-stagger-container');
  staggerContainers.forEach(container => {
    const cards = container.querySelectorAll('.gsap-stagger-card');
    if (cards.length === 0) return;

    gsap.fromTo(cards,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: container,
          start: 'top 80%',
          toggleActions: 'play none none none'
        }
      }
    );
  });

  // Unique Hero Element Animation on Entrance
  gsap.fromTo('#hero-content', 
    { opacity: 0, x: -60 },
    { opacity: 1, x: 0, duration: 1.2, ease: 'power4.out', delay: 0.2 }
  );

  gsap.fromTo('#hero-form-panel', 
    { opacity: 0, y: 80, scale: 0.95 },
    { opacity: 1, y: 0, scale: 1, duration: 1.2, ease: 'power4.out', delay: 0.4 }
  );
}
