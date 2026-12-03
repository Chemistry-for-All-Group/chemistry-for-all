import { jest } from "@jest/globals";
import Electrode from "./Electrode.js";
import Beaker from "./Beaker.js";

describe("Electrode", () => {
  let electrode;
  beforeEach(() => { electrode = new Electrode(); });
  afterEach(() => jest.restoreAllMocks());

  test("Should have equal reference and indicator potentials when disconnected", () => {
    expect(electrode.hasBeaker()).toBe(false);
    expect(electrode.electrodePotentialAnode()).toBeCloseTo(0.222);
    expect(electrode.electrodePotentialCathode()).toBeCloseTo(0.222);
    expect(electrode.electrodePotentialCell()).toBeCloseTo(0);
  });
  test("Should convert a known pCl value into cathode and cell potentials", () => {
    const beaker = new Beaker();
    jest.spyOn(beaker, "getTitrationCurveValue").mockReturnValue(2);
    electrode.connectBeaker(beaker);
    // At pCl = 2: indicator = 0.222 + 0.0592 * 2; reference = 0.222 V.
    expect(electrode.electrodePotentialCathode()).toBeCloseTo(0.3404, 6);
    expect(electrode.electrodePotentialAnode()).toBeCloseTo(0.222, 6);
    expect(electrode.electrodePotentialCell()).toBeCloseTo(0.1184, 6);
  });
  test("Should read the current solution on each measurement", () => {
    const beaker = new Beaker();
    const reading = jest.spyOn(beaker, "getTitrationCurveValue").mockReturnValue(1);
    electrode.connectBeaker(beaker);
    expect(electrode.electrodePotentialCell()).toBeCloseTo(0.0592, 6);
    reading.mockReturnValue(3);
    expect(electrode.electrodePotentialCell()).toBeCloseTo(0.1776, 6);
  });
  test("Should retain the first beaker until disconnected", () => {
    const first = new Beaker();
    const second = new Beaker();
    electrode.connectBeaker(first);
    electrode.connectBeaker(second);
    expect(electrode.hasBeaker()).toBe(true);
    expect(electrode.connectedBeaker).toBe(first);
    electrode.removeBeaker();
    expect(electrode.hasBeaker()).toBe(false);
    electrode.connectBeaker(second);
    expect(electrode.connectedBeaker).toBe(second);
  });
  test("Should return to zero cell potential after removal", () => {
    const beaker = new Beaker();
    const reading = jest.spyOn(beaker, "getTitrationCurveValue").mockReturnValue(2);
    electrode.connectBeaker(beaker);
    electrode.removeBeaker();
    electrode.removeBeaker();
    expect(electrode.electrodePotentialCell()).toBe(0);
    expect(reading).not.toHaveBeenCalled();
  });
});
