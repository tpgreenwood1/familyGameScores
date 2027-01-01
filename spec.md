Family Scorekeeper build spec
Jan 1, 2027 · @Tom
Overview
Build a phone-first web app that replaces paper score sheets for family games. Version 1 supports one game, Flip 7, with no database, no login and no server code.
A typical use: open the app, tap the Flip 7 tile, pick who is playing, and score round by round until there is a winner.
In version 1
• Home screen with a tile for each game
• Saved players that can be added, renamed and removed
• Flip 7 scoring with automatic totals and winner detection
• Undo and editing of earlier rounds
• Resume an unfinished game, and a history of finished ones
• Works offline and installs to the phone’s home screen
• Backup and restore as a file
Not in version 1: accounts, syncing between phones, other games, app store releases.
Screens and flow
The scoreboard is the centre of the app, and every change saves immediately so a locked phone loses nothing.
[widget]
Screen What it does
Home A tile per game, a “Resume game” card when one is unfinished, links to Players, History and Settings
Choose players Saved players as large chips, tapped in seat order; add a new one here; last line-up preselected; Start
Players Add, rename, pick a colour, remove
Scoreboard Players with totals and progress to 200, leader highlighted, round number, whose deal, round-by-round table, Undo
Round entry Large keypad, Bust and Flip 7 buttons, moves to the next player automatically; Save round when all are in
Winner Winner, final standings, Rematch and Home
History and settings Finished games; choose a theme; export and import a backup
• Rounds can be entered in any player order, and tapping a past score edits it.
• The deal starts with the first player chosen and moves along each round.
• Keep the screen awake during a game where the browser supports it.
• Big type, high contrast, three themes to choose from, and simple enough for children to use.
Flip 7 rules
The game ends after a complete round in which someone has reached 200, and the highest total wins. The first player past 200 does not necessarily win.
Rule App behaviour
Each player scores their cards at the end of a round Keypad entry of one number per player
A duplicate number card means bust “Bust” button records 0
Seven different number cards earns 15 extra points and ends the round “Flip 7” toggle adds 15; allowed for one player per round. Players who had not busted still score
x2 doubles the number cards only; +2 to +10 are added after Used by the optional card calculator
Target is 200 Check only once every player has a score for the round
Tie for highest at 200 or more Everyone plays another round
Round score: (sum of number cards × 2 if x2) + plus-modifiers + 15 if Flip 7.
Validation: whole numbers from 0 to 171. That maximum is 12 down to 6 doubled (126), all five plus-cards (30) and the bonus (15). The keypad value excludes the bonus, so it caps at 156.
Card calculator (optional, build last): tap the cards in front of a player (0–12, +2 to +10, x2) and the app works out the score, switching Flip 7 on at seven number cards.
Rule sources: publisher rules, publisher FAQ, Board Game Arena, Dized on ties.
Architecture and storage
Version 1 needs no database and no cloud storage: all data lives on the phone. Neon can be added when two phones need to share data. Vercel Blob and Cloudflare R2 are file stores, a poor fit for live scores.
Layer Choice
Framework Next.js (current stable, App Router), TypeScript strict
Build Static export (output: 'export')
Styling Tailwind CSS
Storage IndexedDB via Dexie, behind a repository interface
Offline Web app manifest and service worker
Tests Vitest for game logic, Playwright for the main flow
Hosting Vercel, deployed from GitHub
Rules for the coding agent, so the same build can become a native app
• No API routes, server actions, server rendering or middleware.
• No dynamic route segments for runtime data: use /match?id=…, not /match/[id].
• UI code never calls Dexie or browser storage directly, only the repository interface.
• Game logic is pure TypeScript with no React or Next.js imports.
• Fonts, icons and images are bundled, not loaded from a CDN.
Consequences of storing on the phone
• Each phone has its own players and history.
• Clearing browser data deletes them, and Safari can clear data for sites left unused. Ask for persistent storage, prompt people to add the app to the home screen, and offer export and import as a JSON file.
Hosting note: Vercel’s free Hobby plan is for non-commercial use. Selling the app would need a paid plan or another host.
Data model and game engine
Store what was entered each round and derive all totals from it, so editing an old round fixes everything after it.
type Player = {
id: string; name: string; colour: string;
createdAt: string; archivedAt?: string; // remove = archive, history keeps the name
};

