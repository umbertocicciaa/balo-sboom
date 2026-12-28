/** Colori di guanti e stivali, abbinati al personaggio. Chi non è in elenco usa quelli predefiniti. */
export interface Outfit {
  readonly glove: string;
  readonly boot: string;
}

export const defaultOutfit: Outfit = { glove: '#e23e57', boot: '#57506e' };

export const outfits: Readonly<Record<string, Outfit>> = {
  architetto: { glove: '#ffc42e', boot: '#6b4a2f' },
  naso: { glove: '#9bd13c', boot: '#d8432f' },
  modella: { glove: '#e23e57', boot: '#b8243c' },
  ippopotamo: { glove: '#e8a13c', boot: '#7d8ba8' },
  topo: { glove: '#3f8fd6', boot: '#27408b' },
  pattinatrice: { glove: '#ff8fb1', boot: '#ffffff' },
  snitch: { glove: '#8fcf6a', boot: '#3a3550' },
  maestra: { glove: '#a884e0', boot: '#7a4b8f' },
  g: { glove: '#ffc42e', boot: '#2b2740' },
  pescatore: { glove: '#ff8a3c', boot: '#3b7a57' },
};
