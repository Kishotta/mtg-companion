/** Advice for each deck. [[Term]] links to the glossary and <<Card>> to a card. A test checks both. */
export interface DeckGuide {
  win: string
  plan: string[]
  hand: string
  cards: { name: string; why: string }[]
  keywords: string[]
  careful: string
  /** Cards for "How to read a card": the commander, a one-time spell, and something that stays. */
  samples: [string, string, string]
}

export const guides: Record<string, DeckGuide> = {
  angels: {
    win: 'Build a team of [[Flying|flying]] Angels and attack over the top.',
    plan: [
      'Cast Giada on turn two if you can. She can tap for mana towards your next Angel, and makes every later Angel arrive bigger.',
      'Then add an Angel each turn. The more you have, the bigger the next one gets.',
      'Attack when your opponent can’t block flying. [[Vigilance]] lets a creature attack and still be ready to block.',
    ],
    hand: 'Three or four lands, and something to cast by turn three. Giada is always waiting in the command zone, so you don’t need a perfect start.',
    cards: [
      { name: 'Lyra Dawnbringer', why: 'Makes your other Angels bigger, and they gain you life when they hit.' },
      { name: 'Righteous Valkyrie', why: 'Gains life with each new Angel. Get far enough ahead and your whole team grows.' },
      { name: 'Bishop of Wings', why: 'Four life for every Angel, and a good early blocker.' },
      { name: 'Starnheim Aspirant', why: 'Makes your Angels cost two less.' },
      { name: 'Swords to Plowshares', why: 'Gets rid of almost any creature for one mana. Save it for a scary one.' },
    ],
    keywords: ['Flying', 'Vigilance', 'Lifelink', '+1/+1 counter', 'Investigate'],
    careful: '<<Day of Judgment>> and <<Cleansing Nova>> can destroy your own creatures too. Keep them for when you’re losing.',
    samples: ['Giada, Font of Hope', 'Swords to Plowshares', 'Always Watching'],
  },
  dragons: {
    win: 'Get lots of mana, then land huge [[Flying|flying]] Dragons that hit hard.',
    plan: [
      'Spend the first few turns on lands, mana artifacts and creatures that make Dragons cheaper.',
      'Cast Lathliss when you reach six mana. After that, each Dragon card you play brings a free 5/5 Dragon with it.',
      'Attack in the air. With spare mana, Lathliss can give all your Dragons extra power for the turn.',
    ],
    hand: 'Three or four lands, plus something cheap that makes mana or lowers costs. A hand of only big Dragons is too slow, so redraw it.',
    cards: [
      { name: 'Dragonspeaker Shaman', why: 'Dragons cost two less. One of your best early plays.' },
      { name: 'Scourge of Valkas', why: 'Every Dragon that arrives deals damage, and more of it the more Dragons you have.' },
      { name: 'Dragon Tempest', why: 'The same damage for only two mana, and your fliers can attack right away.' },
      { name: 'Crucible of Fire', why: 'All your Dragons get three bigger.' },
      { name: 'Utvara Hellkite', why: 'Makes a 6/6 Dragon for each Dragon you attack with. It ends games.' },
    ],
    keywords: ['Flying', 'Haste', 'Treasure', 'Token', '+1/+1 counter'],
    careful: 'Your start is slow, so expect to lose some life early. <<Blasphemous Act>> and <<Chain Reaction>> also hit your own creatures.',
    samples: ['Lathliss, Dragon Queen', 'Lightning Bolt', "Dragon's Hoard"],
  },
  dinosaurs: {
    win: 'Play bigger creatures than your opponent, and [[Trample|trample]] over whatever blocks.',
    plan: [
      'Start with small creatures that tap for mana, such as <<Llanowar Elves>>.',
      'Then play the biggest creature you can each turn. Many of your cards reward you for having power 4 or more.',
      'Ghalta costs less for all the power you have. With 10 power on your side, a first cast costs just {G}{G}.',
    ],
    hand: 'Three or four lands, and ideally a one- or two-mana creature that makes mana.',
    cards: [
      { name: 'Goreclaw, Terror of Qal Sisma', why: 'Big creatures cost two less, Ghalta included.' },
      { name: "Garruk's Uprising", why: 'Your whole team tramples, and big creatures draw you cards.' },
      { name: 'Elemental Bond', why: 'Draws a card for most of the creatures you play.' },
      { name: 'Overwhelming Stampede', why: 'Often wins the game on the spot. Cast it before you attack.' },
      { name: 'Whiptongue Hydra', why: 'Destroys every flying creature. Your answer to Angels and Dragons.' },
    ],
    keywords: ['Trample', 'Reach', 'Hexproof', 'Ferocious', 'Fight'],
    careful: 'You have few creatures that can block [[Flying|flying]], so save removal like <<Beast Within>> for the worst flier. Whiptongue Hydra destroys your own fliers too.',
    samples: ['Ghalta, Primal Hunger', 'Beast Within', 'Elemental Bond'],
  },
  engineering: {
    win: 'Cast lots of artifacts, build a swarm of small [[Flying|flying]] Thopters, then make them bigger.',
    plan: [
      'Cast Sai on turn three, before your other artifacts if you can. Every artifact you cast afterwards makes a Thopter.',
      'Cheap artifacts are good here, because even a small one brings a Thopter.',
      'Cards that count artifacts or strengthen artifact creatures turn the swarm into a threat.',
    ],
    hand: 'Three or four lands and a couple of cheap artifacts.',
    cards: [
      { name: 'Foundry Inspector', why: 'Your artifacts cost one less.' },
      { name: 'Vedalken Archmage', why: 'Draws a card for every artifact you cast.' },
      { name: 'Thopter Spy Network', why: 'A free Thopter on each of your turns, and cards when they hit.' },
      { name: 'Chief of the Foundry', why: 'Makes your other artifact creatures bigger, Thopters included.' },
      { name: 'Counterspell', why: 'Stops any spell. Leave two blue mana unspent on your opponent’s turn.' },
    ],
    keywords: ['Flying', 'Affinity', 'Counter (a spell)', 'Token', 'Crew'],
    careful: "<<Nevinyrral's Disk>> destroys your own artifacts and creatures as well. Use it only when you’re behind.",
    samples: ['Sai, Master Thopterist', 'Counterspell', 'Mind Stone'],
  },
  ranks: {
    win: 'Fill the table with Zombies, and get value every time one dies.',
    plan: [
      'Play cheap Zombies early. Don’t worry about losing them, because many come back or leave something behind.',
      'Cast Gisa around turn five. She can [[Sacrifice|sacrifice]] another creature to make as many Zombies as its power.',
      'Add cards that make all your Zombies bigger, then attack with everything.',
    ],
    hand: 'Three or four lands and a Zombie or two you can cast by turn three.',
    cards: [
      { name: 'Gravecrawler', why: 'Keeps coming back from your graveyard, so it’s easy to sacrifice again and again.' },
      { name: 'Headless Rider', why: 'Your nontoken Zombies leave a new Zombie when they die.' },
      { name: 'Cemetery Reaper', why: 'Makes your other Zombies bigger, and can make more.' },
      { name: 'Gray Merchant of Asphodel', why: 'Takes life from your opponent and gives it to you, often a lot.' },
      { name: 'Grave Titan', why: 'Brings two Zombies when it arrives, and two more each time it attacks.' },
    ],
    keywords: ['Sacrifice', 'Token', 'Deathtouch', 'Menace', 'Mill'],
    careful: 'Many of your cards cost you life to draw more. Watch your total, especially with <<Graveborn Muse>>, which you can’t turn off.',
    samples: ['Ghoulcaller Gisa', 'Go for the Throat', 'Phyrexian Arena'],
  },
  elves: {
    win: 'Fill the table with Elves, then make them all huge for one big attack.',
    plan: [
      'Start with Elves that make mana or find lands.',
      'Try to play another Elf before combat each turn once Galadriel is out. That sets off her [[Vote|vote]].',
      'Vote for guidance if you want a card. With two players you’re sure to get it, because a tie counts as guidance.',
    ],
    hand: 'Three or four lands, with an Elf or a card that finds lands to play by turn two.',
    cards: [
      { name: 'Elvish Archdruid', why: 'Bigger Elves, and a mana for every Elf you have.' },
      { name: 'Elvish Warmaster', why: 'Makes extra Elves, and can strengthen them all late in the game.' },
      { name: 'Arwen, Weaver of Hope', why: 'Every creature after her arrives bigger.' },
      { name: 'Overwhelming Stampede', why: 'Turns a table of small Elves into a winning attack.' },
      { name: 'Heroic Intervention', why: 'Saves your whole team from being destroyed.' },
    ],
    keywords: ['Vote', 'Scry', 'The Ring tempts you', '+1/+1 counter', 'Token'],
    careful: 'Your Elves are small, so one card that damages everything can wipe them out. Don’t play your whole hand if you’re already winning.',
    samples: ['Galadriel, Elven-Queen', 'Rampant Growth', 'Lightning Greaves'],
  },
  mordor: {
    win: 'Use spells to grow an Orc Army, and bring powerful creatures back from graveyards.',
    plan: [
      'Early on, make mana and use cheap spells to find what you need.',
      'Don’t wait for Sauron. He costs eight, so the rest of your deck has to carry the first half of the game.',
      'Casting Sauron makes a big [[Amass|Army]], [[Mill|mills]] five cards, then returns a creature from your graveyard.',
    ],
    hand: 'Three or four lands that make different colors, and something to cast by turn three.',
    cards: [
      { name: 'Saruman, the White Hand', why: 'Every spell that isn’t a creature grows your Army.' },
      { name: 'Reanimate', why: 'One mana for the best creature in either graveyard. It costs you life.' },
      { name: 'Siege-Gang Commander', why: 'Four creatures in one card, and the Goblins can be thrown for damage.' },
      { name: 'Guttersnipe', why: 'Two damage every time you cast an instant or sorcery.' },
      { name: 'Inferno Titan', why: 'Deals 3 damage when it arrives and each time it attacks.' },
    ],
    keywords: ['Amass', 'Mill', 'The Ring tempts you', 'Flashback', 'Ward'],
    careful: 'You need three colors of mana, so keep lands that make the ones you’re missing. <<Languish>> and <<Blasphemous Act>> hit your own creatures too.',
    samples: ['Sauron, Lord of the Rings', 'Feed the Swarm', 'Relic of Sauron'],
  },
}
