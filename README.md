**Live → [hubarahman2001-lab.github.io/Xmas-games](https://hubarahman2001-lab.github.io/Xmas-games/)**

# Jingle Jam: Christmas Party Games

Five games for an office Christmas party of 20 to 50 people. Open a game on the big screen, and everyone else plays on their phone. No app, no sign-up.

## Party wrap-up (Fri 18 Dec 2026)
- Played at the office Christmas party: Cookie Rush and Reindeer Race in rounds with a combined result (from the `x-mas-2-games-with-consolidate-results` copy). Huba's verdict: "absolutely perfect".
- After the party, the round changes were brought back into this repo, and 5 Snowball Fight bugs were fixed (tested with 50 phones).
- 20 Dec check: the home page and all 5 games load with no errors at laptop (1366x768) and phone (390x844) size.
- Status: done. Goes into the portfolio once Huba confirms.

## Brand

**Jingle Jam** is the name and logo across every game: a gold jingle bell with a red bow and holly, next to a chunky Lilita One wordmark. Each game keeps its own colours and style; the brand ties them together through:

- the home page logo
- the "A Jingle Jam game" line in every snow-globe intro
- the footer badge on every big screen and phone
- the bell icon on every browser tab, and tab titles like "Snowball Fight · Jingle Jam"
- the brand line and bell on every certificate

The code is in `shared/brand.js`.

## The games

- **Snowball Fight** (`snowball/`): Team Holly vs Team Frost, up to 50 phones. Slide your thumb on the joystick to walk in any of 8 directions, and pull back on the big pad and let go to throw. Straight up the pad is straight at the other team, and the arrow shows where the snowball will go (a 75 degree wedge each side, with a little aim assist when an opponent is close to your line). The same controls work whether the phone is upright or sideways, with auto-rotate on or off. A hit stuns the other player and scores a point for your team. Snow mounds in the middle block shots, then grow back. The round lasts 90 seconds.
- **Gift Grab** (`gift-grab/`): webcam hand tracking. Two players per 30-second turn move sacks with their hands to catch presents (+10), stars (+15), candy canes (+5) and gold presents (+50), and dodge the coal (-20). A leaderboard for the night is saved in the browser. If there is no camera, the mouse or touch moves the sacks.
- **Reindeer Race** (`reindeer/`): up to 60 phones in 4 teams (Dasher, Comet, Blitzen, Cupid). Everyone taps their phone as fast as they can, and each tap pushes their team's reindeer forward. Progress is shared fairly by team size, so a small team isn't at a disadvantage. A race takes about 20 seconds and ends on a podium plus the fastest fingers. The finish line needs 150 taps per player, plus 6 more per 4 players in the room (60 players: 240 each), so a bigger party gets a longer race. Teams with more players need more taps in total. Each team's three best tappers (name and tap count) trail behind its sleigh. Play as many races as you like with the same teams (see Rounds below).
- **Cookie Rush** (`cookie/`): up to 60 phones in 3 teams (Gingerbread, Sugarplum, Peppermint). Each player gets one of 8 cookie shapes: Snowball, Star, Tree, Bell, Heart, Mitten, Present or Gingerbread. The oven on the big screen pops out a random shape, and only players holding that shape tap their phone. A tap under 0.8 seconds scores 3, under 1.5 seconds scores 2, and anything else in the window scores 1. Tapping the wrong shape, or a burnt cookie trap, costs the team 0.5. Points are averaged per shape-holder, so team size doesn't matter. Pick in the lobby: 3 rounds where the first team to 15 wins each round, or 1 big round to 50. A cookie stays out 2 seconds and a new one comes every 3.3 to 3.9 seconds. Every game has at least one burnt cookie, in a random round at a random moment, on top of a 15% chance for each cookie from the 4th on.
- **Christmas Bingo** (`bingo/`): up to 50 phones. A Christmas gumball machine on the big screen tumbles and drops one of 36 hand-drawn characters at a time, including Santa, Rudolph, a snowman, a nutcracker, a polar bear, a snowy owl and a gingerbread man. Every phone has its own 5x5 card of 25 characters with no free square. Phones are told each character the moment it is shown on the big screen, and a square can only be stamped once its character has dropped (tapping an uncalled one just shows "Not called yet!"). Players dab with Christmas stamps. The host checks every BINGO call, and a wrong call freezes that player for 15 seconds. First line wins round 1, then the full card. The big screen shows everything dropped so far and a "One away!" list. Balls come out on their own, one every 10 seconds, with a "Next ball in Ns" countdown on the big screen. The host can pause, or drop the next ball straight away.

## Rounds and the combined result (Cookie Rush and Reindeer Race)

1. **Cookie Rush:** in the lobby, pick **15 points, 3 rounds** or **50 points, 1 round**, then press Start baking. **Reindeer Race:** play as many rounds as you like.
2. After each round, the results card shows that round's winner and the running total, with **Bake round 2** / **Race round 2** (same teams, next round) and **End game**. After the last Cookie Rush round the button says **Final results**. Anyone who joins late goes into the smallest team.
3. **End game** shows the overall winner and a podium of the totals, a team table with each team's result in every round, a player table with what each person scored in every round and their total (it scrolls when there are many players), **Certificates** for the whole game (the Champion Team plus the top 3 players) and **New game**. Reindeer Race starts again from round 1 with the same players; Cookie Rush goes back to the lobby (same players and teams) so you can pick 3 rounds or 1 round again.
4. Every phone shows its team's overall place.

How the totals work:

- **Cookie Rush:** each team's round points are added up. Equal totals go to the team that won more rounds. A player's own points are 3, 2 or 1 for each tap on their shape, minus 0.5 for each wrong tap.
- **Reindeer Race:** each race gives points by place: 1st 4, 2nd 3, 3rd 2, 4th 1. Equal points go to the team with more wins, then to the team that covered more distance. A player's number is their taps.

## Pause, restart and exit

Every game has a round pause button next to the home button (or press **Esc** or **P**). It opens a menu:

- **Resume**: carries on exactly where it stopped. Timers, countdowns, the Cookie Rush oven bar and the Bingo ball timer all freeze, phones show a "Paused" cover, and taps are ignored.
- **Restart** (or **Play again** on the results screen): starts the round again from the countdown. Bingo deals new cards. Gift Grab restarts the same turn with the same players.
- **Exit to all games**: asks for a second tap so nobody leaves by accident.

**Remove a player** (Snowball Fight, Reindeer Race, Cookie Rush and Bingo) opens a list of everyone who has joined, with a Remove button next to each name. The phone is told, shows "You were removed", and cannot rejoin that room. Use it for duplicate or silly names; to let someone back in, they close the tab and scan the code again.

In a lobby the menu only shows Close, Remove a player and Exit. The code is in `shared/gamemenu.js` (`KIT.gameMenu`, `KIT.after`, `KIT.phonePause`).

## Screen stays awake

The big screen asks the browser not to sleep while a game is open (the four phone games in `shared/net.js`, Gift Grab through `KIT.keepAwake()` in `shared/gamemenu.js`). It needs https (GitHub Pages is) and can be refused by a laptop in battery-saver mode, so on the night also set the laptop's sleep to Never.

## Feedback fixes (after the first test)

- **Bigger text:** lobby player names, team names, the lines under them and the home page text are larger, sized to the screen width. Player name tags in Snowball Fight are bigger too.
- **How to play:** every game has a "? How to play" button in the lobby. It shows the steps in large type and a Back button returns to the waiting lobby. The same screen is in the pause menu.
- **Music:** the sound engine is woken up every second and on any tap, so music no longer needs a volume change to restart.
- **Cookie Rush shapes (fair):** every team holds exactly the same shapes, as many as the smallest team has players (up to 8), so a team with one extra person gets no extra chances. Every shape in play comes out once before any repeats. Every tap shows the player's name and points (+ or −) in their team colour on the oven, burnt cookie included. A burnt cookie never uses up a shape, and nobody can win before every shape in play has come out once. A mis-tap costs a team less per person when the team is bigger, so team size does not matter.
- **Who is reconnecting:** the big screen names the phones that dropped ("Ann and Bob are reconnecting...", or "Ann, Bob, Cy and 2 others..." for more). A phone that loses its connection dims and says "Reconnecting..." in big type, so the person knows to wait and keep the page open.
- **Certificates:** fixed the layout in Snowball Fight, Reindeer Race and Gift Grab (the page-wide canvas style was stretching them), and the 1st/2nd/3rd label now sits on a dark pill so it is easy to read.

## Snowball Fight fixes (18 Dec, after a 50-phone test)

- Snowballs still in the air when the time runs out no longer score after the winner is shown.
- Someone who joins during the 3-2-1 countdown can throw as soon as the round starts (before, they were stuck on "Wait for the start" for the whole round).
- A phone that reconnects on the results screen shows its team's real result (before, it always said "A draw!").
- The clock shows 90 during the countdown of every round, not 0 from the last one.
- With many players, the lobby names shrink to fit, so the Start the fight button stays on screen on a laptop (before, 50 names pushed it off a 1366x768 screen).
- The lobby line says "slide the joystick", which matches the phone.

## Winner certificates

Every winner screen has a **Certificates** button. It makes certificates for the top players, which you can download as a PNG or print on landscape A4. Each one has the award, the player's name and score, a gold, silver or bronze seal, and the party date (the day it's made). The awards are:

- Snowball Fight: Snowball Sharpshooter
- Reindeer Race: Champion Team, then Fastest Fingers, Silver Hooves and Bronze Hooves (most taps over the whole game)
- Cookie Rush: Champion Team, then Best Baker, Silver Spatula and Bronze Whisk (most points over the whole game)
- Gift Grab: Gift Grabber
- Bingo: Line Legend and Bingo Champion

The code is in `shared/cert.js`.

## How to play

1. Open the home page on the TV or laptop and pick a game.
2. For Snowball Fight, Reindeer Race, Cookie Rush and Bingo, phones scan the QR code or type the 5-letter code.
3. For Gift Grab, use a laptop with a webcam. Meeting-room TVs often block cameras, so plug the laptop into the TV.

## Music

Each game plays a public-domain carol, written as notes in the code and played by the browser's own sound synth, so no recordings are used: Jingle Bells (Snowball Fight), Carol of the Bells (Gift Grab), We Wish You a Merry Christmas (Reindeer Race), Silent Night (Cookie Rush). Bingo plays "Full House by the Tree" (`shared/music/`, played by `KIT.MUSIC.file(name)`). The music speeds up in the last 10 seconds. The home page plays "Amber Lantern" (`shared/music/amber-lantern.mp3`), looping from the first tap. There is a sound button in the corner.

