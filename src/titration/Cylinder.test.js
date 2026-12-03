import Cylinder from "./Cylinder.js";
import Water from "./liquids/Water.js";
import SilverNitrate from "./liquids/SilverNitrate.js";

describe("Cylinder", () => {
  test("Should start empty with a 10 mL default capacity", () => {
    const cylinder = new Cylinder();
    expect(cylinder.capacity).toBe(10);
    expect(cylinder.getCurrentLevel()).toBe(0);
  });
  test("Should use the requested capacity when filling and prevent overflow", () => {
    const cylinder = new Cylinder(25);
    cylinder.addLiquid(30, SilverNitrate);
    expect(cylinder.capacity).toBe(25);
    expect(cylinder.getCurrentLevel()).toBe(25);
    expect(cylinder.isFull()).toBe(true);
  });
  test("Should keep measured liquids separate between cylinders", () => {
    const first = new Cylinder();
    const second = new Cylinder();
    first.addLiquid(5, Water);
    expect(first.getCurrentLevel()).toBe(5);
    expect(second.getCurrentLevel()).toBe(0);
    expect(second.liquids.size).toBe(0);
  });
});
