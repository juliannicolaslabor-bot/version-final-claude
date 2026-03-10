/**
 * K-MION Location – script.js
 * Sélection véhicule · Calcul prix · WhatsApp
 */

/* ─────────────────────────────────────────────
   DONNÉES VÉHICULES
───────────────────────────────────────────── */
const VEHICLES = {
  '3m3':  { label: 'Camion 3m³',  price: 80,  img: 'assets/truck-3m3.png'   },
  '12m3': { label: 'Camion 12m³', price: 110, img: 'assets/truck-12m3.png'  },
  '20m3': { label: 'Camion 20m³', price: 150, img: 'assets/truck-20m3.png'  },
};

const WHATSAPP_NUMBER = '33662072950';

/* ─────────────────────────────────────────────
   ÉTAT DE L'APP
───────────────────────────────────────────── */
let selectedVehicle = '12m3'; // sélection par défaut

/* ─────────────────────────────────────────────
   RÉFÉRENCES DOM
───────────────────────────────────────────── */
const vehicleCards    = document.querySelectorAll('.vehicle-card');
const inputVehicle    = document.getElementById('input-vehicle');
const selectedName    = document.getElementById('selected-name');
const selectedBadge   = document.getElementById('selected-badge');
const selectedImg     = document.getElementById('selected-img');
const inputDateDepart = document.getElementById('input-date-depart');
const inputHeureDepart= document.getElementById('input-heure-depart');
const inputDateRetour = document.getElementById('input-date-retour');
const inputHeureRetour= document.getElementById('input-heure-retour');
const inputNom        = document.getElementById('input-nom');
const inputTel        = document.getElementById('input-tel');
const inputInfo       = document.getElementById('input-info');
const priceDetail     = document.getElementById('price-detail');
const priceTotal      = document.getElementById('price-total');
const btnWhatsapp     = document.getElementById('btn-whatsapp');