The sound effects are real recorded-style sounds in `shared/sfx/` (11 small MP3s, 96 KB in all): a whoosh, snow crunch, thump, pop, coin chime, sparkle, error buzz, clock tick, rubber stamp, fanfare and shop-door jingle bells. If one has not loaded yet, the old synth sound plays instead.

## Staying connected

Phones drop off wifi all the time (screen locks, wifi blips). Firebase's "remove me when I disconnect" job runs once on the server and is not re-armed afterwards, which used to leave a phone that looked connected but was no longer in the game. Now (`shared/net.js`):

- Phone and big screen watch the connection and re-register themselves every time it comes back.
- The big screen keeps a dropped phone's place (team, card, marks, score) for 45 seconds. A phone that returns in that time carries on where it was; a phone that reloads the page also keeps its place.
- Both sides show a small banner: the phone says "No connection. Reconnecting..." (then "Back online"), and the big screen says "Connection lost" or "2 phones are reconnecting...".
- Phones ask the browser to keep the screen awake, and wake the connection when the tab comes back.
- A phone that is offline sends nothing (no old taps arrive late), and a dropped Snowball player stops walking.

## How it works

- Plain HTML, CSS and JavaScript, with no build step.
- The phones talk to the big screen through Firebase Realtime Database. This uses the same free project and room code as Phone Party (`shared/net.js`).
- All the art is drawn in code on a canvas: elves, snow forts, the frozen pond, the night village, the aurora, the sleigh and the presents.
- `shared/kit.js` holds the sound effects, the carol player and the QR join panel.
- `shared/gamemenu.js` is the pause / restart / exit menu (see above).
- `shared/lobby.js` is the waiting-lobby show on the big screen (Snowball, Reindeer, Cookie, Bingo): a big "players in" counter in the QR panel, Santa's sleigh flying across with each new name, a hanging sign that swaps between cracker jokes (punchline after a pause) and Christmas facts, and Amber Lantern playing from the first click. It all goes away when the game starts.

