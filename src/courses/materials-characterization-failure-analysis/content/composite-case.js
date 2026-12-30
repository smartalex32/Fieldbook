export const compositeEcho = { speed: 3, thickness: 25 };
export const retentionGate = 90;
export const referenceLoadKn = 320;
export const baselineAreaMm2 = 24;
export const postLoadAreaMm2 = 60;

export const compositeRecords = {
  intake: ['C-17-I1', '08:30', 'Intake', 'Tagged and photographed plate and insert. The handling report mentions contact near the insert without a measured contact load. The as-made scan missed this zone.'],
  setup: ['REF-P1', '09:05', 'Positive setup check', 'The setup detected a known planar reflector in a separate reference block of matched lay-up and thickness.'],
  map: ['C-17-U1', '09:15', 'Pre-load map', `Face A is the zero-depth datum. The map covers the insert and nearby laminate. The section is ${compositeEcho.thickness} mm thick, with assigned through-thickness speed ${compositeEcho.speed.toFixed(1)} mm/µs. A representative return has a corrected delay of 10 µs. The recorded threshold outlines ${baselineAreaMm2} mm² of indication.`, 2],
  opposite: ['C-17-O1', '09:50', 'Opposite-face inspection', `Face B is the opposite surface and the zero-depth datum for this scan. Coverage includes the insert and nearby laminate, with the insert centre as the position reference. A 6⅔ µs return at the assigned ${compositeEcho.speed.toFixed(1)} mm/µs gives 10 mm from B, equivalent to 15 mm from A in the ideal ${compositeEcho.thickness} mm section. The matched sound insert on C-18 has no corresponding return in the same scan region from B. O1 records a local response, without a thresholded area map.`],
  postMap: ['C-17-U2', '11:05', 'Post-load map', `Face A map at the recorded settings and threshold outlines ${postLoadAreaMm2} mm² around the insert.`],
  section: ['C-17-S1', '11:35', 'Registered section', 'The cut crosses a local separation between plies in the mapped region.'],
  decision: ['C-17-D1', '12:00', 'Decision record', 'Keep the cut C-17 pieces as evidence. Hold other plates from lot L-08 pending investigation. Compare compression with matched plate C-18. Record the retention gate, assign follow-up for the open cause and retain separate release authorisation.'],
};

export function compressionRecords(loadKn) {
  return [
    [loadKn === 216 ? 'C-17-L1' : 'C-17-L1-alt', '10:20', 'Returned plate compression',
      loadKn == null ? 'Peak load unavailable.' : 'Peak load ' + loadKn + ' kN.'],
    ['C-18-L1', '10:40', 'Matched sound plate compression',
      'Peak load ' + referenceLoadKn + ' kN with the same fixture and loading direction.'],
  ];
}
