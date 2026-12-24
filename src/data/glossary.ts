import { cards, deckCards, searchableText } from './cards.ts'

export type Kind = 'Ability' | 'Action' | 'Card or token' | 'Basics'

export interface Term {
  name: string
  kind: Kind
  text: string
  /** Set when the term behaves differently, or needs care, with only two players. */
  twoPlayer?: string
  /** Comprehensive Rules number, for settling arguments. */
  rule?: string
  /** Finds cards that use the term. Terms without one are always listed. */
  match?: RegExp
  /** Words that link to this term, for terms without a match. */
  link?: RegExp
  /** MTGJSON keywords this entry explains, when they differ from its name. */
  covers?: string[]
}

export const glossary: Term[] = [
  // Basics: these apply to every deck.
  { name: 'Attacking and blocking', kind: 'Basics', rule: '506', text: 'You attack your opponent (or one of their planeswalkers), never their creatures. They choose which of their untapped creatures block. Blocking does not tap a creature.' },
  { name: 'Casting', kind: 'Basics', rule: '601', text: 'Playing a card from your hand by paying the mana cost in its top right corner. Everything except a land is cast.' },
  { name: 'Command zone', kind: 'Basics', link: /\bcommand zone\b/i, rule: '903.6', text: 'Where your commander starts the game, face up beside your deck. You can cast it from there whenever you could normally cast it.' },
  { name: 'Commander damage', kind: 'Basics', rule: '903.10a', text: 'If the same commander deals you 21 or more combat damage over the whole game, you lose, whatever your life total. This damage also comes off your life.' },
  { name: 'Commander dies', kind: 'Basics', rule: '903.9', text: 'If your commander goes to the graveyard or exile, you may put it back in the command zone. If it would go to your hand or library, you may put it in the command zone instead.' },
  { name: 'Commander tax', kind: 'Basics', rule: '903.8', text: 'Each time you cast your commander from the command zone, the next time costs {2} more. First cast normal, second +{2}, third +{4}, and so on.' },
  { name: 'Instant speed', kind: 'Basics', link: /\b(instant|sorcery) speed\b/i, rule: '117.1a', text: 'Instants, cards with flash and most activated abilities can be used whenever you could respond, including on your opponent’s turn. “Sorcery speed” means only in your own main phase, with nothing waiting on the stack.' },
  { name: 'Legend rule', kind: 'Basics', link: /\blegendary\b/i, rule: '704.5j', text: 'If you control two legendary permanents with the same name, keep one and put the others in the graveyard.' },
  { name: 'Mana value', kind: 'Basics', link: /\bmana value\b/i, rule: '202.3', text: 'A card’s total mana cost as one number. {3}{B}{B} has mana value 5. X counts as 0 unless the card is being cast.' },
  { name: 'Mulligan', kind: 'Basics', rule: '103.5', text: 'Don’t like your opening seven cards? Shuffle them all back and draw seven new ones, as often as you like. Each redraw costs a card: when you keep a hand, put one card from it on the bottom of your library for each time you redrew. Redraw twice and you start with five cards.', twoPlayer: 'The free first mulligan is only official with three or more players, but it’s a friendly house rule.' },
  { name: 'Permanent', kind: 'Basics', link: /\bpermanents?\b/i, rule: '110', text: 'Any card or token on the battlefield: lands, creatures, artifacts, enchantments and planeswalkers. Instants and sorceries are never permanents.' },
  { name: 'Power and toughness', kind: 'Basics', rule: '208', text: 'The two numbers on a creature. Power is the damage it deals. Toughness is the damage in one turn that destroys it. Damage wears off at the end of the turn.' },
  { name: 'Responding', kind: 'Basics', link: /\brespond(ed)?\b/i, rule: '117', text: 'Doing something before the game moves on. You can cast an instant or a card with flash, or use an ability written as “cost: effect” on a card you have in play. You get the chance after each spell or ability, before it happens, and before most steps end. This turn-taking is called priority.' },
  { name: 'Stack', kind: 'Basics', link: /\bthe stack\b/i, rule: '405', text: 'Spells and abilities wait on “the stack” before they happen. The last one added happens first, so a response takes effect before the thing it answers. Playing a land and tapping for mana don’t use the stack.' },
  { name: 'Summoning sickness', kind: 'Basics', link: /\bsummoning sickness\b/i, rule: '302.6', text: 'A creature can’t attack, or use abilities with {T} in the cost, until you have controlled it since the start of your turn. It can still block. Haste ignores this.' },
  { name: 'Tapping', kind: 'Basics', rule: '701.26', text: 'Turning a card sideways to show it’s used, such as a land for mana or a creature to attack. {T} in a cost means tap this card. Your cards untap at the start of your turn.' },
  { name: 'Target', kind: 'Basics', rule: '115', text: 'If a card says “target”, you choose what it affects as you cast it. If every target has become illegal when it would happen, it does nothing.' },
  { name: 'Triggered ability', kind: 'Basics', rule: '603', text: 'An ability starting with “when”, “whenever” or “at”. It happens on its own each time, uses the stack, and can be responded to.' },

  // Keyword abilities.
  { name: 'Affinity', kind: 'Ability', rule: '702.41', match: /\baffinity\b/i, text: 'Costs {1} less for each permanent of the named kind you control. It can’t reduce colored mana.' },
  { name: 'Celebration', kind: 'Ability', rule: '207.2c', match: /\bcelebration\b/i, text: 'Works if two or more nonland permanents entered under your control this turn. Tokens count.' },
  { name: 'Changeling', kind: 'Ability', rule: '702.73', match: /\bchangeling\b/i, text: 'Is every creature type at once, so it counts as a Dragon, Elf, Zombie and everything else.' },
  { name: 'Crew', kind: 'Ability', rule: '702.122', match: /\bcrew\b/i, text: 'Tap any number of your other untapped creatures with total power of at least this number. The Vehicle becomes a creature until end of turn. Creatures with summoning sickness can crew.' },
  { name: 'Cycling', kind: 'Ability', rule: '702.29', match: /\bcycling\b/i, text: 'Pay the cost and discard this card from your hand to draw a card. You can do it at instant speed.' },
  { name: 'Deathtouch', kind: 'Ability', rule: '702.2', match: /\bdeathtouch\b/i, text: 'Any damage this deals to a creature is enough to destroy it.' },
  { name: 'Dethrone', kind: 'Ability', rule: '702.105', match: /\bdethrone\b/i, text: 'When this attacks the player with the most life, or tied for most, put a +1/+1 counter on it.', twoPlayer: 'It works as long as your opponent’s life is at least equal to yours.' },
  { name: 'Devotion', kind: 'Ability', rule: '700.5', match: /\bdevotion\b/i, text: 'Count the mana symbols of that color in the mana costs of permanents you control.' },
  { name: 'Double strike', kind: 'Ability', rule: '702.4', match: /\bdouble strike\b/i, text: 'Deals combat damage twice: once with first strike, then again with everyone else.' },
  { name: 'Enchant', kind: 'Ability', rule: '702.5', match: /\benchant (creature|land|artifact|permanent|player)/i, text: 'An Aura is cast targeting the named kind of thing and stays attached to it. If that thing leaves, the Aura goes to the graveyard.' },
  { name: 'Enrage', kind: 'Ability', rule: '207.2c', match: /\benrage\b/i, text: 'Triggers whenever this creature is dealt damage, even if the damage kills it.' },
  { name: 'Equip', kind: 'Ability', rule: '702.6', match: /\bequip(ped)?\b|\bequipment\b/i, text: 'Pay the cost to attach this Equipment to a creature you control, in your main phase only. If the creature leaves, the Equipment stays on the battlefield. You can pay again to move it.' },
  { name: 'Escalate', kind: 'Ability', rule: '702.120', match: /\bescalate\b/i, text: 'Choose one or more of the options. Pay the escalate cost for each one after the first.' },
  { name: 'Exalted', kind: 'Ability', rule: '702.83', match: /\bexalted\b/i, text: 'Whenever exactly one of your creatures attacks, it gets +1/+1 until end of turn for each exalted you have.' },
  { name: 'Ferocious', kind: 'Ability', rule: '207.2c', match: /\bferocious\b/i, text: 'Works, or gets better, if you control a creature with power 4 or greater.' },
  { name: 'First strike', kind: 'Ability', rule: '702.7', match: /\bfirst strike\b/i, text: 'Deals its combat damage before creatures without it. If it kills the other creature first, it takes no damage back.' },
  { name: 'Flash', kind: 'Ability', rule: '702.8', match: /\bflash\b/i, text: 'You can cast this any time you could cast an instant, such as on your opponent’s turn.' },
  { name: 'Flashback', kind: 'Ability', rule: '702.34', match: /\bflashback\b/i, text: 'Cast this card from your graveyard for its flashback cost, then exile it. The usual timing still applies.' },
  { name: 'Flying', kind: 'Ability', rule: '702.9', match: /\bflying\b/i, text: 'Can only be blocked by creatures with flying or reach. A flyer can block anything.' },
  { name: 'Formidable', kind: 'Ability', rule: '207.2c', match: /\bformidable\b/i, text: 'Works if your creatures have total power 8 or greater.' },
  { name: 'Gift', kind: 'Ability', rule: '702.174', match: /\bgift a\b/i, text: 'As you cast this, you may promise your opponent the gift, such as drawing a card. In return, the spell does more for you.' },
  { name: 'Haste', kind: 'Ability', rule: '702.10', match: /\bhaste\b/i, text: 'Can attack and use {T} abilities the turn it arrives.' },
  { name: 'Hexproof', kind: 'Ability', rule: '702.11', match: /\bhexproof\b/i, text: 'Your opponent can’t target this with spells or abilities. You still can. Effects that don’t target, like “destroy all creatures”, still work on it.' },
  { name: 'Hideaway', kind: 'Ability', rule: '702.75', match: /\bhideaway\b/i, text: 'When this enters, look at that many cards from the top of your library. Exile one face down and put the rest on the bottom in a random order. Meeting the card’s condition later lets you play the hidden card free.' },
  { name: 'Improvise', kind: 'Ability', rule: '702.126', match: /\bimprovise\b/i, text: 'You can tap your untapped artifacts to help pay. Each pays for {1}, but not for colored mana.' },
  { name: 'Imprint', kind: 'Ability', rule: '207.2c', match: /\bimprint\b/i, text: 'Exiles a card, and this permanent then refers back to it. Keep the exiled card with this one.' },
  { name: 'Indestructible', kind: 'Ability', rule: '702.12', match: /\bindestructible\b/i, text: 'Damage and “destroy” effects don’t destroy it. It can still be exiled, sacrificed, or lost when its toughness reaches 0.' },
  { name: 'Kicker', kind: 'Ability', rule: '702.33', match: /\bkick(er|ed)\b/i, text: 'You may pay this extra cost as you cast the spell to get the extra effect.' },
  { name: 'Landcycling', kind: 'Ability', rule: '702.29e', match: /\b(land|plains|island|swamp|mountain|forest)cycling\b/i, covers: ['Basic landcycling', 'Islandcycling', 'Plainscycling', 'Swampcycling', 'Typecycling'], text: 'Pay the cost and discard this card to search your library for the named kind of land. Show it, put it in your hand, then shuffle. Useful when you are short of lands.' },
  { name: 'Landfall', kind: 'Ability', rule: '207.2c', match: /\blandfall\b/i, text: 'Triggers whenever a land enters under your control, whether you played it or an effect put it there.' },
  { name: 'Landwalk', kind: 'Ability', rule: '702.14', match: /\b(land|plains|island|swamp|mountain|forest)walk\b/i, covers: ['Islandwalk'], text: 'Can’t be blocked while the defending player controls the named kind of land. Islandwalk needs them to have an Island.' },
  { name: 'Lieutenant', kind: 'Ability', rule: '207.2c', match: /\blieutenant\b/i, text: 'Works while your commander is on the battlefield under your control.' },
  { name: 'Lifelink', kind: 'Ability', rule: '702.15', match: /\blifelink\b/i, text: 'When this deals damage of any kind, you also gain that much life.' },
  { name: 'Living weapon', kind: 'Ability', rule: '702.92', match: /\bliving weapon\b/i, text: 'When this Equipment enters, create a 0/0 black Phyrexian Germ creature and attach this to it. If you move the Equipment, the Germ usually dies.' },
  { name: 'Menace', kind: 'Ability', rule: '702.111', match: /\bmenace\b/i, text: 'Can’t be blocked by just one creature. It takes two or more.' },
  { name: 'Miracle', kind: 'Ability', rule: '702.94', match: /\bmiracle\b/i, text: 'If this is the first card you draw in a turn, you may reveal it straight away and cast it for the miracle cost. Look at your draw before it joins your hand.' },
  { name: 'Multikicker', kind: 'Ability', rule: '702.33c', match: /\bmultikicker\b/i, text: 'You may pay this extra cost as many times as you like as you cast the spell.' },
  { name: 'Myriad', kind: 'Ability', rule: '702.116', match: /\bmyriad\b/i, text: 'When this attacks, make a copy attacking each other opponent.', twoPlayer: 'This does nothing, because there is no other opponent to attack.' },
  { name: 'Pack tactics', kind: 'Ability', rule: '207.2c', match: /\bpack tactics\b/i, text: 'Triggers when this attacks, if the creatures you attacked with this combat have total power 6 or greater.' },
  { name: 'Protection', kind: 'Ability', rule: '702.16', match: /\bprotection from\b/i, text: 'Can’t be damaged, enchanted, equipped, blocked or targeted by the named thing.' },
  { name: 'Reach', kind: 'Ability', rule: '702.17', match: /\breach\b/i, text: 'Can block creatures with flying.' },
  { name: 'Read ahead', kind: 'Ability', rule: '702.155', match: /\bread ahead\b/i, covers: ['Read Ahead'], text: 'This Saga can start on any chapter you choose. The chapters you skip don’t happen.' },
  { name: 'Shroud', kind: 'Ability', rule: '702.18', match: /\bshroud\b/i, text: 'Nobody can target this with spells or abilities, including you.' },
  { name: 'Trample', kind: 'Ability', rule: '702.19', match: /\btrample\b/i, text: 'When blocked, this only needs to assign enough damage to destroy its blockers. The rest hits the player. It has no effect when blocking.' },
  { name: 'Undaunted', kind: 'Ability', rule: '702.125', match: /\bundaunted\b/i, text: 'Costs {1} less for each opponent.', twoPlayer: 'It always costs {1} less.' },
  { name: 'Vigilance', kind: 'Ability', rule: '702.20', match: /\bvigilance\b/i, text: 'Doesn’t tap when it attacks, so it can still block on your opponent’s turn.' },
  { name: 'Ward', kind: 'Ability', rule: '702.21', match: /\bward\b/i, text: 'When your opponent targets this with a spell or ability, they must also pay the ward cost or it’s countered.' },

  // Keyword actions.
  { name: 'Amass', kind: 'Action', rule: '701.47', match: /\bamass/i, text: 'Put that many +1/+1 counters on an Army you control. If you have no Army, first create a 0/0 black Army token of the named type.' },
  { name: 'Behold', kind: 'Action', rule: '701.4', match: /\bbehold/i, text: 'Choose a permanent of the named kind you control, or show one from your hand.' },
  { name: 'Council’s dilemma', kind: 'Action', rule: '207.2c', match: /\bcouncil's dilemma\b/i, covers: ["Council's dilemma"], text: 'Each player votes, starting with you. Every vote has its own effect, so nothing is wasted.' },
  { name: 'Counter (a spell)', kind: 'Action', rule: '701.6', match: /\bcounter (target|that|it|up to)\b|\bcountered\b/i, text: 'Cancel a spell or ability before it happens. A countered spell goes to its owner’s graveyard and the mana is still spent.' },
  { name: 'Destroy', kind: 'Action', rule: '701.8', match: /\bdestroy/i, text: 'Put a permanent from the battlefield into its owner’s graveyard. Indestructible permanents ignore this.' },
  { name: 'Discard', kind: 'Action', rule: '701.9', match: /\bdiscard/i, text: 'Put a card from your hand into your graveyard. You choose which, unless the card says otherwise.' },
  { name: 'Discover', kind: 'Action', rule: '701.57', match: /\bdiscover\b/i, text: 'Exile cards from the top of your library until you find a nonland card with mana value of that number or less. Cast it free or put it in your hand. The rest go on the bottom in a random order.' },
  { name: 'Double', kind: 'Action', rule: '701.10', match: /\bdouble the\b/i, text: 'Give the creature a bonus equal to its current power or toughness. A 3/4 with both doubled becomes 6/8.' },
  { name: 'Exile', kind: 'Action', rule: '701.13', match: /\bexiled?\b/i, text: 'Remove a card from the game area, beyond the graveyard. It’s gone unless something specifically brings it back.' },
  { name: 'Fight', kind: 'Action', rule: '701.14', match: /\bfights?\b/i, text: 'Two creatures each deal damage equal to their power to the other. It isn’t combat damage, and neither creature taps.' },
  { name: 'Goad', kind: 'Action', rule: '701.15', match: /\bgoad/i, text: 'A goaded creature must attack each combat if it can, and must attack someone other than you if it can.', twoPlayer: 'You are the only player it can attack, so it still has to attack, and it will attack you.' },
  { name: 'Heal', kind: 'Action', rule: '701.69', match: /\bheal\b|\bregenerate\b/i, text: 'Remove the damage already on a creature.' },
  { name: 'Investigate', kind: 'Action', rule: '701.16', match: /\binvestigate/i, text: 'Create a Clue token.' },
  { name: 'Mill', kind: 'Action', rule: '701.17', match: /\bmills?\b/i, text: 'Put that many cards from the top of your library into your graveyard.' },
  { name: 'Proliferate', kind: 'Action', rule: '701.34', match: /\bproliferate/i, text: 'Choose any permanents and players that have counters. Each gets one more of every kind it already has.' },
  { name: 'Regenerate', kind: 'Action', rule: '701.19', match: /\bregenerated?\b/i, text: 'The next time this creature would be destroyed this turn, instead tap it, remove its damage and take it out of combat.' },
  { name: 'Sacrifice', kind: 'Action', rule: '701.21', match: /\bsacrifice/i, text: 'Put your own permanent into the graveyard. This isn’t destroying, so indestructible doesn’t help. You can only sacrifice what you control.' },
  { name: 'Scry', kind: 'Action', rule: '701.22', match: /\bscry\b/i, text: 'Look at that many cards from the top of your library. Put any of them on the bottom and the rest back on top, in any order.' },
  { name: 'Secret council', kind: 'Action', rule: '207.2c', match: /\bsecret council\b/i, text: 'Each player votes in secret, then the votes are revealed together. Write them down or use a hidden die.' },
  { name: 'Surveil', kind: 'Action', rule: '701.25', match: /\bsurveil\b/i, text: 'Look at that many cards from the top of your library. Put any of them in your graveyard and the rest back on top, in any order.' },
  { name: 'The Ring tempts you', kind: 'Action', rule: '701.54', match: /\bring tempts\b( you)?|\bring-bearer/i, text: 'Choose one of your creatures as your Ring-bearer. The Ring gains one ability each time, up to four. 1: it’s legendary and can’t be blocked by creatures with greater power. 2: when it attacks, draw a card, then discard a card. 3: a creature that blocks it is sacrificed at end of combat. 4: when it deals combat damage to a player, each opponent loses 3 life.' },
  { name: 'Vote', kind: 'Action', rule: '701.38', match: /\bvot(e|es|ed|ing)\b/i, text: 'Each player picks one of the options, starting with the player the card names. The card says what the votes do.', twoPlayer: 'You each have one vote, so disagreeing makes a tie. Check what the card does on a tie before you vote.' },
  { name: 'Will of the council', kind: 'Action', rule: '207.2c', match: /\bwill of the council\b/i, text: 'Each player votes, starting with you. The option with the most votes happens.', twoPlayer: 'If you disagree it’s a tie, and the card says which option wins a tie. That often lets you pick that option safely.' },

  // Things that show up on the table.
  { name: '+1/+1 counter', kind: 'Card or token', rule: '122', match: /\+1\/\+1 counter/i, text: 'A marker that permanently makes a creature one bigger in power and toughness. Use a die. It stays until the creature leaves.' },
  { name: 'Aura', kind: 'Card or token', rule: '303.4', match: /\baura\b/i, text: 'An enchantment attached to something. If that thing leaves, the Aura goes to the graveyard.' },
  { name: 'Clue', kind: 'Card or token', rule: '111.10', match: /\bclues?\b|\binvestigate/i, text: 'An artifact token. Pay {2} and sacrifice it to draw a card.' },
  { name: 'Food', kind: 'Card or token', rule: '111.10', match: /\bfoods?\b/i, text: 'An artifact token. Pay {2}, tap it and sacrifice it to gain 3 life.' },
  { name: 'Kindred', kind: 'Card or token', rule: '308', match: /\bkindred\b/i, text: 'A card type that lets a noncreature card have a creature type, so cards that care about that type can find it.' },
  { name: 'Monarch', kind: 'Card or token', rule: '726', match: /\bmonarch\b/i, text: 'A title that some cards give a player. Nobody has it until a card says “you become the monarch”. The monarch draws an extra card in their end step each turn. If your creature deals combat damage to the monarch, you take the title. Only one player has it at a time, so use a coin or other marker to show who.' },
  { name: 'Planeswalker', kind: 'Card or token', rule: '306', match: /\bplaneswalkers?\b/i, text: 'A permanent with loyalty counters. Once on each of your turns, in a main phase, use one of its abilities by adding or removing loyalty. It can be attacked, and it’s gone at 0 loyalty.' },
  { name: 'Saga', kind: 'Card or token', rule: '715', match: /\bsaga\b/i, text: 'An enchantment told in chapters. Put a lore counter on it when it enters and at the start of each of your first main phases, then do that chapter. Sacrifice it after the last one.' },
  { name: 'Stun counter', kind: 'Card or token', rule: '122.1d', match: /\bstun counter/i, text: 'When this permanent would untap, remove one stun counter instead. It stays tapped.' },
  { name: 'Token', kind: 'Card or token', rule: '111', match: /\btokens?\b/i, text: 'A permanent made by an effect, not a real card. It acts like any other permanent, but disappears once it leaves the battlefield.' },
  { name: 'Treasure', kind: 'Card or token', rule: '111.10', match: /\btreasures?\b/i, text: 'An artifact token. Tap it and sacrifice it for one mana of any color.' },
  { name: 'Vehicle', kind: 'Card or token', rule: '301.7', match: /\bvehicles?\b/i, text: 'An artifact that only becomes a creature when you crew it. When it does, summoning sickness applies to it too.' },
]

export interface ScopedTerm extends Term {
  /** Cards that use the term, by deck id. */
  usedBy: Record<string, string[]>
}

/** The terms these decks need, with the cards that use each one. */
export function glossaryFor(deckIds: string[]): ScopedTerm[] {
  return glossary
    .map((term) => {
      const usedBy: Record<string, string[]> = {}
      for (const id of deckIds) {
        const found = (deckCards[id] ?? []).filter((name) => term.match?.test(searchableText(name)))
        if (found.length) usedBy[id] = found
      }
      return { ...term, usedBy }
    })
    .filter((term) => !term.match || Object.keys(term.usedBy).length > 0)
    .sort((a, b) => sortKey(a.name).localeCompare(sortKey(b.name), 'en'))
}

const sortKey = (name: string) => name.replace(/^The /, '')

/** One term, with the cards in these decks that use it. Works even if none do. */
export function findTerm(name: string, deckIds: string[]): ScopedTerm | undefined {
  const term = glossary.find((t) => t.name === name)
  return glossaryFor(deckIds).find((t) => t.name === name) ?? (term && { ...term, usedBy: {} })
}

export type Piece = string | { term: string; words: string }

/**
 * Splits text so the first use of each glossary term can be a link.
 * Leaves out the terms in `skip`, and anything inside `ignore`, such as a card's own name.
 */
export function linkTerms(text: string, skip: string[] = [], ignore?: RegExp): Piece[] {
  // Blanked out rather than removed, so positions still line up with the text.
  const searchable = ignore ? text.replace(ignore, (part) => '_'.repeat(part.length)) : text
  const found = glossary.flatMap(({ name, match, link }) => {
    const hit = skip.includes(name) ? null : (match ?? link)?.exec(searchable)
    if (!hit) return []
    // Take the whole word, but not the extra ones a pattern needs, as in "counter target spell".
    const words = (hit[0] + /^\w*/.exec(searchable.slice(hit.index + hit[0].length))![0]).replace(/^(counter (?=target|that|it|up to)|gift (?=a)|double (?=the)).*/i, '$1').trimEnd()
    return [{ term: name, words, start: hit.index }]
  })
  const sameWord = (f: { term: string; words: string }) => Number(f.term.toLowerCase().startsWith(f.words.toLowerCase().slice(0, 4)))
  found.sort((a, b) => a.start - b.start || b.words.length - a.words.length || sameWord(b) - sameWord(a))
  const pieces: Piece[] = []
  let end = 0
  for (const { term, words, start } of found) {
    if (start < end) continue
    if (start > end) pieces.push(text.slice(end, start))
    pieces.push({ term, words })
    end = start + words.length
  }
  if (end < text.length) pieces.push(text.slice(end))
  return pieces
}

/** The parts of a card's text not to link: (reminders) and its own name. */
export const cardNoise = (name: string) => new RegExp(`\\([^)]*\\)|${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'g')

export function searchTerms(terms: ScopedTerm[], query: string): ScopedTerm[] {
  const q = query.trim().toLowerCase().replaceAll("'", '’')
  if (!q) return terms
  const rank = (term: ScopedTerm) => {
    const name = term.name.toLowerCase()
    if (name.startsWith(q)) return 0
    if (name.includes(q)) return 1
    if (term.covers?.some((word) => word.toLowerCase().includes(q))) return 2
    if (Object.values(term.usedBy).flat().some((card) => card.toLowerCase().replaceAll("'", '’').includes(q))) return 3
    return 4
  }
  return terms.map((term) => [rank(term), term] as const).filter(([r]) => r < 4).sort(([a], [b]) => a - b).map(([, term]) => term)
}

/** Keywords printed on our cards that no glossary entry explains. A test keeps this empty. */
export function unexplainedKeywords(): string[] {
  const known = new Set(glossary.flatMap((term) => [term.name, ...(term.covers ?? [])]))
  return [...new Set(Object.values(cards).flatMap((card) => card.keywords))].filter((word) => !known.has(word)).sort()
}