## Design resources used

- The motion rules from charles-ux-animation: ease `cubic-bezier(.32,.72,0,1)`, quick press scale and short entrances.
- Fonts already licence-checked in Huba's repos (SIL OFL): Baloo 2 for Snowball Fight, Instrument Serif and Plus Jakarta Sans for Gift Grab, and Anton and Plus Jakarta Sans for Bingo, Lilita One (OFL, from Fontsource) for Reindeer Race, and Fredoka (OFL, from Fontsource) for Cookie Rush.
- `shared/vendor/qrcode.js`: qrcode-generator 1.4.4 by Kazuhiko Arase, MIT (the licence is in the file header). It is bundled, so the code shows even if outside sites are blocked.
- MediaPipe Tasks Vision hand landmarker (Apache-2.0), loaded from jsdelivr.
- Firebase JS SDK (Apache-2.0), on the free Spark plan.
- [earshot](https://github.com/Leonxlnx/earshot) (MIT) made every sound effect in `shared/sfx/` offline; its sounds are ours to use.
- uisfx (CC0) was checked; its sounds are interface sounds, so earshot's game sounds were used instead.
- No outside websites were opened for this build.

## Copyright

© 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. See LICENSE.


## How the points work (the same text is in each game's How to play)

**Cookie Rush**
- A correct tap earns points by speed: 3 points within 0.8 seconds of the cookie appearing, 2 within 1.5 seconds, 1 after that (the cookie stays out 2 seconds).
- The team gets the average of the points of everyone holding that shape (people who did not tap count 0), not the total. So a bigger team gains nothing extra.
- A wrong tap or a burnt-cookie tap costs the team 0.5 per person, a little less in a team bigger than the smallest one, and at most 2 per round. Scores never go below 0.
- The team's change is rounded to one decimal. First to 15 (or 50 in the 1-round game) wins the round, but never before every shape in play has come out once.
- Every team holds the same shapes (as many as the smallest team has players, up to 8).

**Reindeer Race**
- Every tap moves the team's reindeer by 1 divided by (taps needed per player x players on the team).
- Taps needed per player = 150, plus 6 for every 4 players in the room (60 players: 240). The team size is fixed when the race starts.
- The first reindeer to the finish wins. Each team's three best tappers trail behind its sleigh.

- **How to play videos** (`video/cookie.mp4`, `video/reindeer.mp4`): a voice-over, very quiet music-box Silent Night underneath, and karaoke captions with a bouncing snowflake. Re-made on 17 Dec to match the new lobby, points and fair-shapes rules.

- How to play card on wide screens uses a painted Christmas frame picture (shared/img/xmas-frame.jpg) that Huba supplied; source and licence of the picture are not known, so check before sharing the project outside the office.
