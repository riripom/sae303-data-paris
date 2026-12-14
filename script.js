// Menu "Graphiques"
const menu = document.querySelector('.menu');
const boutonMenu = document.querySelector('.bouton-menu');

boutonMenu.addEventListener('click', () => {
  const ouvert = menu.classList.toggle('ouvert');
  boutonMenu.setAttribute('aria-expanded', ouvert);
});

// On ferme le menu quand on clique ailleurs ou sur un lien
document.addEventListener('click', (e) => {
  if (e.target !== boutonMenu) {
    menu.classList.remove('ouvert');
    boutonMenu.setAttribute('aria-expanded', false);
    if (e.target.closest('.sous-menu')) document.activeElement.blur();
  }
});

// Élément actif dans la barre de navigation
const liensGraphiques = document.querySelectorAll('.sous-menu a');
const lienAccueil = document.querySelector('a.lien-nav');

function majNavigation() {
  let actif = null;
  // La section active est la dernière dont le haut a passé le milieu de l'écran
  liensGraphiques.forEach((lien) => {
    const section = document.querySelector(lien.getAttribute('href'));
    if (section.getBoundingClientRect().top < window.innerHeight / 2) actif = lien;
  });
  liensGraphiques.forEach((lien) => lien.classList.toggle('actif', lien === actif));
  boutonMenu.classList.toggle('actif', actif !== null);
  lienAccueil.classList.toggle('actif', actif === null);
}
window.addEventListener('scroll', majNavigation);
majNavigation();

// Animations quand une partie arrive à l'écran : fait compter un chiffre de 0 jusqu'à sa valeur
function compter(element) {
  const fin = Number(element.textContent);
  let valeur = 0;
  element.textContent = 0;
  const minuteur = setInterval(() => {
    valeur++;
    element.textContent = valeur;
    if (valeur >= fin) clearInterval(minuteur);
  }, 1200 / fin);
}

const observateur = new IntersectionObserver((elements) => {
  elements.forEach((element) => {
    if (element.isIntersecting) {
      element.target.classList.add('visible');
      element.target.querySelectorAll('.compteur').forEach(compter);
      if (element.target.classList.contains('carte-immeuble')) afficherAnnee();
      observateur.unobserve(element.target); // l'animation ne se joue qu'une fois
    }
  });
}, { threshold: 0.4 });

// Graphique de l'immeuble : millions = touristes avec nuitée, etages = hauteur de l'immeuble
const annees = [
  { annee: 2016, millions: 83, etages: 6 },
  { annee: 2017, millions: 87, etages: 6 },
  { annee: 2018, millions: 89, etages: 7 },
  { annee: 2019, millions: 91, etages: 7 },
  { annee: 2020, millions: 42, etages: 2 },
  { annee: 2021, millions: 48, etages: 3 },
  { annee: 2022, millions: 93, etages: 7 },
  { annee: 2023, millions: 100, etages: 8 },
  { annee: 2024, millions: 102, etages: 8 }
];
let indexAnnee = 4; // on commence en 2020

function afficherAnnee() {
  const donnee = annees[indexAnnee];
  document.querySelector('#annee').textContent = donnee.annee;
  document.querySelector('.etiquette text').textContent = donnee.millions + 'M';

  // On cache les étages en trop
  document.querySelectorAll('.immeuble .etage').forEach((etage, i) => {
    etage.classList.toggle('cache', i >= donnee.etages);
  });

  // Le toit et le chiffre montent ou descendent (un étage = 72 de haut)
  const hauteur = (donnee.etages - 2) * -72;
  document.querySelector('.immeuble .toit').style.transform = `translateY(${hauteur}px)`;
  document.querySelector('.etiquette').style.transform = `translateY(${hauteur}px)`;
}

function changerAnnee(pas) {
  // Le % permet de revenir au début après la dernière année
  indexAnnee = (indexAnnee + pas + annees.length) % annees.length;
  afficherAnnee();
}
document.querySelector('#annee-avant').addEventListener('click', () => changerAnnee(-1));
document.querySelector('#annee-apres').addEventListener('click', () => changerAnnee(1));

// Au chargement, l'immeuble est au rez-de-chaussée : il se construit quand on arrive dessus
document.querySelectorAll('.immeuble .etage').forEach((etage) => etage.classList.add('cache'));
document.querySelector('.immeuble .toit').style.transform = 'translateY(144px)';
document.querySelector('.etiquette').style.transform = 'translateY(144px)';

document.querySelectorAll('.banniere, .carte-immeuble, .carte-sites').forEach((el) => observateur.observe(el));

// Carte de la France
const regions = document.querySelectorAll('.region');
const infoRegion = document.querySelector('#info-region');

function choisirRegion(region) {
  regions.forEach((r) => r.classList.remove('choisi'));
  region.classList.add('choisi');
  infoRegion.classList.add('remplie');
  infoRegion.innerHTML = `
    <p><b>Rang</b> : ${region.dataset.rang} sur 13<br>
    <b>${region.dataset.nom}</b><br>
    <b>Arrivées de non-résidents</b> : ${region.dataset.arrivees}</p>`;
}

regions.forEach((region) => {
  region.addEventListener('click', () => choisirRegion(region));
  // nav clavier
  region.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choisirRegion(region);
    }
  });
});

// Endroits les plus visités
const sites = document.querySelectorAll('.colonne');
let indexSite = 0;

function afficherSite(index) {
  indexSite = (index + sites.length) % sites.length;
  const site = sites[indexSite];
  sites.forEach((s) => s.classList.toggle('choisi', s === site));
  document.querySelector('#nom-site').textContent = site.dataset.nom;
  document.querySelector('#lieu').textContent = site.dataset.lieu;
  document.querySelector('#visiteurs').textContent = site.dataset.visiteurs;
}
sites.forEach((site, i) => site.addEventListener('click', () => afficherSite(i)));
document.querySelector('#site-avant').addEventListener('click', () => afficherSite(indexSite - 1));
document.querySelector('#site-apres').addEventListener('click', () => afficherSite(indexSite + 1));
