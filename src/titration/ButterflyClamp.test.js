import ButterflyClamp from "./ButterflyClamp.js";
import Buret from "./Buret.js";

describe("ButterflyClamp", () => {
  let clamp;
  beforeEach(() => { clamp = new ButterflyClamp(); });

  test("Should start without a buret and attach one", () => {
    const buret = new Buret();
    expect(clamp.hasBuret()).toBe(false);
    clamp.connectBuret(buret);
    expect(clamp.hasBuret()).toBe(true);
    expect(clamp.connectedBuret).toBe(buret);
  });
  test("Should retain the first buret until it is removed", () => {
    const first = new Buret();
    const second = new Buret();
    clamp.connectBuret(first);
    clamp.connectBuret(second);
    expect(clamp.connectedBuret).toBe(first);
    clamp.removeBuret();
    expect(clamp.hasBuret()).toBe(false);
    clamp.connectBuret(second);
    expect(clamp.connectedBuret).toBe(second);
  });
  test("Should allow removing an already empty clamp", () => {
    clamp.removeBuret();
    clamp.removeBuret();
    expect(clamp.hasBuret()).toBe(false);
  });
});
