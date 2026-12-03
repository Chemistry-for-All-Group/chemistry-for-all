import RingStand from "./RingStand.js";
import ButterflyClamp from "./ButterflyClamp.js";
import Buret from "./Buret.js";

describe("RingStand", () => {
  let stand;
  beforeEach(() => { stand = new RingStand(); });

  test("Should start without a clamp and attach one", () => {
    const clamp = new ButterflyClamp();
    expect(stand.hasButterflyClamp()).toBe(false);
    stand.connectButterflyClamp(clamp);
    expect(stand.hasButterflyClamp()).toBe(true);
    expect(stand.connectedButterflyClamp).toBe(clamp);
  });
  test("Should retain the first clamp until it is removed", () => {
    const first = new ButterflyClamp();
    const second = new ButterflyClamp();
    stand.connectButterflyClamp(first);
    stand.connectButterflyClamp(second);
    expect(stand.connectedButterflyClamp).toBe(first);
    stand.removeButterflyClamp();
    expect(stand.hasButterflyClamp()).toBe(false);
    stand.connectButterflyClamp(second);
    expect(stand.connectedButterflyClamp).toBe(second);
  });
  test("Should remove a clamp without destroying its attached buret", () => {
    const clamp = new ButterflyClamp();
    const buret = new Buret();
    clamp.connectBuret(buret);
    stand.connectButterflyClamp(clamp);
    stand.removeButterflyClamp();
    stand.removeButterflyClamp();
    expect(stand.hasButterflyClamp()).toBe(false);
    expect(clamp.connectedBuret).toBe(buret);
  });
});
