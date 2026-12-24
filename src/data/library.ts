/**
 * The decks on our shelf. To add one: find its file name in
 * https://mtgjson.com/api/v5/DeckList.json, add it here, run `npm run data`,
 * then `npm test`, which lists any keyword the glossary doesn't explain yet.
 */
export interface DeckInfo {
  id: string
  /** MTGJSON deck file name, without .json */
  source: string
  name: string
  commander: string
  plan: string
  level: 'learner' | 'advanced'
  color: string
  /** Which part of the commander's art to keep when it's cropped: 0 is the top, 100 the bottom. */
  artFocus: number
  /** Who painted public/art/<id>.webp, where Wizards says. */
  artist?: string
}

export const library: DeckInfo[] = [
  { id: 'angels', source: 'CallingAllAngels_FDC', name: 'Calling All Angels', commander: 'Giada, Font of Hope', plan: 'Fly over with ever-bigger Angels', level: 'learner', color: '#ead9a0', artFocus: 12 },
  { id: 'engineering', source: 'KeenEngineering_FDC', name: 'Keen Engineering', commander: 'Sai, Master Thopterist', plan: 'Cast artifacts, swarm with Thopters', level: 'learner', color: '#6db4f0', artFocus: 27 },
  { id: 'ranks', source: 'WretchedRanks_FDC', name: 'Wretched Ranks', commander: 'Ghoulcaller Gisa', plan: 'Sacrifice creatures, raise Zombies', level: 'learner', color: '#b79ad0', artFocus: 17 },
  { id: 'dragons', source: 'ReignOfDragons_FDC', name: 'Reign of Dragons', commander: 'Lathliss, Dragon Queen', plan: 'Ramp up to big flying Dragons', level: 'learner', color: '#f07a5c', artFocus: 47 },
  { id: 'dinosaurs', source: 'TramplesaurusRex_FDC', name: 'Tramplesaurus Rex', commander: 'Ghalta, Primal Hunger', plan: 'Huge Dinosaurs that trample through', level: 'learner', color: '#7cc66f', artFocus: 25 },
  { id: 'elves', source: 'ElvenCouncil_LTC', name: 'Elven Council', commander: 'Galadriel, Elven-Queen', plan: 'Elves, votes and scrying', level: 'advanced', color: '#5cc7b2', artFocus: 0, artist: 'Axel Sauerwald' },
  { id: 'mordor', source: 'TheHostsOfMordor_LTC', name: 'The Hosts of Mordor', commander: 'Sauron, Lord of the Rings', plan: 'Amass an Orc Army, tempt with the Ring', level: 'advanced', color: '#e59a3c', artFocus: 33, artist: 'Alex Brock' },
]
