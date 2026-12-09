import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { debtItems, debtWindows, protectedHours } from '../content/case.js';
import { compareDebt } from './debt-model.js';
import './leadership-labs.css';

export default function DebtPlanningLab() {
  const [window, setWindow] = useState('pilot');
  const [selected, setSelected] = useState(['fixture', 'lookup']);
  const { totalHours, allowance, rows, cost, avoided, remaining } = compareDebt(window, selected);

  function selectItem(id, checked) {
    setSelected(current => checked ? [...current, id] : current.filter(item => item !== id));
  }

  return <div className="extra-lab leadership-lab">
    <p>Protect {protectedHours} working h for existing operational commitments. Each proposed debt item must be finished before its expected activities. The model assumes one skill pool, independent savings and no partial items. Mapping savings assume the counted onboardings use the adapter. If the chosen design retires it, leave mappings unchecked and compare the remaining work again.</p>
    <label className="lab-control extra-control">
      <span>Planning window</span>
      <select value={window} onChange={event => setWindow(event.target.value)}>
        {Object.entries(debtWindows).map(([id, item]) => <option key={id} value={id}>{item.label}</option>)}
      </select>
    </label>
    <fieldset className="leadership-options">
      <legend>Debt work to include</legend>
      {rows.map(({ id, uses, avoided: itemAvoided }) => {
        const { title, cost: itemCost, avoidedPerUse, activity } = debtItems[id];
        return <div key={id} className="leadership-item">
          <label>
            <input type="checkbox" checked={selected.includes(id)}
              onChange={event => selectItem(id, event.target.checked)} />
            <span>{title}</span>
          </label>
          <p className="lab-caption">{itemCost} h to complete. {uses} × {avoidedPerUse} h per {activity} projects {itemAvoided} h avoided.</p>
        </div>;
      })}
    </fieldset>
    <Metrics items={[
      ['Total engineering capacity', `${totalHours} h`],
      ['Allowance after protected work', `${allowance} h`],
      ['Selected repayment effort', `${cost} h`],
      ['Projected recurring effort avoided', `${avoided} h`],
    ]} />
    <div className="leadership-disposition">
      <p role="status"><strong>{remaining < 0
        ? `Over capacity by ${-remaining} h. ${avoided} h projected savings.`
        : `Within capacity with ${remaining} h left. ${avoided} h projected savings.`}</strong></p>
      <p>{remaining < 0
        ? 'Remove or defer a complete item before committing this plan. Keep the operational hours protected.'
        : 'Compare this set with other feasible sets. Check the activity forecast and measurement confidence with the item owners before committing.'}</p>
    </div>
    <p className="lab-caption">The forecast compares effort in one window. It cannot measure adoption, gate risk, estimate confidence or longer-term effects.</p>
  </div>;
}
