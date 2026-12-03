import MultiFillableObject from "./MultiFillableObject.js";
import Water from "./liquids/Water.js";
import SodiumChloride from "./liquids/SodiumChloride.js";
import SilverNitrate from "./liquids/SilverNitrate.js";

describe("MultiFillableObject", () => {
  let container;
  beforeEach(() => { container = new MultiFillableObject(20); });

  function mixture() {
    container.addLiquid(12, Water);
    container.addLiquid(8, SodiumChloride);
  }

  describe("filling and emptying", () => {
    test("Should start empty with the supplied capacity", () => {
      expect(container.capacity).toBe(20);
      expect(container.getCurrentLevel()).toBe(0);
      expect(container.isFull()).toBe(false);
    });
    test("Should keep each container's contents independent", () => {
      container.addLiquid(4);
      expect(new MultiFillableObject(20).getCurrentLevel()).toBe(0);
    });
    test("Should add water by default and accumulate repeated additions", () => {
      container.addLiquid(3);
      container.addLiquid(5);
      expect(container.liquids.get(Water)).toBe(8);
      expect(container.getCurrentLevel()).toBe(8);
    });
    test("Should total different liquids without losing their identities", () => {
      mixture();
      expect(container.getCurrentLevel()).toBe(20);
      expect(container.liquids.get(Water)).toBe(12);
      expect(container.liquids.get(SodiumChloride)).toBe(8);
      expect(container.isFull()).toBe(true);
    });
    test("Should cap an addition at the remaining capacity", () => {
      container.addLiquid(17, SodiumChloride);
      container.addLiquid(10, Water);
      expect(container.liquids.get(SodiumChloride)).toBe(17);
      expect(container.liquids.get(Water)).toBe(3);
      expect(container.getCurrentLevel()).toBe(20);
    });
    test("Should not increase the level when already full", () => {
      container.fillCompletely();
      container.addLiquid(2);
      expect(container.getCurrentLevel()).toBe(20);
    });
    test("Should fill remaining space with water while preserving sample", () => {
      container.addLiquid(1, SodiumChloride);
      container.fillCompletely();
      expect(container.liquids.get(SodiumChloride)).toBe(1);
      expect(container.liquids.get(Water)).toBe(19);
    });
    test("Should support a chosen fill liquid", () => {
      container.fillCompletely(SilverNitrate);
      expect(container.liquids.get(SilverNitrate)).toBe(20);
      expect(container.liquids.has(Water)).toBe(false);
    });
    test("Should add a map of measured liquids without changing that map", () => {
      const amounts = new Map([[Water, 2], [SodiumChloride, 3]]);
      container.addLiquidMap(amounts);
      container.addLiquid(1, Water);
      expect(container.getCurrentLevel()).toBe(6);
      expect(amounts.get(Water)).toBe(2);
    });
    test("Should remove every liquid when emptied and allow reuse", () => {
      mixture();
      container.emptyCompletely();
      expect(container.liquids.size).toBe(0);
      expect(container.getCurrentLevel()).toBe(0);
      container.addLiquid(2, SilverNitrate);
      expect(container.liquids).toEqual(new Map([[SilverNitrate, 2]]));
    });
  });

  describe("removing liquid", () => {
    test("Should remove a mixed aliquot while preserving the concentration", () => {
      mixture();
      const removed = container.removeLiquid(5);
      expect(removed.get(Water)).toBeCloseTo(3);
      expect(removed.get(SodiumChloride)).toBeCloseTo(2);
      expect(container.liquids.get(Water)).toBeCloseTo(9);
      expect(container.liquids.get(SodiumChloride)).toBeCloseTo(6);
      expect(container.getCurrentLevel()).toBeCloseTo(15);
    });
    test.each([20, 25])("Should drain only the available liquid when requesting %s mL", (amount) => {
      mixture();
      expect(container.removeLiquid(amount)).toEqual(new Map([[Water, 12], [SodiumChloride, 8]]));
      expect(container.getCurrentLevel()).toBe(0);
    });
    test("Should return an empty map when removing from an empty container", () => {
      expect(container.removeLiquid(5)).toEqual(new Map());
      expect(container.getCurrentLevel()).toBe(0);
    });
    test("Should leave the mixture unchanged for a zero-volume removal", () => {
      mixture();
      expect(container.removeLiquid(0)).toEqual(new Map());
      expect(container.getCurrentLevel()).toBe(20);
    });
    test("Should remove a selected liquid without removing other liquids", () => {
      mixture();
      expect(container.removeLiquid(3, SodiumChloride)).toEqual(new Map([[SodiumChloride, 3]]));
      expect(container.liquids.get(SodiumChloride)).toBe(5);
      expect(container.liquids.get(Water)).toBe(12);
    });
    test.each([8, 15])("Should remove the selected liquid completely when requesting %s mL", (amount) => {
      mixture();
      expect(container.removeLiquid(amount, SodiumChloride)).toEqual(new Map([[SodiumChloride, 8]]));
      expect(container.liquids.has(SodiumChloride)).toBe(false);
      expect(container.getCurrentLevel()).toBe(12);
    });
    test("Should leave the mixture unchanged if the selected liquid is absent", () => {
      mixture();
      expect(container.removeLiquid(2, SilverNitrate)).toEqual(new Map());
      expect(container.getCurrentLevel()).toBe(20);
    });
  });

  describe("transferring liquid", () => {
    test("Should conserve volume and mixture proportions in a transfer", () => {
      mixture();
      const receiver = new MultiFillableObject(20);
      receiver.addLiquid(1, Water);
      container.transferLiquid(receiver, 5);
      expect(container.getCurrentLevel()).toBeCloseTo(15);
      expect(receiver.getCurrentLevel()).toBeCloseTo(6);
      expect(receiver.liquids.get(Water)).toBeCloseTo(4);
      expect(receiver.liquids.get(SodiumChloride)).toBeCloseTo(2);
      expect(container.getCurrentLevel() + receiver.getCurrentLevel()).toBeCloseTo(21);
    });
    test("Should transfer only available volume when the source is nearly empty", () => {
      container.addLiquid(2, SodiumChloride);
      const receiver = new MultiFillableObject(20);
      container.transferLiquid(receiver, 10);
      expect(container.getCurrentLevel()).toBe(0);
      expect(receiver.liquids.get(SodiumChloride)).toBe(2);
    });
    test("Should transfer just the selected liquid when requested", () => {
      mixture();
      const receiver = new MultiFillableObject(20);
      container.transferLiquid(receiver, 2, SodiumChloride);
      expect(receiver.liquids).toEqual(new Map([[SodiumChloride, 2]]));
      expect(container.liquids.get(Water)).toBe(12);
      expect(container.liquids.get(SodiumChloride)).toBe(6);
    });
  });
});
