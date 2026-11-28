(() => {
  const models = {
    ix3: null, // The accessible HTML default already contains the complete iX3 hero.
    i3: {
      name: 'i3', label: 'BMW i3 Sedan', text: 'The fully electric sedan.',
      image: 'hero-i3.webp', mobile: 'hero-i3-mobile.webp',
      alt: 'Blue BMW i3 Sedan rounding a bend in the sunlight',
      url: 'https://www.bmw.co.za/en/all-models/3-series/sedan/bmw-i3-sedan.html',
      film: 'hero-i3-film.mp4'
    },
    x5: {
      name: 'X5', label: 'BMW X5', text: 'Double X lights. An unmistakable silhouette.',
      image: 'x5-wide.webp', mobile: 'x5-mobile.webp',
      alt: 'BMW X5 against a mist-covered mountain landscape', url: '#new-x5'
    },
    seven: {
      name: '7', label: 'BMW 7 Series', text: 'Discover the rear-seat cinema.',
      image: 'hero-7.webp', mobile: 'hero-7-mobile.webp',
      alt: 'Silver BMW 7 Series in a light-filled architectural setting', url: '#cinema'
    }
  };
  const ids = Object.keys(models);
  const storageKey = 'first-light-hero-cycle';
  let history = [];
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey));
    if (Array.isArray(saved)) history = saved.filter(id => ids.includes(id));
  } catch {}
  const last = history[history.length - 1];
  let choices = ids.filter(id => !history.includes(id));
  if (!choices.length) {
    history = [];
    choices = ids.filter(id => id !== last);
  }
  const id = choices[Math.floor(Math.random() * choices.length)];
  try { sessionStorage.setItem(storageKey, JSON.stringify([...history, id])); } catch {}

  const model = models[id];
  if (!model) return;
  const hero = document.querySelector('.hero');
  const image = hero.querySelector('.hero-still');
  const link = hero.querySelector('.primary');
  hero.setAttribute('aria-label', model.label);
  hero.querySelector('source').srcset = model.mobile;
  image.src = model.image;
  image.alt = model.alt;
  hero.querySelector('h1').textContent = 'THE ' + model.name;
  hero.querySelector('p').textContent = model.text;
  link.href = model.url;
  link.firstChild.nodeValue = 'Explore the ' + (id === 'seven' ? '7 Series' : model.name) + ' ';

  if (!model.film) return;
  const video = document.createElement('video');
  video.className = 'hero-film hero-still';
  video.playsInline = true;
  video.muted = true;
  video.preload = 'none';
  video.hidden = true;
  hero.querySelector('.shade').before(video);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'hero-film-control';
  button.textContent = 'Play film';
  link.after(button);
  function resetFilm() {
    video.hidden = true;
    button.textContent = 'Play film';
  }
  button.addEventListener('click', async () => {
    if (!video.paused) {
      video.pause();
      button.textContent = 'Resume film';
      return;
    }
    if (!video.src) video.src = model.film;
    try {
      await video.play();
      video.hidden = false;
      button.textContent = 'Pause film';
    } catch { resetFilm(); }
  });
  video.addEventListener('ended', resetFilm);
  video.addEventListener('error', resetFilm);
})();