type Match<Entry = unknown> = {
id: string; gameId: string; schemaVersion: number;
playerIds: string[]; // seating order
rounds: { entries: Record<string, Entry> }[];
draft?: Record<string, Entry>; // round being typed, not yet counted
createdAt: string; finishedAt?: string; winnerIds?: string[];
};

type Flip7Entry = { points: number; flip7: boolean; bust: boolean };

interface GameRules<Entry> {
id: string; name: string;
minPlayers: number; maxPlayers?: number;
validateRound(entries: Record<string, Entry>): string[];
scoreEntry(entry: Entry): number;
status(match: Match<Entry>):
| { finished: false; totals: Record<string, number> }
| { finished: true; totals: Record<string, number>; winnerIds: string[] };
}
Each game is a folder, games/<id>/, holding its rules, its round-entry component and its tests. A registry lists the games; the home screen and scoring screen read from it. Adding a game means adding a folder and one registry line.
Flip 7 allows 2 or more players in the app.
The repository interface covers players (list, save, archive), matches (list, get, save, delete) and backup (export, import). All methods are async, so a Neon-backed version can replace the local one later.
Edge cases
• A part-entered round is saved in draft and moves to rounds on Save round.
• Undo removes the last saved round and puts its scores back into draft.
• Editing a past round recalculates totals from all saved rounds. A finished game reopens if it no longer has a winner, and later rounds are never deleted.
• The line-up is fixed once a game starts.
• A player cannot have both Bust and Flip 7 in the same round.
• Import replaces all data on the phone, after a confirmation.
Path to iPhone and Android
Keep the same stack and wrap the static build with Capacitor when you want store apps. For a score keeper, a rewrite buys little.
Option What it takes Verdict
Installable web app (PWA) Nothing extra; add to home screen Use for version 1
Capacitor wrapper Xcode and Android Studio, native storage, some native features Recommended for the stores
React Native with Expo New UI; the TypeScript game logic carries over Only if the wrapper feels poor or native features become central
What the wrap involves later
• Swap the repository to native storage (SQLite or Capacitor Preferences).
• Move web data across with export and import: the native app cannot see the website’s storage.
• Add native touches: haptics, keep screen awake, share a result.
Store hurdles
• Apple rejects apps that are little more than a website in a wrapper (guideline 4.2). Offline use and native features help, but do not guarantee approval.
• Apple’s developer programme costs $99 a year; Google Play is a $25 one-off.
• A new personal Google Play account needs a closed test with 12 testers for 14 days before release.
• A public listing should use its own name and artwork, not the Flip 7 branding.
Build plan and acceptance criteria
Build in this order, with tests passing at each step.

1.  Project setup, static export, deploy to Vercel.
2.  Flip 7 rules and unit tests.
3.  Repository and player management.
4.  Home, player picker, scoring and winner screens.
5.  Undo, edit round, resume and history.
6.  Manifest, service worker, backup and restore.
7.  Card calculator, if wanted.
    Done when
    [ ] Players are still there after closing and reopening the app
    [ ] A game with saved players starts in three taps or fewer after choosing names
    [ ] Totals 205 and 212 after the same round make 212 the winner
    [ ] A tie at 200 or more starts another round for everyone
    [ ] Bust records 0; a second Flip 7 in one round is blocked
    [ ] Editing round 2 recalculates totals and the winner
    [ ] Closing mid-round and reopening keeps the scores already typed
    [ ] The installed app works in flight mode
    [ ] Export, clear data, then import restores players and history
    [ ] Usable one-handed on a 375 px wide screen, with tap targets of at least 44 px
