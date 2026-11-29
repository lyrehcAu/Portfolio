document.addEventListener('DOMContentLoaded', function() {
  const header = document.querySelector('header');
  window.addEventListener('scroll', function() {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // FALLING LEAF
  const homesection = document.querySelector('#home');
  function createLeaf() {
    const rect = homesection.getBoundingClientRect();

    if(rect.top < window.innerHeight && rect.bottom > 0) {
      const leaf = document.createElement('div');
      leaf.classList.add('leaf');

      // RANDOMIZE EMOJI
      const leafTypes =['🍁', '🌸'];
      leaf.innerHTML = leafTypes[Math.floor(Math.random() * leafTypes.length)];

      // RANDOMIZE HORIZ POSITION
      leaf.style.left = Math.random() * homesection.offsetWidth + 'px';
      // RANDOMIZE ANIMATION DURATION (3-8 SEC)
      leaf.style.animationDuration = 3 + Math.random() * 5 + 's';
      // RANDOMIZE SIZE (20-50PX)
      leaf.style.fontSize = 20 + Math.random() * 30 + 'px';

      // APPEND ONLY INSIDE HOME SECTION
      homesection.appendChild(leaf);
      
      // REMOVE LEAF AFTER 10 SECONDS
      setTimeout(() => {
        leaf.remove()
      }, 10000);
    }
  }
  
  function isHomeVisible() {
    const rect = homesection.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0
  }

  // CREATE NEW LEAF EVERY 2000MS
  const leafInterval = setInterval(() => {
    if(isHomeVisible()) {
      createLeaf();
    }
  }, 2000);

  window.addEventListener('scroll', () => {
    if(!isHomeVisible()) {
      document.querySelectorAll('.leaf').forEach(leaf => leaf.remove());
    }
  })

  // SKILLS
  const skillsSection = document.querySelector("#skills");
  const skillBars = document.querySelectorAll(".skill-bar-fill");
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        skillBars.forEach(bar => {
          const level = bar.getAttribute("data-level");
          bar.style.width = level;
        });
        observer.unobserve(skillsSection);
      }
    });
  }, {
    threshold: 0.3
  });
  
  observer.observe(skillsSection);

  // 3D COVERFLOW CAROUSEL
  document.querySelectorAll('[data-coverflow]').forEach(carousel => {
    const track = carousel.querySelector('.coverflow-track');
    const slides = Array.from(track.children);
    const prevBtn = carousel.querySelector('.prev');
    const nextBtn = carousel.querySelector('.next');
    let currentIndex = 0;
    let autoplayInterval;
    let wheelLocked = false;

    function updateCarousel() {
      const activeSlide = slides[currentIndex];

      slides.forEach((slide, index) => {
        let position = index - currentIndex;

        if (position > slides.length / 2) position -= slides.length;
        else if (position < -slides.length / 2) position += slides.length;

        const distance = Math.abs(position);
        slide.classList.toggle('active', position === 0);

        if (distance > 1) {
          slide.style.setProperty('--slide-x', `${position * 62}%`);
          slide.style.setProperty('--slide-scale', '0.65');
          slide.style.setProperty('--slide-opacity', '0');
          slide.style.setProperty('--slide-gray', '1');
          slide.style.setProperty('--slide-z', '0');
          slide.style.visibility = 'hidden';
        } else {
          slide.style.visibility = 'visible';
          slide.style.setProperty('--slide-x', `${position * 62}%`);
          slide.style.setProperty('--slide-scale', position === 0 ? '1' : '0.78');
          slide.style.setProperty('--slide-opacity', position === 0 ? '1' : '0.55');
          slide.style.setProperty('--slide-gray', position === 0 ? '0' : '1');
          slide.style.setProperty('--slide-z', position === 0 ? '3' : '2');
        }
      });

      track.style.height = `${activeSlide.offsetHeight}px`;
      carousel.querySelector('.coverflow-controls').style.display = slides.length > 1 ? 'flex' : 'none';
    }

    function nextSlide() {
      currentIndex = (currentIndex + 1) % slides.length;
      updateCarousel();
    }

    function prevSlide() {
      currentIndex = (currentIndex - 1 + slides.length) % slides.length;
      updateCarousel();
    }

    // AUTOPLAY
    function startAutoplay() {
      clearInterval(autoplayInterval);

      if (slides.length > 1) {
        autoplayInterval = setInterval(nextSlide, 5000);
      }
    }

    function stopAutoplay() {
      clearInterval(autoplayInterval);
    }

    // BUTTON CONTROLS
    nextBtn.addEventListener('click', () => {
      nextSlide();
      startAutoplay();
    });

    prevBtn.addEventListener('click', () => {
      prevSlide();
      startAutoplay();
    });

    // SHIFT + MOUSE SCROLL
    carousel.addEventListener('wheel', event => {
      if (!event.shiftKey || slides.length <= 1) return;

      event.preventDefault();

      if (wheelLocked) return;

      const direction = Math.abs(event.deltaX) > Math.abs(event.deltaY)
        ? event.deltaX
        : event.deltaY;

      if (direction === 0) return;

      wheelLocked = true;

      if (direction > 0) nextSlide();
      else prevSlide();

      startAutoplay();

      setTimeout(() => {
        wheelLocked = false;
      }, 650);
    }, { passive: false });

    // PAUSE AUTOPLAY WHEN HOVERING
    carousel.addEventListener('mouseenter', stopAutoplay);
    carousel.addEventListener('mouseleave', startAutoplay);

    // INITIALIZE
    window.addEventListener('resize', updateCarousel);
    slides.forEach(slide => {
      slide.querySelectorAll('img').forEach(img => {
        img.addEventListener('load', updateCarousel);
      });
    });

    updateCarousel();
    startAutoplay();
  });
});
