import Liquid, { SOLUBILITY_CONSTANTS } from "./Liquid.js";
import Water from "./Water.js";
import SilverNitrate from "./SilverNitrate.js";
import SodiumChloride from "./SodiumChloride.js";
import MarchSample from "./MarchSample.js";
import AprilSample from "./AprilSample.js";
import MultiFillableObject from "../MultiFillableObject.js";
import Beaker from "../Beaker.js";

describe("Titration liquids and sample data", () => {
  test("Should provide a positive silver chloride solubility constant for the model", () => {
    expect(SOLUBILITY_CONSTANTS.AgCl).toBeCloseTo(1.8e-10, 15);
  });

  test.each([Water, SilverNitrate, SodiumChloride, MarchSample, AprilSample])(
    "Should give %p the shared liquid interface and a finite concentration", (type) => {
      expect(new type()).toBeInstanceOf(Liquid);
      expect(Number.isFinite(type.molarConcentration)).toBe(true);
      expect(type.molarConcentration).toBeGreaterThan(0);
    }
  );

  test.each([[SilverNitrate, 0.010], [SodiumChloride, 0.040]])(
    "Should use the lab's specified standard concentration for %p", (type, concentration) => {
      expect(type.molarConcentration).toBe(concentration);
    }
  );

  describe("bay water datasets", () => {
    const sites = ["28429677", "28409680", "28389678", "28359675", "28329676",
      "28329671", "28329660", "28329652", "28289668", "28209680"];

    test.each([
      ["March", MarchSample, "marchSampleValues", 0.03359616],
      ["April", AprilSample, "aprilSampleValues", 0.02879671],
    ])("Should provide valid %s measurements for every selectable site", (name, type, property, firstValue) => {
      const data = type[property];
      expect(Object.keys(data).sort()).toEqual([...sites].sort());
      for (const value of Object.values(data)) {
        expect(Number.isFinite(value)).toBe(true);
        expect(value).toBeGreaterThan(0);
      }
      expect(data["28429677"]).toBe(firstValue);
      expect(type.molarConcentration).toBe(firstValue);
    });

    test("Should keep March and April measurements separate", () => {
      expect(MarchSample.marchSampleValues).not.toBe(AprilSample.aprilSampleValues);
      expect(MarchSample.marchSampleValues["28289668"]).toBe(0.10215975);
      expect(AprilSample.aprilSampleValues["28289668"]).toBe(0.29482345);
    });
  });

  describe("water as a diluent", () => {
    test("Should not treat distilled water as a chloride sample", () => {
      const beaker = new Beaker();
      beaker.addLiquid(20, Water);
      expect(beaker.solveForReactants()).toBeUndefined();
    });

    test("Should preserve the sample fraction when withdrawing a diluted aliquot", () => {
      const flask = new MultiFillableObject(10);
      flask.addLiquid(1, MarchSample);
      flask.fillCompletely(Water);
      const aliquot = flask.removeLiquid(1);
      expect(aliquot.get(MarchSample)).toBeCloseTo(0.1, 10);
      expect(aliquot.get(Water)).toBeCloseTo(0.9, 10);
      expect(flask.getCurrentLevel()).toBeCloseTo(9, 10);
    });
  });
});

