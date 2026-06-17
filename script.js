// Kreditantrag – einfache Tragbarkeitsprüfung
// Bewusst simpel und in klare Funktionen aufgeteilt, damit die App später
// (z. B. um eine Risikobewertung) gut erweitert werden kann.

// --- Konstanten ---------------------------------------------------------
const JAHRESZINS = 0.05;        // 5 % pro Jahr (einfacher Zins)
const MAX_TRAGBARKEIT = 0.33;   // Rate darf höchstens 33 % des Einkommens betragen

// --- Berechnungslogik ---------------------------------------------------

/**
 * Berechnet die monatliche Rate inkl. einfachem Zins über die Laufzeit.
 * @param {number} kreditbetrag - Kreditbetrag in CHF
 * @param {number} laufzeitMonate - Laufzeit in Monaten
 * @returns {number} monatliche Rate in CHF
 */
function berechneMonatsrate(kreditbetrag, laufzeitMonate) {
  const gesamtbetrag = kreditbetrag * (1 + JAHRESZINS * laufzeitMonate / 12);
  return gesamtbetrag / laufzeitMonate;
}

/**
 * Prüft, ob die Rate für das gegebene Einkommen tragbar ist (33 %-Regel).
 * Gibt ein strukturiertes Objekt zurück – guter Andockpunkt für Erweiterungen.
 * @param {number} einkommen - monatliches Einkommen in CHF
 * @param {number} monatsrate - monatliche Rate in CHF
 * @returns {{tragbar: boolean, rate: number, grenze: number}}
 */
function pruefeTragbarkeit(einkommen, monatsrate) {
  const grenze = einkommen * MAX_TRAGBARKEIT;
  return {
    tragbar: monatsrate <= grenze,
    rate: monatsrate,
    grenze: grenze,
  };
}

// --- Hilfsfunktionen ----------------------------------------------------

/** Formatiert eine Zahl als CHF-Betrag. */
function formatCHF(betrag) {
  return betrag.toLocaleString('de-CH', {
    style: 'currency',
    currency: 'CHF',
    maximumFractionDigits: 0,
  });
}

// --- Formular-Handling --------------------------------------------------

const formular = document.getElementById('kredit-formular');
const ergebnis = document.getElementById('ergebnis');

formular.addEventListener('submit', function (e) {
  e.preventDefault();

  const name = document.getElementById('name').value.trim();
  const einkommen = parseFloat(document.getElementById('einkommen').value);
  const kreditbetrag = parseFloat(document.getElementById('kreditbetrag').value);
  const laufzeit = parseInt(document.getElementById('laufzeit').value, 10);

  // Einfache Eingabevalidierung
  if (!name || !Number.isFinite(einkommen) || !Number.isFinite(kreditbetrag) || !Number.isFinite(laufzeit)) {
    zeigeFehler('Bitte alle Felder korrekt ausfüllen.');
    return;
  }
  if (einkommen <= 0 || kreditbetrag <= 0 || laufzeit < 1) {
    zeigeFehler('Einkommen und Kreditbetrag müssen grösser als 0 sein, die Laufzeit mindestens 1 Monat.');
    return;
  }

  const monatsrate = berechneMonatsrate(kreditbetrag, laufzeit);
  const resultat = pruefeTragbarkeit(einkommen, monatsrate);

  zeigeErgebnis(name, resultat);
});

/** Zeigt eine Fehlermeldung im Ergebnisbereich an. */
function zeigeFehler(text) {
  ergebnis.hidden = false;
  ergebnis.className = 'ergebnis fehler';
  ergebnis.textContent = text;
}

/** Rendert das Prüfergebnis im Ergebnisbereich. */
function zeigeErgebnis(name, resultat) {
  ergebnis.hidden = false;
  ergebnis.className = 'ergebnis ' + (resultat.tragbar ? 'tragbar' : 'nicht-tragbar');

  const titel = resultat.tragbar ? 'Kredit tragbar' : 'Kredit nicht tragbar';

  ergebnis.innerHTML = `
    <h2>${titel}</h2>
    <p>${name}, die monatliche Rate beträgt <strong>${formatCHF(resultat.rate)}</strong>.</p>
    <p class="detail">Tragbarkeitsgrenze (33 % des Einkommens): ${formatCHF(resultat.grenze)}</p>
  `;
}
