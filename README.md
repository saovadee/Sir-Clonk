# Sir Clonk: The Lunch Road

Created by **Adisorn Saovadee**

**[Play the game](https://saovadee.github.io/Sir-Clonk/)** in your browser, on a computer or a phone.

![Sir Clonk in the arena with Bruno Bullhorn, The Triplets, Count Clank and Boomsley](docs/screenshot.jpg)

Somebody stole lunch. Sir Clonk, a very small knight with a very big moustache, walks the Lunch Road to get it back.

A cute brawler in the spirit of the arcade games of the 80s. It runs in the browser, on a computer or a phone, with nothing to install.

## What is in it

- Four stages, each with its own boss: the forest, the night forest, the cavern and the castle of cakes
- **The Last Stand**, a survival mode where enemies and bosses arrive at random and a big clock counts how long you last. It follows the Queen, and beating her also puts it on the menu
- 15 kinds of enemies and 4 bosses, all with their own attacks and weak spots
- Combos, rolls, and four spells paid for with gold coins: thunder, tornado, ghost army and dragon fire
- Splinter the wooden horse, who comes back for 15 seconds once you find his four wheels
- A lance and a big mace, hidden in some of the chests and dropped by enemies in survival mode: 30 seconds of stronger hits
- Its own music and sound effects

Sir Clonk can take four hits. Only food brings his health back. You get three continues for the whole game, and none in survival mode.

## Controls

| | Keyboard |
|---|---|
| Walk | Arrows or WASD |
| Run | Shift |
| Attack | Space (three times for a combo) |
| Roll | X (attack during a roll to spin; the middle of a roll dodges one hit) |
| Magic | C |
| Pause | P |

A gamepad works too. On a phone, slide your left thumb to walk and use the buttons on the right.

## Run it on your own computer

Download the files, open a terminal in the folder and start a small web server:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## How it is made

Plain HTML, CSS and JavaScript on a canvas, with no game engine and no libraries. The characters were drawn in code and packed into sprite sheets.
