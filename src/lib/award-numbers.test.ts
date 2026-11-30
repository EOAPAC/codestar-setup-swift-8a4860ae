import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AWARD_NUMBERS, countAwardNumber } from "./award-numbers";

describe("Award statistics", () => {
  it("uses exactly three statistics", () => {
    assert.equal(AWARD_NUMBERS.length, 3);
  });
  it("uses 250 founders recognised", () => {
    assert.equal(AWARD_NUMBERS[1].value, 250);
  });
  it("uses 13 countries", () => {
    assert.equal(AWARD_NUMBERS[2].value, 13);
  });
  it("presents 389 awards with a trailing plus throughout the count-up", () => {
    const stat = AWARD_NUMBERS[0];
    assert.equal(stat.value, 389);
    assert.equal(`${countAwardNumber(stat.value, 0)}${stat.suffix}`, "0+");
    assert.equal(`${countAwardNumber(stat.value, 600)}${stat.suffix}`, "340+");
    assert.equal(`${countAwardNumber(stat.value, 1200)}${stat.suffix}`, "389+");
  });
  it("counts up over 1200ms with an ease-out curve and a stagger delay", () => {
    assert.equal(countAwardNumber(250, 0), 0);
    assert.equal(countAwardNumber(250, 600), 219);
    assert.equal(countAwardNumber(250, 1200), 250);
    assert.equal(countAwardNumber(389, 100, 240), 0);
    assert.equal(countAwardNumber(389, 1440, 240), 389);
  });
});