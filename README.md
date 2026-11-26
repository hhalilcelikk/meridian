# Meridian

A survival game in a single HTML file. Pastel isometric islands in the spirit of Monument Valley and Child of Light, with a Don't Starve–style survival loop: gather, craft, cook, and keep the fire fed while the night unmakes the world around you.

**Play it:** https://hhalilcelikk.github.io/meridian/

## The story

The Meridian Isles kept time by a great sundial, the Gnomon. One night it struck thirteen, and Umbra, the Unmade Hour, slipped in. Its keepers split the Gnomon's flame into four Hour Flames and hid them across the isles. You are the last mapmaker. Find the flames, relight the Gnomon, and end the thirteenth hour.

## Controls

| Key | Action |
| --- | --- |
| WASD / arrows | Move |
| Click | Walk to something and act: chop, mine, pick, fish, attack, throw |
| Space | Act on the nearest thing |
| Shift | Dodge roll (nothing can hurt you mid-roll) |
| 1–0 | Hotbar slots; press again to eat, equip, hold or place |
| I / Tab | Inventory; crates open beside it |
| C | Crafting (stand near a workbench or forge for more) |
| G · J | Field guide · journal |
| M · Esc · H | Map (click it to drop pins) · pause · help |

## What's in it

- A five-chapter story with four Hour Flame quests, two elite fights and a final boss, eight Echo Stones to read and twelve milestones
- 40+ recipes across tools, weapons, armour, light, survival, building and refining, plus ten cookpot dishes
- Creatures to hunt by day and spirits that hunt you at night; at night no beast crosses into firelight
- Garden plots, fishing, snares, crates, sleeping, map pins
- Automatic saving in your browser, with a dawn checkpoint to rise from after a death

## Build

The game is plain JavaScript in `src/`, concatenated in filename order into `shell.html`. No dependencies; every shape and sound is generated in code.

```
python3 build.py    # writes index.html (published) and dist/index.html (used by the tests)
```

## Tests

`test/` holds headless Playwright scripts that drive the game in test mode (`?test=1`), for example:

```
python3 test/smoke.py test/t_full.py 1234
```
