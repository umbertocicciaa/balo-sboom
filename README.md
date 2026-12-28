# Balo Sboom

Giochi a cartoni da browser: telefono, tablet e computer. Dalla home si sceglie la modalità:

- **Sopravvivenza**: ondate di zombie, boss che lanciano oggetti da schivare, chest, monete e potenziamenti.
- **Uno contro uno**: picchiaduro alla Tekken, con energia da caricare e mosse finali, contro l'avversario che scegli tu.
- **Sfida a turni**: squadre da tre, tipi e mosse. Un turno alla volta, si attacca il punto debole del rivale o si cambia compagno.

TypeScript + Canvas 2D, nessuna dipendenza a runtime.

## Avvio

Serve Node 22 o più recente (`brew install node`).

```sh
npm install
npx playwright install chromium webkit   # solo per i test nel browser
npm run dev                              # stampa anche l'indirizzo per provarlo dal telefono sulla stessa Wi-Fi
npm run check                            # tutti i controlli e i test
```

## Comandi di gioco

**Sopravvivenza**

| | Computer | Telefono / tablet |
|---|---|---|
| Muoversi | WASD o frecce | trascina il dito, ovunque sullo schermo |
| Sparare | automatico, oppure mouse premuto | automatico, oppure trascina un secondo dito |
| Abilità | spazio | pulsante tondo |
| Comprare ai distributori e alla cassa delle armi | E, oppure clic sul pulsante | pulsante che appare quando sei vicino |
| Cambiare personaggio | C, oppure da 1 a 9 e 0 | ritratto in alto a sinistra |
| Pausa | Esc o P | pulsante in alto a destra |

**Uno contro uno**

| | Computer | Telefono / tablet |
|---|---|---|
| Muoversi, saltare | A e D, W (o frecce) | trascina a sinistra; in su per saltare |
| Parare | allontanati dall'avversario | uguale |
| Caricare energia | S | trascina in giù |
| Pugno, calcio | J, K | pulsanti a destra |
| Speciale (30% di energia), mossa finale (100%) | L, I | pulsanti a destra |
| Combo | pugno, pugno, pugno oppure pugno, calcio; poi speciale o finale | uguale |

**Sfida a turni**

| | Computer | Telefono / tablet |
|---|---|---|
| Scegliere una mossa | clic, oppure da 1 a 4 | tocca la mossa |
| Cambiare compagno | clic, oppure Q, W, E | tocca il compagno |
| Andare più in fretta | tieni premuto spazio | tieni premuto il campo |

Su ogni mossa ▲ vuol dire superefficace contro chi hai davanti, ▼ poco efficace.

| Tipo | Batte | Personaggi |
|---|---|---|
| 📐 Ingegno | Forza, Corsa | Architetto, Snitch |
| 🧱 Cantiere | Corsa, Mare | Architetto, Maestra |
| 🤧 Muco | Fascino, Ingegno | Naso |
| ⚖️ Legge | Soldi, Cantiere | Modella, Topo, Maestra |
| 😍 Fascino | Forza, Legge | Modella, G, Pescatore |
| 💪 Forza | Cantiere, Muco | Ippopotamo, Pattinatrice |
| 💰 Soldi | Fascino, Ingegno | Snitch, G |
| 🌊 Mare | Muco, Soldi | Naso, Ippopotamo, Pescatore |
| 🛼 Corsa | Legge, Mare | Topo, Pattinatrice |

## Com'è fatto

Le dipendenze vanno solo verso l'interno, e `npm run arch` fallisce se qualcuno viola la regola.

| Cartella | Cosa contiene | Può importare |
|---|---|---|
| `src/domain` | regole del gioco, senza browser | niente |
| `src/content` | personaggi, mappe, zombie, potenziamenti, bilanciamento | `domain` |
| `src/application` | svolgimento della partita, ciclo di gioco, interfacce verso l'esterno (`ports.ts`) | `domain` |
| `src/infrastructure` | grafica, comandi, audio, salvataggi, menu | `application`, `domain` |
| `src/main.ts` | collega tutto | tutto |

