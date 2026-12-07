import { describe, expect, it } from 'vitest';
import {
  FLIGHT_TIME,
  NECK_RADIUS,
  RINGS_PER_ROUND,
  ROWS,
  THROWER,
  bottleAt,
  createState,
  ringPosition,
  step,
  swayAt,
  toss,
} from './game';

/** Throws at the time the sway is zero, so the ring lands where it was aimed. */
function tossStraight(state: ReturnType<typeof createState>, x: number, y: number) {
  state.time = 0;
  return toss(state, x, y);
}

describe('ring toss', () => {
  it('starts with a full set of rings, no score and no ringed bottles', () => {
    const state = createState();
    expect(state.ringsLeft).toBe(RINGS_PER_ROUND);
    expect(state.score).toBe(0);
    expect(state.phase).toBe('playing');
    expect(state.bottles).toHaveLength(15);
    expect(state.bottles.every((b) => !b.ringed)).toBe(true);
  });

  it('uses one ring per toss', () => {
    const state = createState();
    expect(tossStraight(state, 400, 200)).toBe(true);
    expect(state.ringsLeft).toBe(RINGS_PER_ROUND - 1);
    expect(state.rings).toHaveLength(1);
  });

  it('cannot toss once the rings run out', () => {
    const state = createState();
    state.ringsLeft = 0;
    expect(toss(state, 400, 200)).toBe(false);
    expect(state.rings).toHaveLength(0);
  });

  it('pushes the ring off to the side by the sway', () => {
    const state = createState();
    state.time = 0.5;
    toss(state, 400, 200);
    expect(state.rings[0].toX).toBeCloseTo(400 + swayAt(0.5));
  });

  it('never throws backwards, even when aimed below the thrower', () => {
    const state = createState();
    tossStraight(state, 400, THROWER.y + 100);
    expect(state.rings[0].toY).toBeLessThan(THROWER.y);
  });

  it('scores a ring that lands on a bottle neck, once it lands', () => {
    const state = createState();
    const bottle = state.bottles[0];
    tossStraight(state, bottle.x + 5, bottle.y);
    step(state, FLIGHT_TIME / 2);
    expect(state.score).toBe(0);
    step(state, FLIGHT_TIME / 2);
    expect(state.score).toBe(bottle.points);
    expect(bottle.ringed).toBe(true);
    expect(state.rings).toHaveLength(0);
  });

  it('scores nothing for a ring that misses every neck', () => {
    const state = createState();
    tossStraight(state, 5, 460);
    step(state, FLIGHT_TIME);
    expect(state.score).toBe(0);
    expect(state.misses).toHaveLength(1);
  });

  it('scores a bottle only once', () => {
    const state = createState();
    const bottle = state.bottles[0];
    bottle.ringed = true;
    expect(bottleAt(state, bottle.x, bottle.y)).toBeUndefined();
  });

  it('catches a ring inside the neck radius and not outside it', () => {
    const state = createState();
    const bottle = state.bottles[0];
    expect(bottleAt(state, bottle.x + NECK_RADIUS, bottle.y)).toBe(bottle);
    expect(bottleAt(state, bottle.x + NECK_RADIUS + 1, bottle.y)).toBeUndefined();
  });

  it('scores bottles further back more', () => {
    const state = createState();
    const points = ROWS.map((row) => state.bottles.find((b) => b.y === row.y)!.points);
    expect(points).toEqual([30, 20, 10]);
    expect(ROWS[0].y).toBeLessThan(ROWS[2].y);
  });

  it('moves a ring from the thrower to where it lands', () => {
    const ring = { fromX: 400, fromY: 470, toX: 200, toY: 130, age: 0 };
    expect(ringPosition(ring)).toEqual({ x: 400, y: 470 });
    expect(ringPosition({ ...ring, age: FLIGHT_TIME })).toEqual({ x: 200, y: 130 });
  });

  it('ends the round when the rings run out and the last ring has landed', () => {
    const state = createState();
    state.ringsLeft = 1;
    tossStraight(state, 400, 200);
    step(state, FLIGHT_TIME / 2);
    expect(state.phase).toBe('playing');
    step(state, FLIGHT_TIME / 2);
    expect(state.phase).toBe('over');
  });

  it('cannot toss once the round is over', () => {
    const state = createState();
    state.phase = 'over';
    expect(toss(state, 400, 200)).toBe(false);
  });
});
