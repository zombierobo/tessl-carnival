# Ring Toss

Land rings on the necks of the bottles before you run out.

## How to play

- Fifteen bottles stand on three shelves at the back of the booth.
- Move the mouse to aim, and click to toss a ring. The ring lands where the
  yellow circle is when you click.
- Your hand sways from side to side, so the yellow circle drifts up to 40 px
  either side of the mouse. Time your toss.
- You have 8 rings. The round ends when you are out of rings and the last ring
  has landed.
- Click again on the game over screen to play another round.

## Scoring

A ring scores when it lands within 14 px of a bottle's neck. Bottles further
back score more:

| Shelf  | Points |
| ------ | ------ |
| Back   | 30     |
| Middle | 20     |
| Front  | 10     |

Each bottle scores once a round: a ring that lands on a bottle that already has
one scores nothing.

Your final score is saved to the carnival's score board when the round ends.

## Files

- `game.ts`: the game logic (`createState`, `toss`, `step`, `bottleAt`, `swayAt`)
  and the `ringToss` entry, the default export the midway finds.
- `game.test.ts`: tests for the game logic.
