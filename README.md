**Live → [hubarahman2001-lab.github.io/Xmas-games](https://hubarahman2001-lab.github.io/Xmas-games/)**

# Jingle Jam: Christmas Party Games

Five games for an office Christmas party of 20 to 50 people. Open a game on the big screen, and everyone else plays on their phone. No app, no sign-up.

## Brand

**Jingle Jam** is the name and logo across every game: a gold jingle bell with a red bow and holly, next to a chunky Lilita One wordmark. Each game keeps its own colours and style; the brand ties them together through:

- the home page logo
- the "A Jingle Jam game" line in every snow-globe intro
- the footer badge on every big screen and phone
- the bell icon on every browser tab, and tab titles like "Snowball Fight · Jingle Jam"
- the brand line and bell on every certificate

The code is in `shared/brand.js`.

## The games

- **Snowball Fight** (`snowball/`): Team Holly vs Team Frost, up to 50 phones. Pull back on your phone and let go to throw, and hold the arrows to move. A hit stuns the other player and scores a point for your team. Snow mounds in the middle block shots, then grow back. The round lasts 90 seconds.
- **Gift Grab** (`gift-grab/`): webcam hand tracking. Two players per 30-second turn move sacks with their hands to catch presents (+10), stars (+15), candy canes (+5) and gold presents (+50), and dodge the coal (-20). A leaderboard for the night is saved in the browser. If there is no camera, the mouse or touch moves the sacks.
- **Reindeer Race** (`reindeer/`): up to 50 phones in 4 teams (Dasher, Comet, Blitzen, Cupid). Everyone taps their phone as fast as they can, and each tap pushes their team's reindeer forward. Progress is shared fairly by team size, so a small team isn't at a disadvantage. A race takes about 20 seconds and ends on a podium plus the fastest fingers.
- **Cookie Rush** (`cookie/`): up to 50 phones in 3 teams (Gingerbread, Sugarplum, Peppermint). Each player gets one of 5 cookie shapes: Snowball, Star, Tree, Bell or Gingerbread. The oven on the big screen pops out a random shape, and only players holding that shape tap their phone. A tap under 0.8 seconds scores 3, under 1.5 seconds scores 2, and anything else in the window scores 1. Tapping the wrong shape, or a burnt cookie trap, costs the team 0.5. Points are averaged per shape-holder, so team size doesn't matter. First team to 15 wins.
- **Christmas Bingo** (`bingo/`): up to 50 phones. A Christmas gumball machine on the big screen tumbles and drops one of 36 hand-drawn characters at a time, including Santa, Rudolph, a snowman, a nutcracker, a polar bear, a snowy owl and a gingerbread man. Every phone has its own 5x5 card of 25 characters with no free square, and phones are not told what was drawn, so players have to watch the big screen. Players dab with Christmas stamps. The host checks every BINGO call, and a wrong call freezes that player for 15 seconds. First line wins round 1, then the full card. The big screen shows everything dropped so far and a "One away!" list. The host can pause or drop the next ball.

## Winner certificates

Every winner screen has a **Certificates** button. It makes certificates for the top players, which you can download as a PNG or print on landscape A4. Each one has the award, the player's name and score, a gold, silver or bronze seal, and the party date (the day it's made). The awards are:

- Snowball Fight: Snowball Sharpshooter
- Reindeer Race: Fastest Fingers
- Cookie Rush: Best Baker
- Gift Grab: Gift Grabber
- Bingo: Line Legend and Bingo Champion

The code is in `shared/cert.js`.

## How to play

1. Open the home page on the TV or laptop and pick a game.
2. For Snowball Fight, Reindeer Race, Cookie Rush and Bingo, phones scan the QR code or type the 5-letter code.
3. For Gift Grab, use a laptop with a webcam. Meeting-room TVs often block cameras, so plug the laptop into the TV.

## Music

Each game plays a public-domain carol, written as notes in the code and played by the browser's own sound synth, so no recordings are used: Jingle Bells (Snowball Fight), Carol of the Bells (Gift Grab), We Wish You a Merry Christmas (Reindeer Race), Silent Night (Cookie Rush). Bingo plays "Full House by the Tree", a song Huba made in Gemini (`shared/music/`, played by `KIT.MUSIC.file(name)`). The music speeds up in the last 10 seconds. The home page plays "Amber Lantern", a song Huba made in Gemini (`shared/music/amber-lantern.mp3`), looping from the first tap. There is a sound button in the corner.

The sound effects are real recorded-style sounds in `shared/sfx/` (11 small MP3s, 96 KB in all): a whoosh, snow crunch, thump, pop, coin chime, sparkle, error buzz, clock tick, rubber stamp, fanfare and shop-door jingle bells. If one has not loaded yet, the old synth sound plays instead.

## How it works

- Plain HTML, CSS and JavaScript, with no build step.
- The phones talk to the big screen through Firebase Realtime Database. This uses the same free project and room code as Phone Party (`shared/net.js`).
- All the art is drawn in code on a canvas: elves, snow forts, the frozen pond, the night village, the aurora, the sleigh and the presents.
- `shared/kit.js` holds the sound effects, the carol player and the QR join panel.
- `shared/lobby.js` is the waiting-lobby show on the big screen (Snowball, Reindeer, Cookie, Bingo): a big "players in" counter in the QR panel, Santa's sleigh flying across with each new name, a hanging sign that swaps between cracker jokes (punchline after a pause) and Christmas facts, and Amber Lantern playing from the first click. It all goes away when the game starts.

## Design resources used

- The motion rules from charles-ux-animation (in TOOLS.md): ease `cubic-bezier(.32,.72,0,1)`, quick press scale and short entrances.
- Fonts already licence-checked in Huba's repos (SIL OFL): Baloo 2 for Snowball Fight, Instrument Serif and Plus Jakarta Sans for Gift Grab, and Anton and Plus Jakarta Sans for Bingo, Lilita One (OFL, from Fontsource) for Reindeer Race, and Fredoka (OFL, from Fontsource) for Cookie Rush.
- `shared/vendor/qrcode.js`: qrcode-generator 1.4.4 by Kazuhiko Arase, MIT (the licence is in the file header). It is bundled, so the code shows even if outside sites are blocked.
- MediaPipe Tasks Vision hand landmarker (Apache-2.0), loaded from jsdelivr.
- Firebase JS SDK (Apache-2.0), on the free Spark plan.
- [earshot](https://github.com/Leonxlnx/earshot) (MIT) made every sound effect in `shared/sfx/` offline; its sounds are ours to use.
- uisfx (CC0) was checked; its sounds are interface sounds, so earshot's game sounds were used instead.
- No outside websites were opened for this build.

## Copyright

© 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. See LICENSE.
