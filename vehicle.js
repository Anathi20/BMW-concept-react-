const content = document.querySelector('#vehicle-content');
const statusLine = document.querySelector('#vehicle-status');

function add(parent, tag, text = '', className = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  parent.append(node);
  return node;
}

function link(parent, label, href, className) {
  const node = add(parent, 'a', label, className);
  node.href = href;
  return node;
}

function photo(parent, src, alt, priority = false) {
  const img = add(parent, 'img');
  img.alt = alt;
  if (priority) img.fetchPriority = 'high';
  else img.loading = 'lazy';
  img.src = src;
}

async function data(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(path);
  return response.json();
}

async function showModel() {
  const [cars, stories, chapters] = await Promise.all([
    data('cars.json'), data('vehicle-stories.json'), data('model-chapters.json')
  ]);
  const id = new URLSearchParams(location.search).get('model');
  const car = cars.find(item => item.id === id);
  if (!car) {
    statusLine.textContent = 'Choose a vehicle from the ';
    link(statusLine, 'showroom', 'showroom.html');
    return;
  }
  const story = stories[id];
  const name = 'BMW ' + car.name;
  const electric = car.powertrain === 'Electric';
  const updates = car.updatesUrl || 'https://www.bmw.co.za/faas/form/en-za/bmw/kmi/keep-me-informed.html';
  document.title = name + ' | First Light';
  const hero = add(content, 'section', '', 'model-stage' + (story.hero === car.image ? ' studio' : ''));
  hero.id = 'overview';
  photo(hero, story.hero, name + ' — model range shown', true);
  const intro = add(hero, 'div', '', 'stage-copy');
  link(intro, 'All models', 'showroom.html', 'stage-back');
  const title = add(intro, 'h1');
  add(title, 'small', 'THE');
  add(title, 'span', story.mark);
  add(title, 'strong', name);
  link(intro, 'Build & Price', car.buildUrl, 'model-button');

  const chapter = chapters[id];
  const nav = add(content, 'nav', '', 'model-menu');
  nav.setAttribute('aria-label', 'Explore this BMW');
  const jump = (label, key) => link(nav, label, '#' + key);
  jump('Versions', 'versions');
  jump('Exterior', 'exterior');
  jump('Interior', 'interior');
  jump('Driving dynamics', 'performance');
  if (electric) jump('Range & charging', 'charging');
  jump('Technology', 'digital');
  jump('Driver assistance', 'assistance');
  jump('Technical data', 'technical-data');
  jump('Finance & services', 'services');
  jump('FAQ', 'questions');

  const versions = add(content, 'section', '', 'versions');
  versions.id = 'versions';
  add(versions, 'h2', 'Explore the model range.');
  const choices = add(versions, 'div', '', 'version-choices');
  choices.setAttribute('role', 'group');
  choices.setAttribute('aria-label', 'Choose a version');
  const display = add(versions, 'div', '', 'version-display');
  display.setAttribute('aria-live', 'polite');
  function pickVersion(index) {
    const v = chapter.variants[index];
    display.replaceChildren();
    photo(display, v.image, 'BMW ' + v.name);
    const caption = add(display, 'div');
    add(caption, 'h3', 'BMW ' + v.name);
    add(caption, 'p', v.type);
    if (v.build === car.buildUrl) link(caption, 'View technical data', '#technical-data', 'story-link');
    else link(caption, v.url === v.build ? 'Explore in Build & Price' : 'Vehicle information', v.url, 'story-link');
    Array.from(choices.children).forEach((b,i) => b.setAttribute('aria-pressed', String(i === index)));
  }
  chapter.variants.forEach((v,index) => {
    const b = add(choices, 'button', v.name.replace(/ SAV$/, ''));
    b.type = 'button';
    b.addEventListener('click', () => pickVersion(index));
  });
  pickVersion(0);

  function feature(key, label, heading, description, fallback) {
    const section = add(content, 'section', '', 'vehicle-chapter chapter-' + key);
    section.id = key;
    const image = chapter.media[key] || fallback;
    if (image) photo(section, image, name + ' — ' + label.toLowerCase());
    const copy = add(section, 'div', '', 'chapter-copy');
    add(copy, 'p', label, 'chapter-label');
    add(copy, 'h2', heading);
    add(copy, 'p', description);
    return copy;
  }
  feature('exterior', 'Exterior', story.title, story.description, story.hero);
  feature('interior', 'Interior', ...chapter.interior, story.detail);
  const performance = feature('performance', 'Driving dynamics', car.power || 'On the road.', chapter.driving, story.hero);
  if (car.acceleration) add(performance, 'p', '0–100 km/h in ' + car.acceleration, 'chapter-stat');
  if (electric) {
    const rangeCopy = {
      'ix-xdrive45':'On longer trips, battery preconditioning helps prepare the iX for a rapid DC charge. Navigation can include charging stops in the route.',
      'ix3-50-xdrive':'The iX3 uses an 800-volt electrical architecture for rapid DC charging at compatible stations. At home, AC charging can fit around an overnight stop.',
      'ix1-xdrive30':'Charge the iX1 on AC at home or use a compatible DC rapid charger during a journey. Temperature, speed and heating demand all affect how far a charge takes you.',
      'i4-edrive35-gran-coupe':'A wallbox can charge the i4 while it is parked overnight. For a longer trip, BMW Maps helps locate public charging stops along the route.',
      'i5-edrive40':'The i5 plans charging stops around the journey. At compatible stations, Plug & Charge can handle authentication once the service is set up.'
    };
    const charging = feature('charging', 'Range & charging', 'Charging the ' + story.mark + '.', rangeCopy[id], 'home-charging.webp');
    link(charging, 'Home charging', 'https://www.bmw.co.za/en/electric-cars/home-charging.html', 'story-link');
    link(charging, 'Public charging', 'https://www.bmw.co.za/en/electric-cars/public-charging.html', 'story-link');
  }
  feature('digital', 'Technology', ...chapter.digital, story.detail);
  feature('assistance', 'Driver assistance', chapter.assistTitle, chapter.assistText);
  const technical = add(content, 'section', '', 'model-data');
  technical.id = 'technical-data';
  add(technical, 'h2', 'Technical data.');
  const panel = add(technical, 'div', '', 'data-panel');
  const variant = add(panel, 'div', '', 'data-car');
  photo(variant, car.image, name + ' side profile');
  add(variant, 'h3', name);
  if (car.price) add(variant, 'p', 'From R' + Number(car.price).toLocaleString('en-ZA').replace(/\u00a0/g,' '));
  const table = add(panel, 'dl');
  for (const [key, value] of [['Maximum power', car.power], ['0–100 km/h', car.acceleration], ['Powertrain', car.powertrain], ['Body style', car.body], ['Model family', car.series]]) {
    if (!value) continue;
    const row = add(table, 'div');
    add(row, 'dt', key);
    add(row, 'dd', value);
  }
  const services = add(content, 'section', '', 'model-services');
  services.id = 'services';
  add(services, 'h2', 'Finance & ownership.');
  const resources = add(services, 'div');
  for (const [label, text, url] of [
    ['Leasing & finance', 'Explore instalment options and BMW Select Finance for your next BMW.', 'https://www.bmw.co.za/en/bmw-financial-services.html'],
    ['Advice & services', 'Speak to a BMW retailer about equipment, availability or caring for your vehicle.', 'https://www.bmw.co.za/en/fastlane/bmw-retailer-locator.html']
  ]) {
    const item = add(resources, 'article');
    add(item, 'h3', label);
    add(item, 'p', text);
    link(item, label === 'Advice & services' ? 'Find a retailer' : 'Explore finance options', url, 'story-link');
  }
  const faq = add(content, 'section', '', 'model-faq');
  faq.id = 'questions';
  add(faq, 'h2', 'Frequently asked questions.');
  for (const [question, answer] of [
    ['Which versions can I explore?', chapter.variants.map(v => v.name).join(' · ')],
    ['What powers the ' + car.name + '?', chapter.driving],
    ['How do I check the equipment on my chosen vehicle?', 'Open Build & Price for this model to see the available equipment and packages. The photographs show examples from the model range.']
  ]) {
    const entry = add(faq, 'details');
    add(entry, 'summary', question);
    add(entry, 'p', answer);
  }
  link(services, 'Keep me informed', updates, 'story-link model-updates');
  const end = add(content, 'div', '', 'model-end');
  link(end, 'Back to the showroom', 'showroom.html', 'story-link');
  if (car.url !== car.buildUrl) link(end, 'View model on BMW South Africa', car.url, 'story-link');
  statusLine.hidden = true;
}
showModel().catch(() => {
  statusLine.textContent = 'Vehicle information could not load. ';
  link(statusLine, 'Return to the showroom', 'showroom.html');
});