Ogni modalità vive nelle proprie cartelle `survival/`, `fight/` e `turns/`, dentro a ciascuno strato. Non si importano mai a vicenda (anche questo lo controlla `npm run arch`): ciò che serve a più di una sta fuori, ad esempio `game-app.ts`, gli sprite, l'audio, la levetta touch.

**Nuova modalità**
1. Le regole in `src/domain/<modalità>`, i dati in `src/content/<modalità>`.
2. Una classe che rispetta `GameMode` (`src/application/game-mode.ts`): dichiara le scelte da fare e avvia un `Match`.
3. Grafica, comandi, suoni e HUD in `src/infrastructure/*/<modalità>`; in `index.html` l'HUD ha `data-hud="<id>"`.
4. Una riga in `modes` dentro a `src/main.ts`.

Home, schermata delle scelte, pausa, risultato, record e salvataggi funzionano da soli. In `.dependency-cruiser.cjs` aggiungi la modalità all'elenco `modes`.

## Modificare il gioco

**Bilanciamento del survival** (ondate, chest): `src/content/rules.ts`. Vita, velocità e danni: nel file del personaggio o in `src/content/zombies`.

**Nuovo personaggio**
1. Copia `src/content/characters/naso.ts`, cambia i valori e aggiungilo a `characters/index.ts`.
2. Copia `src/infrastructure/render/sprites/naso.ts`, ridisegnalo e aggiungilo a `sprites/index.ts`, insieme al proiettile se è nuovo.

Menu, cambio in partita, tasto numerico, picchiaduro, sfida a turni e test lo prendono da soli. Per dargli uno stile di mossa finale o una forza diversa: `src/content/fight/fighters.ts`; i colori dei guanti: `render/fight/gloves.ts`.

**Nuova abilità**: una funzione in `src/domain/survival/abilities`, da usare nel campo `ability.activate`. Allo stesso modo `hit-effects` (cosa fa un proiettile quando colpisce) e `behaviors` (come si muove uno zombie).

**Nuovo zombie o boss**: una voce in `src/content/zombies/index.ts` e il disegno in `sprites/zombies.ts`, registrato in `sprites/index.ts`. Poi `src/content/rules.ts` decide quando arriva: `spawnTable` per gli zombie (`pack` = quanti insieme), `bosses` per i boss. Il campo `throws` fa lanciare oggetti a qualsiasi zombie (i loro disegni stanno in `sprites/hazards.ts`); i test controllano che anche il personaggio più lento riesca a schivarli.

**Nuova arma per la cassa**: una voce in `src/content/weapons/index.ts` e il disegno del proiettile in `sprites/weapons.ts`, registrato in `sprites/index.ts`. `weight` è la probabilità di uscire, `tier` quanto vale; prezzo e tempi stanno in `rules.ts`. Dove sta la cassa lo dice `weaponBoxSpot` di ogni mappa.

**Nuova mappa**: un file in `src/content/maps`, aggiunto a `maps/index.ts`. Gli ostacoli `low` (acqua) fermano chi cammina ma non i colpi; le `decorations` sono disegni a terra. I disegni stanno in `sprites/obstacles`, il terreno in `render/themes.ts`. I test controllano che chest e partenza siano raggiungibili e che nessuno zombie resti incastrato.

La mappa diventa anche un'arena, con uno sfondo composto dai suoi ostacoli; per disegnarlo su misura aggiungi una voce in `src/content/arenas.ts`. Il tipo che favorisce nella sfida a turni sta in `src/content/turns/index.ts`.

**Picchiaduro**: mosse di base e stili di finale in `src/content/fight/moves.ts`, regole dei round in `rules.ts`, difficoltà del computer in `levels.ts`. I test simulano centinaia di incontri e falliscono se un personaggio diventa troppo forte o troppo debole.

**Sfida a turni**: tipi in `src/content/turns/types.ts` (basta dire chi batte chi), tipi e mosse di ogni personaggio in `creatures.ts`, forme standard delle mosse in `moves.ts`, regole e difficoltà in `rules.ts`. Chi non ha ancora una scheda gioca comunque, con mosse ricavate dal personaggio. Il dominio risolve il turno all'istante e ne elenca i fatti; `application/turns` li racconta uno alla volta. I test simulano migliaia di sfide e falliscono se un personaggio è troppo forte o troppo debole.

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
