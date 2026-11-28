const studio = document.querySelector('.paint-studio');
const figure = studio.querySelector('figure');
const picker = studio.querySelector('#paint-model');
const finishes = studio.querySelector('.paint-controls fieldset');
const explore = studio.querySelector('.story-link');
const models = {
  m350: {
    name: 'M350', description: 'BMW M350 xDrive Sedan', linkName: 'M350 xDrive',
    page: explore.href, prefix: 'm350',
    paints: [['red', 'Fire Red metallic', '#a52232'], ['silver', 'Space Silver metallic', '#b2b0a8'], ['blue', 'M Le Castellet Blue metallic', '#396e91']]
  },
  one: {
    name: '1 Series', description: 'BMW 1 Series', page: 'https://www.bmw.co.za/en/all-models/1-series/bmw-1-series/bmw-1-series.html', prefix: 'paint-120',
    paints: [['grey', 'Skyscraper Grey metallic', '#757875'], ['green', 'Cape York Green metallic', '#758d8a'], ['blue', 'Portimao Blue metallic', '#28569a']]
  },
  x3: {
    name: 'X3', description: 'BMW X3 20d xDrive', page: 'https://www.bmw.co.za/en/all-models/x-series/x3/bmw-x3.html', prefix: 'paint-x3',
    paints: [['blue', 'Arctic Race Blue metallic', '#617a88'], ['black', 'Black Sapphire metallic', '#252629'], ['red', 'Fire Red metallic', '#a52232']]
  },
  seven: {
    name: '7 Series', description: 'BMW 740 Sedan', page: 'https://www.bmw.co.za/en/all-models/7-series/sedan/bmw-7-series-sedan.html', prefix: 'paint-7',
    paints: [['grey', 'Oxide Grey II / Sapphire Black', '#686862'], ['silver', 'Frozen Space Silver metallic', '#aeaeaa'], ['green', 'Vancouver Green metallic', '#38534a']]
  }
};

let revision = 0;
let visible = { model: 'm350', finish: 'red' };
let fade;

function showControls(modelKey, finishKey) {
  const model = models[modelKey];
  picker.value = modelKey;
  studio.querySelector('h2').textContent = 'The ' + model.name + ' in colour.';
  explore.textContent = 'Explore the ' + (model.linkName || model.name);
  explore.href = model.page;
  finishes.querySelectorAll('label').forEach(label => label.remove());
  for (const [value, name, colour] of model.paints) {
    const label = document.createElement('label');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'finish';
    radio.value = value;
    radio.checked = value === finishKey;
    const swatch = document.createElement('span');
    swatch.style.setProperty('--paint', colour);
    label.append(radio, swatch, name);
    finishes.append(label);
  }
}

async function showPaint() {
  const request = ++revision;
  const modelKey = picker.value;
  const model = models[modelKey];
  const [key, name] = model.paints.find(paint => paint[0] === finishes.querySelector(':checked').value);
  const next = new Image();
  next.src = model.prefix + '-' + key + '.webp';
  next.alt = model.description + ' in ' + name + ', side profile';
  try {
    await next.decode();
  } catch {
    if (request === revision) showControls(visible.model, visible.finish);
    return;
  }
  if (request !== revision) return;
  fade?.finish();
  const previous = figure.lastElementChild;
  previous.alt = '';
  next.className = 'paint-overlay';
  figure.append(next);
  visible = { model: modelKey, finish: key };
  const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 420;
  const transition = next.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing: 'ease-in-out' });
  fade = transition;
  await transition.finished;
  previous.remove();
  next.classList.remove('paint-overlay');
  if (fade === transition) fade = undefined;
}

picker.addEventListener('change', () => {
  showControls(picker.value, models[picker.value].paints[0][0]);
  showPaint();
});
finishes.addEventListener('change', showPaint);
picker.closest('label').hidden = false;
window.addEventListener('pageshow', () => {
  showControls(visible.model, visible.finish);
});
