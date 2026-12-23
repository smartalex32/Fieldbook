import React from 'react';
import { ControlGroup, LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Note, plot, tone } from '../figures/parts.jsx';
import { niceMax, quantity, useSettings } from './controls.jsx';
import { contactCount, contactPlan } from './recovery-model.js';

function ContactDrawing({ settings, plan }) {
  const max = Math.max(40, niceMax(Math.max(...plan.contacts.map(contact => contact.before))));
  return <Drawing height={312} label={`Each contact carries ${plan.perContactMb.toFixed(1)} megabytes. ${plan.clearedAt === null ? 'The store is not empty after eight contacts.' : `The store is empty after contact ${plan.clearedAt}.`}`}>
    {width => {
      const x = index => 48 + index * (width - 62) / contactCount;
      const slot = (width - 62) / contactCount;
      const y = megabytes => 168 - megabytes * 138 / max;
      const points = [[x(0), y(settings.backlogMb)]];
      plan.contacts.forEach(({ before, after }, index) => points.push([x(index) + slot * 0.55, y(before)], [x(index) + slot * 0.75, y(after)]));
      const minute = value => 14 + value * (width - 34) / 20;
      return <>
        <Note x={14} y={16} anchor="start">Data in the store (MB)</Note>
        {[0, max / 2, max].map(value => <g key={value}><path d={`M48 ${y(value)}H${width - 14}`} stroke={value ? c.grid : c.axis} /><Note x={42} y={y(value) + 5} anchor="end" mono weight={500} tone={c.muted}>{value}</Note></g>)}
        {plan.contacts.map((_, index) => <g key={index}><rect x={x(index) + slot * 0.55} y="30" width={slot * 0.2} height="138" fill={tone.link} fillOpacity=".16" /><Note x={x(index) + slot * 0.65} y={186} mono weight={plan.clearedAt === index + 1 ? 750 : 500} tone={plan.clearedAt === index + 1 ? tone.decision : c.muted}>{index + 1}</Note></g>)}
        <path d={plot([...points, [width - 14, y(plan.contacts.at(-1).after)]])} fill="none" stroke={tone.wait} strokeWidth="2.8" strokeLinejoin="round" />
        <Note x={(48 + width) / 2} y={205} tone={c.muted}>contact number</Note>
        <Note x={14} y={238} anchor="start">Inside one contact</Note>
        <rect x={minute(0)} y="246" width={minute(20) - minute(0)} height="26" fill={tone.idle} fillOpacity=".08" />
        <rect x={minute(0)} y="246" width={minute(Math.min(settings.setupMinutes, settings.contactMinutes)) - minute(0)} height="26" fill={tone.wait} fillOpacity=".5" stroke={tone.wait} />
        {plan.payloadMinutes > 0 && <rect x={minute(settings.setupMinutes)} y="246" width={minute(settings.contactMinutes) - minute(settings.setupMinutes)} height="26" fill={tone.link} fillOpacity=".5" stroke={tone.link} />}
        {[0, 10, 20].map(value => <Note key={value} x={minute(value)} y={290} anchor={value === 0 ? 'start' : value === 20 ? 'end' : 'middle'} mono weight={500} tone={c.muted}>{value === 20 ? '20 min' : value}</Note>)}
      </>;
    }}
  </Drawing>;
}

export default function ContactLab(options) {
  const [settings, set] = useSettings({ backlogMb: 30, contactMinutes: 8, setupMinutes: 3, rateKBps: 20, arrivalMb: 1 }, options);
  const plan = contactPlan(settings);
  return (
    <LabInstrument className="system-lab edge-lab">
      <PlotStage formula="a store emptied in short contacts" status={plan.clearedAt === null ? 'Not empty after 8' : `Empty after ${plan.clearedAt}`} tone={plan.clearedAt === null ? 'danger' : 'success'}>
        <ContactDrawing settings={settings} plan={plan} />
      </PlotStage>
      <Legend items={[['Data in the store', tone.wait], ['Contact, sending', tone.link, 'band'], ['Setting up the connection', tone.wait, 'band']]} />
      <ControlGroup title="Each contact">
        <Slider name="Contact length" value={settings.contactMinutes} min={2} max={20} format={value => value + ' min'} onChange={value => set('contactMinutes', value)} />
        <Slider name="Setup time" value={settings.setupMinutes} min={0} max={8} format={value => value + ' min'} onChange={value => set('setupMinutes', value)} />
        <Slider name="Payload rate" value={settings.rateKBps} min={5} max={40} step={5} format={value => value + ' kB/s'} onChange={value => set('rateKBps', value)} />
      </ControlGroup>
      <ControlGroup title="Data at the site">
        <Slider name="Backlog at the start" value={settings.backlogMb} min={5} max={40} step={5} format={value => value + ' MB'} onChange={value => set('backlogMb', value)} />
        <Slider name="New data between contacts" value={settings.arrivalMb} min={0} max={10} format={value => value + ' MB'} onChange={value => set('arrivalMb', value)} />
      </ControlGroup>
      <div aria-live="polite">
        <p className="edge-event">{plan.payloadMinutes === 0 ? 'The contact ends before the connection is ready. Nothing is sent.' : !plan.shrinks ? 'Each contact carries no more than has arrived since the last one, so the backlog does not shrink.' : plan.clearedAt === null ? 'The backlog shrinks, but eight contacts are not enough.' : `${plan.clearedAt} ${plan.clearedAt === 1 ? 'contact empties' : 'contacts empty'} the store.`}</p>
        <Metrics items={[['One contact carries', quantity(plan.perContactMb, 'MB', 1)], ['Time for data', `${plan.payloadMinutes} of ${settings.contactMinutes} min`], ['New data in between', quantity(settings.arrivalMb, 'MB', 0)]]} />
      </div>
      <p className="lab-caption">Contacts come at a steady rhythm. The upper chart shows them wider than they are.</p>
    </LabInstrument>
  );
}
