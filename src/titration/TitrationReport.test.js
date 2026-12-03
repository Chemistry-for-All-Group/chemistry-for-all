import { TitrationReport } from "./TitrationReport.js";

describe("TitrationReport", () => {
  let report;
  beforeEach(() => { report = new TitrationReport(); });

  describe("report fields", () => {
    test("Should start with blank sample, titration, and calculation fields", () => {
      expect(report.get("practice-sampleVolume")).toBe("");
      expect(report.get("march-sampleVolume")).toBe("");
      expect(report.get("april-sampleVolume")).toBe("");
      expect(report.get("marchTrial1-equivalenceVolume")).toBe("");
      expect(report.get("april-salinity")).toBe("");
    });
    test("Should use a unique ID for every field", () => {
      const ids = report.fields().map((field) => field.id);
      expect(ids).toHaveLength(21);
      expect(new Set(ids).size).toBe(21);
    });
    test("Should provide the expected standard volume only for the practice sample", () => {
      expect(report.sampleFields("practice").map((field) => field.id)).toEqual([
        "practice-sampleVolume", "practice-expectedVolume",
      ]);
      expect(report.sampleFields("march").map((field) => field.id)).toEqual(["march-sampleVolume"]);
      expect(report.sampleFields("april").map((field) => field.id)).toEqual(["april-sampleVolume"]);
    });
    test("Should identify the correct trial in its equivalence field and label", () => {
      expect(report.titrationFields("marchTrial1")).toEqual([
        expect.objectContaining({
          id: "marchTrial1-equivalenceVolume",
          kind: "calculation",
          unit: "milliliters",
          fullLabel: "March trial 1, volume of silver nitrate added at the equivalence point",
        }),
      ]);
    });
    test("Should include salinity calculations for bay water but not practice", () => {
      expect(report.calculationFields("practice")).toEqual([]);
      expect(report.calculationFields("march").map((field) => field.id)).toEqual([
        "march-averageVolume", "march-molesSilver", "march-molesSodiumChloride",
        "march-gramsSodiumChloride", "march-salinity",
      ]);
      expect(report.field("april-salinity")).toMatchObject({
        kind: "calculation", unit: "parts per thousand", fullLabel: "April bay water, salinity",
      });
    });
    test("Should offer only the three sample-volume fields for pipet readings", () => {
      expect(report.fieldsOfKind("sampleVolume").map((field) => field.id)).toEqual([
        "practice-sampleVolume", "march-sampleVolume", "april-sampleVolume",
      ]);
      expect(report.fieldsOfKind("unknown")).toEqual([]);
    });
    test("Should return no field metadata for an unknown ID", () => {
      expect(report.field("unknown")).toBeUndefined();
    });
  });

  describe("recording values", () => {
    test("Should preserve entered decimal formatting", () => {
      report.set("march-sampleVolume", "1.00");
      expect(report.get("march-sampleVolume")).toBe("1.00");
    });
    test("Should convert numeric readings into text", () => {
      report.set("practice-sampleVolume", 1.25);
      expect(report.get("practice-sampleVolume")).toBe("1.25");
    });
    test("Should update one sample without changing another", () => {
      report.set("march-sampleVolume", "1");
      report.set("march-sampleVolume", "1.1");
      expect(report.get("march-sampleVolume")).toBe("1.1");
      expect(report.get("april-sampleVolume")).toBe("");
    });
    test("Should return an empty string for an unknown value", () => {
      expect(report.get("unknown")).toBe("");
    });
    test("Should leave salinity and averages for the student to calculate", () => {
      report.set("marchTrial1-equivalenceVolume", "4");
      report.set("marchTrial2-equivalenceVolume", "6");
      expect(report.get("march-averageVolume")).toBe("");
      expect(report.get("march-salinity")).toBe("");
    });
  });

  describe("titration readings", () => {
    test("Should start each titration with its own empty readings list", () => {
      expect(report.readings).toEqual({
        practice: [], marchFast: [], marchTrial1: [], marchTrial2: [],
        aprilFast: [], aprilTrial1: [], aprilTrial2: [],
      });
      expect(report.readings.marchTrial1).not.toBe(report.readings.marchTrial2);
    });
    test("Should preserve displayed readings and return their one-based number", () => {
      expect(report.addReading("marchTrial1", "36.00", "0.1250")).toBe(1);
      expect(report.addReading("marchTrial1", "36.50", "0.1300")).toBe(2);
      expect(report.readings.marchTrial1).toEqual([
        { buret: "36.00", voltage: "0.1250" },
        { buret: "36.50", voltage: "0.1300" },
      ]);
    });
    test("Should convert numeric reading values to text", () => {
      report.addReading("practice", 36, 0.12);
      expect(report.readings.practice).toEqual([{ buret: "36", voltage: "0.12" }]);
    });
    test("Should keep fast titration and careful trial readings separate", () => {
      report.addReading("marchFast", "36", "0.1");
      report.addReading("marchTrial1", "37", "0.2");
      expect(report.readings.marchFast).toEqual([{ buret: "36", voltage: "0.1" }]);
      expect(report.readings.marchTrial1).toEqual([{ buret: "37", voltage: "0.2" }]);
      expect(report.readings.aprilTrial1).toEqual([]);
    });
    test("Should remove only the most recent reading and reuse its position", () => {
      report.addReading("practice", "36", "0.1");
      report.addReading("practice", "37", "0.2");
      expect(report.removeLastReading("practice")).toEqual({ buret: "37", voltage: "0.2" });
      expect(report.readings.practice).toEqual([{ buret: "36", voltage: "0.1" }]);
      expect(report.addReading("practice", "36.5", "0.15")).toBe(2);
    });
    test("Should return undefined when removing from an empty list", () => {
      expect(report.removeLastReading("practice")).toBeUndefined();
      expect(report.readings.practice).toEqual([]);
    });
    test("Should clear one titration without clearing other readings or written answers", () => {
      report.addReading("marchTrial1", "36", "0.1");
      report.addReading("marchTrial2", "37", "0.2");
      report.set("march-sampleVolume", "1.00");
      report.clearReadings("marchTrial1");
      expect(report.readings.marchTrial1).toEqual([]);
      expect(report.readings.marchTrial2).toEqual([{ buret: "37", voltage: "0.2" }]);
      expect(report.get("march-sampleVolume")).toBe("1.00");
      expect(report.addReading("marchTrial1", "38", "0.3")).toBe(1);
    });
  });

  describe("reset and independence", () => {
    test("Should keep new report instances independent", () => {
      const otherReport = new TitrationReport();
      report.set("practice-sampleVolume", "1");
      report.addReading("practice", "36", "0.1");
      expect(otherReport.get("practice-sampleVolume")).toBe("");
      expect(otherReport.readings.practice).toEqual([]);
    });
    test("Should clear recorded values and readings across the report", () => {
      report.set("practice-sampleVolume", "1");
      report.set("march-salinity", "35");
      report.set("aprilTrial2-equivalenceVolume", "4");
      report.addReading("practice", "36", "0.1");
      report.addReading("marchTrial1", "37", "0.2");
      report.clear();
      expect(report.get("practice-sampleVolume")).toBe("");
      expect(report.get("march-salinity")).toBe("");
      expect(report.get("aprilTrial2-equivalenceVolume")).toBe("");
      expect(Object.values(report.readings).every((readings) => readings.length === 0)).toBe(true);
      expect(report.addReading("practice", "38", "0.3")).toBe(1);
    });
  });

  describe("input validation", () => {
    test.each(["", "   "])("Should allow an unanswered field: %j", (value) => {
      report.set("march-sampleVolume", value);
      expect(report.error("march-sampleVolume")).toBe("");
    });
    test("Should accept a positive decimal with surrounding spaces", () => {
      report.set("march-sampleVolume", " 1.25 ");
      expect(report.error("march-sampleVolume")).toBe("");
    });
    test.each(["abc", "NaN", "Infinity", "-Infinity"])(
      "Should reject nonnumeric or nonfinite input: %s",
      (value) => {
        report.set("march-sampleVolume", value);
        expect(report.error("march-sampleVolume")).toBe(
          "March bay water, volume of sample pipetted into each beaker must be a number, for example 12.5."
        );
      }
    );
    test.each(["practice-sampleVolume", "march-sampleVolume", "april-sampleVolume"])(
      "Should require a strictly positive sample volume for %s",
      (id) => {
        report.set(id, "0");
        expect(report.error(id)).toContain("must be greater than 0.");
        report.set(id, "-1");
        expect(report.error(id)).toContain("must be greater than 0.");
        report.set(id, "0.01");
        expect(report.error(id)).toBe("");
      }
    );
    test.each(["0", "-1", "35.12"])(
      "Should validate calculation answers as finite numbers without grading them: %s",
      (value) => {
        report.set("march-salinity", value);
        expect(report.error("march-salinity")).toBe("");
      }
    );
    test("Should still reject nonnumeric text in a calculation field", () => {
      report.set("practice-expectedVolume", "unknown");
      expect(report.error("practice-expectedVolume")).toContain("must be a number");
    });
  });
});