/* ─────────────────────────────────────────────
   SÉLECTION D'UN VÉHICULE
───────────────────────────────────────────── */
function selectVehicle(vehicleKey, shouldScroll = true) {
  if (!VEHICLES[vehicleKey]) return;
  selectedVehicle = vehicleKey;

  const v = VEHICLES[vehicleKey];

  // Mise à jour visuelle des cartes
  vehicleCards.forEach(card => {
    const isActive = card.dataset.vehicle === vehicleKey;
    card.classList.toggle('active', isActive);
    card.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });

  // Mise à jour du bloc réservation
  inputVehicle.value        = v.label;
  selectedName.textContent  = v.label;
  selectedBadge.textContent = vehicleKey;

  // Transition douce de l'image
  selectedImg.style.opacity = '0';
  setTimeout(() => {
    selectedImg.src           = v.img;
    selectedImg.alt           = v.label;
    selectedImg.style.opacity = '1';
  }, 150);

  // Recalcul du prix
  calculatePrice();

  // Scroll vers réservation
  if (shouldScroll) {
    const reservationSection = document.getElementById('reservation');
    if (reservationSection) {
      reservationSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

/* ─────────────────────────────────────────────
   CALCUL DU PRIX
───────────────────────────────────────────── */
function calculatePrice() {
  const v         = VEHICLES[selectedVehicle];
  const dateDepart = inputDateDepart.value;
  const heureDepart= inputHeureDepart.value;
  const dateRetour = inputDateRetour.value;
  const heureRetour= inputHeureRetour.value;

  if (!dateDepart || !dateRetour) {
    priceDetail.textContent = 'Sélectionnez vos dates pour estimer le prix';
    priceTotal.textContent  = '–';
    return;
  }

  // Construction des timestamps complets (avec heure si renseignée)
  const startStr = heureDepart ? `${dateDepart}T${heureDepart}` : `${dateDepart}T00:00`;
  const endStr   = heureRetour ? `${dateRetour}T${heureRetour}` : `${dateRetour}T23:59`;

  const start = new Date(startStr);
  const end   = new Date(endStr);

  if (end <= start) {
    priceDetail.textContent = 'La date de retour doit être après le départ';
    priceTotal.textContent  = '–';
    return;
  }

  // Calcul en jours (minimum 1 jour facturé)
  const diffMs   = end - start;
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  const nbJours  = Math.max(1, Math.ceil(diffDays));

  const total = nbJours * v.price;

  // Affichage du détail
  if (nbJours === 1) {
    priceDetail.textContent = `Base 1 jour · ${v.price}€ / jour`;
  } else {
    priceDetail.textContent = `${nbJours} jours · ${v.price}€ / jour`;
  }

  // Affichage du total
  priceTotal.textContent = `${total}€`;
}

/* ─────────────────────────────────────────────
   FORMATAGE DATE LISIBLE
───────────────────────────────────────────── */
function formatDate(dateStr) {
  if (!dateStr) return '–';
  const d = new Date(dateStr + 'T00:00');
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/* ─────────────────────────────────────────────
   GÉNÉRATION MESSAGE WHATSAPP
───────────────────────────────────────────── */
function buildWhatsappMessage() {
  const v     = VEHICLES[selectedVehicle];
  const nom   = inputNom.value.trim()   || 'Non renseigné';
  const tel   = inputTel.value.trim()   || 'Non renseigné';
  const info  = inputInfo.value.trim()  || 'Aucune';
  const total = priceTotal.textContent;
  const detail= priceDetail.textContent;

  const dateDepart  = formatDate(inputDateDepart.value);
  const heureDepart = inputHeureDepart.value || '–';
  const dateRetour  = formatDate(inputDateRetour.value);
  const heureRetour = inputHeureRetour.value || '–';

  const lines = [
    '🚚 *Demande de réservation K-MION Location*',
    '',
    `📦 *Véhicule :* ${v.label}`,
    `👤 *Nom :* ${nom}`,
    `📞 *Téléphone :* ${tel}`,
    '',
    `📅 *Départ :* ${dateDepart} à ${heureDepart}`,
    `📅 *Retour :* ${dateRetour} à ${heureRetour}`,
    '',
    `💰 *Estimation :* ${total} (${detail})`,
    '',
    `📝 *Informations :* ${info}`,
  ];

  return lines.join('\n');
}

function openWhatsapp() {
  const message = buildWhatsappMessage();
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

/* ─────────────────────────────────────────────
   INITIALISATION CARTE PAR DÉFAUT
───────────────────────────────────────────── */
function init() {
  // Marquer la carte active sans scroll
  vehicleCards.forEach(card => {
    if (card.dataset.vehicle === selectedVehicle) {
      card.classList.add('active');
      card.setAttribute('aria-pressed', 'true');
    } else {
      card.setAttribute('aria-pressed', 'false');
    }
  });

  // Date min = aujourd'hui
  const today = new Date().toISOString().split('T')[0];
  inputDateDepart.min = today;
  inputDateRetour.min = today;
}

/* ─────────────────────────────────────────────
   ÉCOUTEURS D'ÉVÉNEMENTS
───────────────────────────────────────────── */

// Clic / clavier sur les cartes véhicules
vehicleCards.forEach(card => {
  card.addEventListener('click', () => {
    selectVehicle(card.dataset.vehicle, true);
  });

  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectVehicle(card.dataset.vehicle, true);
    }
  });
});

// Recalcul dynamique quand les dates ou heures changent
[inputDateDepart, inputHeureDepart, inputDateRetour, inputHeureRetour].forEach(input => {
  input.addEventListener('change', calculatePrice);
  input.addEventListener('input',  calculatePrice);
});

// Mise à jour de la date de retour min lorsque le départ change
inputDateDepart.addEventListener('change', () => {
  if (inputDateDepart.value) {
    inputDateRetour.min = inputDateDepart.value;
  }
});

// Bouton WhatsApp
btnWhatsapp.addEventListener('click', openWhatsapp);

/* ─────────────────────────────────────────────
   LANCEMENT
───────────────────────────────────────────── */
init();
