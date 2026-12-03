import VolumetricFlask from "./VolumetricFlask.js";
import Water from "./liquids/Water.js";
import SodiumChloride from "./liquids/SodiumChloride.js";

describe("VolumetricFlask", () => {
  test("Should start empty with a 10 mL default capacity", () => {
    const flask = new VolumetricFlask();
    expect(flask.capacity).toBe(10);
    expect(flask.getCurrentLevel()).toBe(0);
  });
  test("Should retain a custom capacity when filled", () => {
    const flask = new VolumetricFlask(100);
    flask.fillCompletely();
    expect(flask.capacity).toBe(100);
    expect(flask.getCurrentLevel()).toBe(100);
    expect(flask.isFull()).toBe(true);
  });
  test("Should dilute a 1 mL sample to 10 mL without changing its sample amount", () => {
    const flask = new VolumetricFlask();
    flask.addLiquid(1, SodiumChloride);
    flask.fillCompletely();
    expect(flask.liquids.get(SodiumChloride)).toBe(1);
    expect(flask.liquids.get(Water)).toBe(9);
    expect(flask.getCurrentLevel()).toBe(10);
    flask.fillCompletely();
    expect(flask.liquids.get(Water)).toBe(9);
  });
});
