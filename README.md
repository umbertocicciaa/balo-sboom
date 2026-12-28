# Balo Sboom

Survival zombie a cartoni, da browser: telefono, tablet e computer. TypeScript + Canvas 2D, nessuna dipendenza a runtime.

## Avvio

Serve Node 22 o più recente (`brew install node`).

```sh
npm install
npx playwright install chromium webkit   # solo per i test nel browser
npm run dev                              # stampa anche l'indirizzo per provarlo dal telefono sulla stessa Wi-Fi
npm run check                            # tutti i controlli e i test
```

## Comandi di gioco

| | Computer | Telefono / tablet |
|---|---|---|
| Muoversi | WASD o frecce | trascina a sinistra |
| Sparare | automatico, oppure mouse premuto | automatico, oppure trascina a destra |
| Abilità | spazio | pulsante tondo |
| Comprare ai distributori | E, oppure clic sul pulsante | pulsante che appare quando sei vicino |
| Cambiare personaggio | C, oppure da 1 a 9 e 0 | ritratto in alto a sinistra |
| Pausa | Esc o P | pulsante in alto a destra |

## Com'è fatto

Le dipendenze vanno solo verso l'interno, e `npm run arch` fallisce se qualcuno viola la regola.

| Cartella | Cosa contiene | Può importare |
|---|---|---|
| `src/domain` | regole del gioco, senza browser | niente |
| `src/content` | personaggi, mappe, zombie, potenziamenti, bilanciamento | `domain` |
| `src/application` | svolgimento della partita, ciclo di gioco, interfacce verso l'esterno (`ports.ts`) | `domain` |
| `src/infrastructure` | grafica, comandi, audio, salvataggi, menu | `application`, `domain` |
| `src/main.ts` | collega tutto | tutto |

## Modificare il gioco

**Bilanciamento** (ondate, chest): `src/content/rules.ts`. Vita, velocità e danni: nel file del personaggio o in `src/content/zombies`.

**Nuovo personaggio**
1. Copia `src/content/characters/naso.ts`, cambia i valori e aggiungilo a `characters/index.ts`.
2. Copia `src/infrastructure/render/sprites/naso.ts`, ridisegnalo e aggiungilo a `sprites/index.ts`, insieme al proiettile se è nuovo.

Menu, cambio in partita, tasto numerico e test lo prendono da soli.

**Nuova abilità**: una funzione in `src/domain/abilities`, da usare nel campo `ability.activate`. Allo stesso modo `hit-effects` (cosa fa un proiettile quando colpisce) e `behaviors` (come si muove uno zombie).

**Nuova mappa**: un file in `src/content/maps`, aggiunto a `maps/index.ts`. Gli ostacoli `low` (acqua) fermano chi cammina ma non i colpi; le `decorations` sono disegni a terra. I disegni stanno in `sprites/obstacles`, il terreno in `render/themes.ts`. I test controllano che chest e partenza siano raggiungibili e che nessuno zombie resti incastrato.

**Nuovo potenziamento da chest** (temporaneo, gratis): una voce in `src/content/power-ups/index.ts`. `{ammo}` nel nome diventa "Caccole", "Matite"...

**Nuovo potenziamento in vendita** (fino a fine partita, a monete): una voce in `src/content/perks/index.ts`, il suo distributore in `sprites/index.ts` e un posto in più nei `perkSpots` di ogni mappa. Le monete date da ogni zombie sono in `src/content/zombies`.

## Test

| Tipo | Dove | Cosa verifica |
|---|---|---|
| Unità | `tests/unit` | ogni regola isolata, con contenuti finti |
| Contratto | `tests/contract` | ogni contenuto è completo e valido |
| Integrazione | `tests/integration` | partite intere simulate, comandi casuali, zombie incastrati |
| Prestazioni | `tests/performance` | il costo di un passo a mappa piena; gira da solo con `npm run test:perf` |
| Browser | `tests/e2e` | build vera su Chrome, iPhone, iPad e Android emulati, accessibilità inclusa |
| Architettura | `.dependency-cruiser.cjs` | direzione delle dipendenze |

## Pubblicazione

Nel repository GitHub: **Settings → Pages → Source: GitHub Actions**. Da lì ogni push su `main` esegue i test e, se passano, pubblica.
