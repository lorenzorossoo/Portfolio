// === CONFIGURAZIONE: modifica solo questo file ===
window.CONFIG = {
  brand: "Rouge Lab",
  website: "https://IL-TUO-SITO.it",          // <-- inserisci qui il tuo sito
  websiteLabel: "IL-TUO-SITO.it",
  email: "",                                   // opzionale
  instagram: "",                               // opzionale
  colors: { dark:"#1c0d12", wine:"#6b1226", coral:"#f08a73", cream:"#faf4ef" },
  // colori zone (da Z1 a Z7)
  zoneColors: ["#8fb8a8","#5fa8a0","#e5c35c","#f0a35a","#e0654f","#b8264a","#6b1226"],
  // soglie stimate come % della CP (modificabili)
  thresholds: { lt1: [0.70,0.75], lt2: [0.95,1.00] },
  // range degli slider durata test ciclismo (secondi)
  cycTests: { short:{min:120,max:240,def:180}, mid:{min:240,max:420,def:300}, long:{min:600,max:1200,def:720} },
  // LT1 running come % della LTHR
  runLt1Pct: 0.85
};
