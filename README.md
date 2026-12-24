# MTG Companion

A phone app for learning two-player Commander. Lay the phone flat between you:

- **Turn guide:** the middle walks through each step of the turn and says what to
  do. It turns to face whoever has to act, including the defender for blocks. It
  also lists cards in the decks that do something in that step.
  Each player can pick the full guide or a short one.
- **Deck guides:** how each deck wins, a good first hand and cards to look forward
  to, plus real cards explained piece by piece.
- **Life:** each side has its own life counter, commander damage and commander tax.
- **Glossary:** only the keywords the two chosen decks use, in plain English, with
  the cards that use them and notes where two players changes things.
  Terms in card text and explanations link to each other, so you can follow them
  like a wiki.
- **Setup:** names, decks, starting life and who goes first.

It's a static site with no server or accounts. The game is saved on the phone, so
a reload or a lost connection doesn't lose it. After the first visit it works
offline. Offline use and keeping the screen on both need HTTPS.

For the best fit, add it to the home screen: it then opens without the browser's bars.
In a browser tab, a game goes full screen by itself where the phone allows it (not on
iPhones). **Menu** turns that on and off.

## Developing

```
npm install
npm run dev      # add -- --host to open it from a phone on the same network
npm test
npm run build
```

| Path | What's there |
|---|---|
| `src/data/library.ts` | The decks we own |
| `src/data/cards.json` | Cards in those decks. Generated, don't edit |
| `src/data/glossary.ts` | Keyword explanations, and how to find each one on a card |
| `src/data/guides.ts` | How to play each deck, and its example cards |
| `src/data/reading.ts` | Explains the parts of a card |
| `src/game/steps.ts` | The turn steps, with full and short instructions |
| `src/game/game.ts` | Game state and rules, without any UI |

### Adding a deck

1. Find its `fileName` in [MTGJSON's deck list](https://mtgjson.com/api/v5/DeckList.json).
2. Add it to `src/data/library.ts` and run `npm run data`.
3. Add art for behind the life total as `public/art/<id>.webp`, about 900 x 430.
4. Write its guide in `src/data/guides.ts`.
5. Run `npm test`. It fails with a list of any keywords the glossary is missing.
   Add those to `src/data/glossary.ts`.

## Releasing

Push a version tag. GitHub Actions tests it and publishes
`ghcr.io/kishotta/mtg-companion:<version>`:

```
git tag v1.0.0 && git push origin v1.0.0
```

## Hosting

The container listens on 8080 as a non-root user, and needs no volumes, secrets or
environment variables. For `hosts/reclinr/mtg-companion/compose.yaml` in the
homelab repo:

```yaml
name: mtg-companion

services:
    mtg-companion:
        image: ghcr.io/kishotta/mtg-companion:1.0.0
        container_name: mtg-companion
        restart: unless-stopped
        read_only: true
        tmpfs:
            - /tmp
        cap_drop:
            - ALL
        security_opt:
            - no-new-privileges:true
        networks:
            - tunnel # reached by cloudflared as http://mtg-companion:8080

networks:
    tunnel:
        external: true # created by the cloudflared stack
```

## Credits

Card data from [MTGJSON](https://mtgjson.com). Card images load from
[Scryfall](https://scryfall.com) when first shown, and are then kept on the phone.
Scryfall asks that artists are credited, and that its images aren't tinted, blurred,
stretched or covered.

The faint art behind the life totals (`public/art`) is tinted, so it doesn't come from
Scryfall. It's cropped from images Wizards publishes: the deck boxes in the
[Foundations Commander decklists](https://magic.wizards.com/en/news/announcements/foundations-commander-decklists)
and the commander cards in the
[Tales of Middle-earth Commander decklists](https://magic.wizards.com/en/news/announcements/the-lord-of-the-rings-tales-of-middle-earth-commander-decklists). Rules checked against the
Comprehensive Rules of November 6, 2026.

MTG Companion is unofficial Fan Content permitted under the Fan Content Policy. Not
approved/endorsed by Wizards. Portions of the materials used are property of Wizards
of the Coast. ©Wizards of the Coast LLC.
