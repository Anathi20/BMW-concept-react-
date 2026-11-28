const mast = document.querySelector('.mast');
const navigation = mast.querySelector('.primary-nav');
const toggle = mast.querySelector('.nav-toggle');
const categories = navigation.querySelectorAll('details');
const narrow = matchMedia('(max-width: 840px)');

function closeMenu() {
  categories.forEach(category => { category.open = false; });
  navigation.classList.remove('mobile-open');
  toggle.setAttribute('aria-expanded', 'false');
}

toggle.addEventListener('click', () => {
  if (navigation.classList.contains('mobile-open')) {
    closeMenu();
  } else {
    navigation.classList.add('mobile-open');
    toggle.setAttribute('aria-expanded', 'true');
  }
});
categories.forEach(category => {
  category.addEventListener('toggle', () => {
    if (category.open) categories.forEach(other => {
      if (other !== category) other.open = false;
    });
  });
});
document.addEventListener('click', event => {
  if (!mast.contains(event.target) || event.target.closest('.nav-sheet a')) closeMenu();
});
mast.addEventListener('focusout', event => {
  if (event.relatedTarget && !mast.contains(event.relatedTarget)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const current = navigation.querySelector('details[open]');
  if (current) {
    current.open = false;
    current.querySelector('summary').focus();
  } else if (navigation.classList.contains('mobile-open')) {
    closeMenu();
    toggle.focus();
  }
});
narrow.addEventListener('change', closeMenu);
window.addEventListener('pageshow', closeMenu);

const footerGroups = document.querySelectorAll('.foot-directory details');
const footerMobile = matchMedia('(max-width: 760px)');
function setFooterLayout() {
  footerGroups.forEach(group => { group.open = !footerMobile.matches; });
}
footerGroups.forEach(group => {
  group.querySelector('summary').addEventListener('click', event => {
    if (!footerMobile.matches) event.preventDefault();
  });
});
setFooterLayout();
footerMobile.addEventListener('change', setFooterLayout);
