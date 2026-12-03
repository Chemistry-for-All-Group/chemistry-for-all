import TitrationExperiment, { titrationExperiment } from "./TitrationExperiment.js";
import Cylinder from "./Cylinder.js";
import Beaker from "./Beaker.js";
import Buret from "./Buret.js";
import RingStand from "./RingStand.js";
import ButterflyClamp from "./ButterflyClamp.js";
import SerologicalPipet from "./SerologicalPipet.js";
import VolumetricFlask from "./VolumetricFlask.js";
import Electrode from "./Electrode.js";
import Water from "./liquids/Water.js";

describe("TitrationExperiment", () => {
  let experiment;
  beforeEach(() => { experiment = new TitrationExperiment(); });

  test("Should supply all the required equipment types", () => {
    expect(experiment.cylinder10Ml).toBeInstanceOf(Cylinder);
    expect(experiment.cylinder25Ml).toBeInstanceOf(Cylinder);
    expect(experiment.volumetricFlask).toBeInstanceOf(VolumetricFlask);
    expect(experiment.beaker1).toBeInstanceOf(Beaker);
    expect(experiment.beaker2).toBeInstanceOf(Beaker);
    expect(experiment.beaker3).toBeInstanceOf(Beaker);
    expect(experiment.wasteBeaker).toBeInstanceOf(Beaker);
    expect(experiment.buret).toBeInstanceOf(Buret);
    expect(experiment.serologicalPipet).toBeInstanceOf(SerologicalPipet);
    expect(experiment.ringStand).toBeInstanceOf(RingStand);
    expect(experiment.butterflyClamp).toBeInstanceOf(ButterflyClamp);
    expect(experiment.indicatorElectrode).toBeInstanceOf(Electrode);
    expect(experiment.referenceElectrode).toBeInstanceOf(Electrode);
  });
  test("Should supply the capacities specified by the experiment", () => {
    expect(experiment.cylinder10Ml.capacity).toBe(10);
    expect(experiment.cylinder25Ml.capacity).toBe(25);
    expect(experiment.volumetricFlask.capacity).toBe(10);
    expect(experiment.beaker1.capacity).toBe(50);
    expect(experiment.beaker2.capacity).toBe(50);
    expect(experiment.beaker3.capacity).toBe(50);
    expect(experiment.wasteBeaker.capacity).toBe(600);
    expect(experiment.buret.capacity).toBe(50);
    expect(experiment.serologicalPipet.capacity).toBe(2);
  });
  test("Should keep the three trial beakers independent", () => {
    experiment.beaker1.addLiquid(10, Water);
    expect(experiment.beaker1.getCurrentLevel()).toBe(10);
    expect(experiment.beaker2.getCurrentLevel()).toBe(0);
    expect(experiment.beaker3.getCurrentLevel()).toBe(0);
    expect(experiment.wasteBeaker.getCurrentLevel()).toBe(0);
  });
  test("Should let the indicator and reference electrodes connect independently", () => {
    experiment.indicatorElectrode.connectBeaker(experiment.beaker1);
    expect(experiment.indicatorElectrode.hasBeaker()).toBe(true);
    expect(experiment.referenceElectrode.hasBeaker()).toBe(false);
    experiment.referenceElectrode.connectBeaker(experiment.beaker1);
    experiment.indicatorElectrode.removeBeaker();
    expect(experiment.referenceElectrode.connectedBeaker).toBe(experiment.beaker1);
  });
  test("Should give a new experiment fresh contents and connections", () => {
    const other = new TitrationExperiment();
    experiment.buret.addLiquid(10, Water);
    experiment.ringStand.connectButterflyClamp(experiment.butterflyClamp);
    experiment.butterflyClamp.connectBuret(experiment.buret);
    expect(other.buret.getCurrentLevel()).toBe(0);
    expect(other.ringStand.hasButterflyClamp()).toBe(false);
    expect(other.butterflyClamp.hasBuret()).toBe(false);
  });
  test("Should export an experiment instance independently of newly created instances", () => {
    expect(titrationExperiment).toBeInstanceOf(TitrationExperiment);
    expect(titrationExperiment).not.toBe(experiment);
    expect(titrationExperiment.buret).not.toBe(experiment.buret);
  });
});
