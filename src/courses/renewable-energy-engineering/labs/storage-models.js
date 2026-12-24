// About half of the 14.6% limit between 70 °C and 20 °C.
export const engineShare = 0.08;

// Inventories and delivered heat use kWh thermal. Electrical recovery uses kWh AC.
export function thermalStorage({ medium, massKg, temperatureSwingK, holdRetention }) {
  const energyPerKgKj = medium === 'water' ? 4.18 * temperatureSwingK : 150;
  const storedKwh = massKg * energyPerKgKj / 3600;
  const heatKwh = storedKwh * holdRetention;
  return { storedKwh, heatKwh, electricityKwh: heatKwh * engineShare };
}

// Start full, hold the inventory, serve one flat outage, then replenish from a separate AC window.
export function storageDuty({ inventoryKwh, retention, dischargeKw, outageHours, rechargeHours }) {
  const demandKwh = 4 * outageHours;
  const retainedKwh = inventoryKwh * retention;
  const deliveredKwh = Math.min(demandKwh, dischargeKw * outageHours, retainedKwh * 0.8);
  const endingKwh = retainedKwh - deliveredKwh / 0.8;
  const rechargeNeededKwh = (inventoryKwh - endingKwh) / 0.9;
  const rechargeAcKwh = Math.min(rechargeNeededKwh, 10 * rechargeHours);

  return {
    demandKwh,
    heldLossKwh: inventoryKwh - retainedKwh,
    deliveredKwh,
    shortageKwh: demandKwh - deliveredKwh,
    endingKwh,
    rechargeAcKwh,
    refillGapKwh: (rechargeNeededKwh - rechargeAcKwh) * 0.9,
  };
}
