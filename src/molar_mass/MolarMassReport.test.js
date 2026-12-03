import { MolarMassReport, TRIALS } from "./MolarMassReport.js";

describe("MolarMassReport", () => {
  let report;

  beforeEach(() => {
    report = new MolarMassReport();
  });

  describe("report fields", () => {
    test("Should start with blank conditions, measurements, and results", () => {
      expect(report.get("temperature")).toBe("");
      expect(report.get("practice-initialMass")).toBe("");
      expect(report.get("trial1-volume")).toBe("");
      expect(report.get("trial3-molarMass")).toBe("");
      expect(report.get("averageMolarMass")).toBe("");
    });

    test("Should give every field a unique ID", () => {
      const ids = report.fields().map((field) => field.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    test("Should identify the trial, unit, and label of a measurement", () => {
      expect(report.field("trial1-initialMass")).toMatchObject({
        kind: "mass",
        unit: "grams",
        trial: "trial1",
        fullLabel: "Trial 1, initial mass of lighter",
      });
    });

    test("Should include deviation for recorded trials but not practice", () => {
      const practice = TRIALS.find((trial) => trial.key === "practice");
      const practiceIds = report.calculationFields(practice).map((field) => field.id);
      expect(practiceIds).not.toContain("practice-deviation");
      expect(report.field("trial1-deviation")).toBeDefined();
      expect(report.field("trial2-deviation")).toBeDefined();
      expect(report.field("trial3-deviation")).toBeDefined();
    });

    test("Should offer only mass measurements for a scale reading", () => {
      const ids = report.fieldsOfKind("mass").map((field) => field.id);
      expect(ids.sort()).toEqual([
        "practice-initialMass", "practice-finalMass",
        "trial1-initialMass", "trial1-finalMass",
        "trial2-initialMass", "trial2-finalMass",
        "trial3-initialMass", "trial3-finalMass",
      ].sort());
    });

    test("Should return no fields for an unknown measurement kind", () => {
      expect(report.fieldsOfKind("unknown")).toEqual([]);
    });
  });

  describe("recording and clearing values", () => {
    test("Should preserve the student's entered text", () => {
      report.set("trial1-volume", "12.50");
      expect(report.get("trial1-volume")).toBe("12.50");
    });

    test("Should convert numeric readings to text", () => {
      report.set("pressure", 760);
      expect(report.get("pressure")).toBe("760");
    });

    test("Should update one trial without changing other trials", () => {
      report.set("trial1-volume", "10");
      report.set("trial1-volume", "15");
      expect(report.get("trial1-volume")).toBe("15");
      expect(report.get("practice-volume")).toBe("");
      expect(report.get("trial2-volume")).toBe("");
    });

    test("Should keep separate reports independent", () => {
      const otherReport = new MolarMassReport();
      report.set("temperature", "25");
      expect(otherReport.get("temperature")).toBe("");
    });

    test("Should clear conditions, measurements, and final results", () => {
      report.set("temperature", "25");
      report.set("trial1-volume", "12.5");
      report.set("averageMolarMass", "58.12");
      report.clear();
      expect(report.get("temperature")).toBe("");
      expect(report.get("trial1-volume")).toBe("");
      expect(report.get("averageMolarMass")).toBe("");
    });

    test("Should leave the average for the student to enter", () => {
      report.set("trial1-molarMass", "58");
      report.set("trial2-molarMass", "59");
      report.set("trial3-molarMass", "60");
      expect(report.get("averageMolarMass")).toBe("");
    });
  });

  describe("input validation", () => {
    test.each(["", "   "])("Should allow an unanswered field: %j", (value) => {
      report.set("pressure", value);
      expect(report.error("pressure")).toBe("");
    });

    test("Should accept a valid decimal with surrounding spaces", () => {
      report.set("trial1-volume", " 12.5 ");
      expect(report.error("trial1-volume")).toBe("");
    });

    test.each(["abc", "NaN", "Infinity", "-Infinity"])(
      "Should reject nonnumeric or nonfinite input: %s",
      (value) => {
        report.set("trial1-volume", value);
        expect(report.error("trial1-volume")).toBe(
          "Trial 1, volume of gas collected must be a number, for example 12.5."
        );
      }
    );

    test.each(["pressure", "trial1-initialMass", "trial1-finalMass", "trial1-volume"])(
      "Should require a positive measurement for %s",
      (id) => {
        report.set(id, "0");
        expect(report.error(id)).toContain("must be greater than 0.");
        report.set(id, "-1");
        expect(report.error(id)).toContain("must be greater than 0.");
        report.set(id, "0.01");
        expect(report.error(id)).toBe("");
      }
    );

    test("Should reject temperature at or below absolute zero", () => {
      report.set("temperature", "-273.15");
      expect(report.error("temperature")).toBe(
        "Temperature must be greater than -273.15."
      );
      report.set("temperature", "-274");
      expect(report.error("temperature")).toBe(
        "Temperature must be greater than -273.15."
      );
    });

    test("Should allow a temperature just above absolute zero", () => {
      report.set("temperature", "-273.14");
      expect(report.error("temperature")).toBe("");
    });

    test.each(["-2.5", "0", "2.5"])(
      "Should accept a finite student-entered deviation: %s",
      (value) => {
        report.set("trial1-deviation", value);
        expect(report.error("trial1-deviation")).toBe("");
      }
    );

    test("Should also reject invalid text in a calculation field", () => {
      report.set("averageMolarMass", "not a number");
      expect(report.error("averageMolarMass")).toContain("must be a number");
    });
  });
});
