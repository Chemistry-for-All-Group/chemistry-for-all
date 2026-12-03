import SerologicalPipet from "./SerologicalPipet.js";
import Beaker from "./Beaker.js";
import Water from "./liquids/Water.js";
import SodiumChloride from "./liquids/SodiumChloride.js";

describe("SerologicalPipet", () => {
  let pipet;
  beforeEach(() => { pipet = new SerologicalPipet(); });

  test("Should start empty with a 2 mL capacity", () => {
    expect(pipet.capacity).toBe(2);
    expect(pipet.getCurrentLevel()).toBe(0);
    expect(pipet.hasMultiFillableObject()).toBe(false);
  });
  test("Should preserve a custom capacity", () => {
    const largePipet = new SerologicalPipet(5);
    largePipet.fillCompletely();
    expect(largePipet.capacity).toBe(5);
    expect(largePipet.getCurrentLevel()).toBe(5);
  });

  describe("connections", () => {
    test("Should retain the first container until it is removed", () => {
      const first = new Beaker();
      const second = new Beaker();
      pipet.connectMultiFillableObject(first);
      pipet.connectMultiFillableObject(second);
      expect(pipet.hasMultiFillableObject()).toBe(true);
      expect(pipet.connectedMultiFillableObject).toBe(first);
      pipet.removeMultiFillableObject();
      pipet.removeMultiFillableObject();
      expect(pipet.hasMultiFillableObject()).toBe(false);
      pipet.connectMultiFillableObject(second);
      expect(pipet.connectedMultiFillableObject).toBe(second);
    });
  });

  describe("extracting liquid", () => {
    test("Should do nothing without a source container", () => {
      pipet.extractLiquid(1);
      expect(pipet.getCurrentLevel()).toBe(0);
    });
    test("Should move the requested sample volume from source to pipet", () => {
      const source = new Beaker();
      source.addLiquid(5, SodiumChloride);
      pipet.connectMultiFillableObject(source);
      pipet.extractLiquid(1);
      expect(pipet.liquids.get(SodiumChloride)).toBeCloseTo(1);
      expect(source.liquids.get(SodiumChloride)).toBeCloseTo(4);
      expect(source.getCurrentLevel() + pipet.getCurrentLevel()).toBeCloseTo(5);
    });
    test("Should extract only the liquid available in the source", () => {
      const source = new Beaker();
      source.addLiquid(0.5, Water);
      pipet.connectMultiFillableObject(source);
      pipet.extractLiquid(1);
      pipet.extractLiquid(1);
      expect(source.getCurrentLevel()).toBe(0);
      expect(pipet.getCurrentLevel()).toBeCloseTo(0.5);
    });
    test("Should preserve a diluted sample's proportions", () => {
      const source = new Beaker();
      source.addLiquid(1, SodiumChloride);
      source.addLiquid(9, Water);
      pipet.connectMultiFillableObject(source);
      pipet.extractLiquid(1);
      expect(pipet.liquids.get(SodiumChloride)).toBeCloseTo(0.1);
      expect(pipet.liquids.get(Water)).toBeCloseTo(0.9);
      expect(source.getCurrentLevel()).toBeCloseTo(9);
    });
  });

  describe("releasing liquid", () => {
    test("Should transfer a sample to a different container after changing connections", () => {
      const source = new Beaker();
      const target = new Beaker();
      source.addLiquid(5, SodiumChloride);
      pipet.connectMultiFillableObject(source);
      pipet.extractLiquid(1);
      pipet.removeMultiFillableObject();
      pipet.connectMultiFillableObject(target);
      pipet.releaseLiquid(0.4);
      expect(pipet.getCurrentLevel()).toBeCloseTo(0.6);
      expect(target.liquids.get(SodiumChloride)).toBeCloseTo(0.4);
      expect(source.getCurrentLevel()).toBeCloseTo(4);
    });
    test("Should release liquid to the bench when disconnected", () => {
      pipet.addLiquid(1, Water);
      pipet.releaseLiquid(0.25);
      expect(pipet.getCurrentLevel()).toBeCloseTo(0.75);
    });
    test("Should transfer only its remaining contents when asked for more", () => {
      const target = new Beaker();
      pipet.addLiquid(0.5, Water);
      pipet.connectMultiFillableObject(target);
      pipet.releaseLiquid(2);
      pipet.releaseLiquid(2);
      expect(pipet.getCurrentLevel()).toBe(0);
      expect(target.getCurrentLevel()).toBeCloseTo(0.5);
    });
    test("Should leave source and destination unchanged for a zero release", () => {
      const target = new Beaker();
      pipet.addLiquid(1, Water);
      pipet.connectMultiFillableObject(target);
      pipet.releaseLiquid(0);
      expect(pipet.getCurrentLevel()).toBe(1);
      expect(target.getCurrentLevel()).toBe(0);
    });
  });
});
