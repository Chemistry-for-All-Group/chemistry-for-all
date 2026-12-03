import Beaker from "./Beaker.js";
import SodiumChloride from "./liquids/SodiumChloride.js";
import SilverNitrate from "./liquids/SilverNitrate.js";
import MarchSample from "./liquids/MarchSample.js";
import AprilSample from "./liquids/AprilSample.js";
import Water from "./liquids/Water.js";

describe("Beaker", () => {
  let beaker;
  beforeEach(() => { beaker = new Beaker(); });

  describe("containers and supported reactions", () => {
    test("Should support both experiment and waste capacities", () => {
      expect(beaker.capacity).toBe(50);
      const waste = new Beaker(600);
      waste.addLiquid(100);
      expect(waste.getCurrentLevel()).toBe(100);
    });
    test.each([SodiumChloride, MarchSample, AprilSample])(
      "Should recognize %p as a chloride sample", (sample) => {
        beaker.addLiquid(1, sample);
        expect(beaker.solveForReactants()).toEqual({
          titrand: sample, titrant: SilverNitrate, result: "AgCl",
        });
      }
    );
    test("Should not identify a chloride reaction in an empty beaker or distilled water", () => {
      expect(beaker.solveForReactants()).toBeUndefined();
      beaker.addLiquid(10, Water);
      expect(beaker.solveForReactants()).toBeUndefined();
    });
    test("Should not identify silver nitrate alone as a chloride sample", () => {
      beaker.addLiquid(2, SilverNitrate);
      expect(beaker.solveForReactants()).toBeUndefined();
    });
  });

  describe("equivalence volume", () => {
    test("Should require 4 mL titrant for 1 mL of the chloride standard", () => {
      // 0.040 mol/L * 0.001 L / 0.010 mol/L = 0.004 L.
      beaker.addLiquid(1, SodiumChloride);
      expect(beaker.expectedEquivalencePoint()).toBeCloseTo(4, 10);
    });
    test("Should double the required titrant when sample amount doubles", () => {
      beaker.addLiquid(2, SodiumChloride);
      expect(beaker.expectedEquivalencePoint(SodiumChloride, SilverNitrate)).toBeCloseTo(8, 10);
    });
    test("Should preserve equivalence volume when distilled water is added", () => {
      beaker.addLiquid(1, SodiumChloride);
      beaker.addLiquid(19, Water);
      expect(beaker.expectedEquivalencePoint()).toBeCloseTo(4, 10);
    });
    test("Should return undefined for a specified sample that is absent", () => {
      expect(beaker.expectedEquivalencePoint(SodiumChloride, SilverNitrate)).toBeUndefined();
    });
  });

  describe("titration curve", () => {
    beforeEach(() => { beaker.addLiquid(1, SodiumChloride); });

    test("Should calculate the starting pCl of the undiluted standard", () => {
      expect(beaker.getTitrationCurveValue()).toBeCloseTo(-Math.log10(0.04), 8);
    });
    test("Should use remaining chloride before equivalence", () => {
      beaker.addLiquid(2, SilverNitrate);
      // 0.00004 - 0.00002 mol Cl in 0.003 L.
      expect(beaker.getTitrationCurveValue()).toBeCloseTo(-Math.log10(0.00002 / 0.003), 8);
    });
    test.each([3.9995, 4, 4.0005])(
      "Should use solubility equilibrium around 4 mL equivalence: %s mL", (volume) => {
        beaker.addLiquid(volume, SilverNitrate);
        // [Cl] = sqrt(Ksp) at equivalence, Ksp(AgCl) = 1.8e-10.
        expect(beaker.getTitrationCurveValue()).toBeCloseTo(-Math.log10(Math.sqrt(1.8e-10)), 8);
      }
    );
    test("Should use excess silver and Ksp after equivalence", () => {
      beaker.addLiquid(6, SilverNitrate);
      const excessSilver = 0.00002 / 0.007;
      expect(beaker.getTitrationCurveValue()).toBeCloseTo(-Math.log10(1.8e-10 / excessSilver), 8);
    });
    test("Should support explicitly specified reactants", () => {
      expect(beaker.getTitrationCurveValue(SodiumChloride, SilverNitrate, "AgCl"))
        .toBeCloseTo(-Math.log10(0.04), 8);
    });

    // Regression tests: concentration is moles divided by TOTAL liquid volume.
    // These intentionally fail on the original code, which omits dilution water.
    test("Should include dilution water in the starting chloride concentration", () => {
      beaker.addLiquid(19, Water);
      expect(beaker.getTitrationCurveValue()).toBeCloseTo(-Math.log10(0.00004 / 0.020), 8);
    });
    test("Should include dilution water before equivalence", () => {
      beaker.addLiquid(19, Water);
      beaker.addLiquid(2, SilverNitrate);
      expect(beaker.getTitrationCurveValue()).toBeCloseTo(3.041392685158225, 8);
    });
    test("Should include dilution water after equivalence", () => {
      beaker.addLiquid(19, Water);
      beaker.addLiquid(6, SilverNitrate);
      expect(beaker.getTitrationCurveValue()).toBeCloseTo(6.630784142589857, 8);
    });
    test("Should preserve the solubility result at equivalence after dilution", () => {
      beaker.addLiquid(19, Water);
      beaker.addLiquid(4, SilverNitrate);
      expect(beaker.getTitrationCurveValue()).toBeCloseTo(-Math.log10(Math.sqrt(1.8e-10)), 8);
    });
  });
});
