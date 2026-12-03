import { jest } from "@jest/globals";
import Buret from "./Buret.js";
import Beaker from "./Beaker.js";
import Water from "./liquids/Water.js";
import SilverNitrate from "./liquids/SilverNitrate.js";

describe("Buret", () => {
  let buret;
  beforeEach(() => {
    jest.spyOn(Math, "random").mockReturnValue(0.5);
    buret = new Buret();
  });
  afterEach(() => jest.restoreAllMocks());

  describe("capacity and readings", () => {
    test("Should use a 50 mL default capacity and read 50 when empty", () => {
      expect(buret.capacity).toBe(50);
      expect(buret.getBuretReading()).toBe(50);
    });
    test("Should preserve a custom capacity", () => {
      const smallBuret = new Buret(25);
      smallBuret.addLiquid(10, SilverNitrate);
      expect(smallBuret.capacity).toBe(25);
      expect(smallBuret.getBuretReading()).toBe(15);
    });
    test("Should read zero when full and increase as liquid is released", () => {
      buret.fillCompletely(SilverNitrate);
      expect(buret.getBuretReading()).toBe(0);
      buret.releaseLiquid(2);
      expect(buret.getBuretReading()).toBeCloseTo(2);
    });
  });

  describe("releasing liquid", () => {
    test("Should release the default 0.1 mL without a connected beaker", () => {
      buret.addLiquid(5, SilverNitrate);
      buret.releaseLiquid();
      expect(buret.getCurrentLevel()).toBeCloseTo(4.9);
    });
    test("Should transfer the selected amount into the connected beaker", () => {
      const beaker = new Beaker();
      buret.addLiquid(5, SilverNitrate);
      buret.connectBeaker(beaker);
      buret.releaseLiquid(0.5);
      expect(buret.getCurrentLevel()).toBeCloseTo(4.5);
      expect(beaker.liquids.get(SilverNitrate)).toBeCloseTo(0.5);
      expect(buret.getCurrentLevel() + beaker.getCurrentLevel()).toBeCloseTo(5);
    });
    test.each([[0, 0.9], [0.5, 1], [0.9, 1.08]])(
      "Should apply the documented release variation at random value %s",
      (random, released) => {
        Math.random.mockReturnValue(random);
        buret.addLiquid(5, SilverNitrate);
        buret.releaseLiquid(1);
        expect(buret.getCurrentLevel()).toBeCloseTo(5 - released);
      }
    );
    test.each([0, -1])("Should release nothing for a nonpositive target of %s", (amount) => {
      const beaker = new Beaker();
      buret.addLiquid(5, SilverNitrate);
      buret.connectBeaker(beaker);
      buret.releaseLiquid(amount);
      expect(buret.getCurrentLevel()).toBe(5);
      expect(beaker.getCurrentLevel()).toBe(0);
    });
    test("Should transfer only the remaining liquid and stay empty on a repeated release", () => {
      const beaker = new Beaker();
      buret.addLiquid(0.2, SilverNitrate);
      buret.connectBeaker(beaker);
      buret.releaseLiquid(1);
      buret.releaseLiquid(1);
      expect(buret.getCurrentLevel()).toBe(0);
      expect(beaker.getCurrentLevel()).toBeCloseTo(0.2);
    });
    test("Should keep mixture proportions when dispensing", () => {
      const beaker = new Beaker();
      buret.addLiquid(2, SilverNitrate);
      buret.addLiquid(6, Water);
      buret.connectBeaker(beaker);
      buret.releaseLiquid(2);
      expect(beaker.liquids.get(SilverNitrate)).toBeCloseTo(0.5);
      expect(beaker.liquids.get(Water)).toBeCloseTo(1.5);
      expect(buret.getCurrentLevel()).toBeCloseTo(6);
    });
  });

  describe("beaker connections", () => {
    test("Should keep the first beaker until it is removed", () => {
      const first = new Beaker();
      const second = new Beaker();
      expect(buret.hasBeaker()).toBe(false);
      buret.connectBeaker(first);
      buret.connectBeaker(second);
      expect(buret.hasBeaker()).toBe(true);
      expect(buret.connectedBeaker).toBe(first);
      buret.removeBeaker();
      expect(buret.hasBeaker()).toBe(false);
      buret.connectBeaker(second);
      expect(buret.connectedBeaker).toBe(second);
    });
    test("Should stop transferring to a removed beaker", () => {
      const beaker = new Beaker();
      buret.addLiquid(5, SilverNitrate);
      buret.connectBeaker(beaker);
      buret.removeBeaker();
      buret.removeBeaker();
      buret.releaseLiquid(1);
      expect(beaker.getCurrentLevel()).toBe(0);
      expect(buret.getCurrentLevel()).toBe(4);
    });
  });
});
