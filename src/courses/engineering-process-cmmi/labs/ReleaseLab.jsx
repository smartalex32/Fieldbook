import React, { useState } from 'react';
import { Commits, ControlGroup, Drawing, Mark, PlotStage, ProjectLab, Segmented, Status, tone } from './parts.jsx';
import { releaseCheck, revisions } from './release-model.js';

const options = revisions.map(revision => [revision, 'r' + revision]);

export default function ReleaseLab() {
  const [review, setReview] = useState(43);
  const [check, setCheck] = useState(43);
  const [released, setReleased] = useState(44);
  const { reviewed, checked, ready } = releaseCheck({ review, check, released });
  const result = ready ? `The decision and the check both belong to r${released}. This package may go out.`
    : reviewed ? `The reviewer saw r${released}, but the check ran on r${check}. Run it again on r${released}.`
      : checked ? `The check ran on r${released}, but the reviewer saw r${review}. Ask for a decision on r${released}.`
        : `Nobody has reviewed or checked r${released}. A tick on another revision does not carry over.`;
  return <ProjectLab result={result}
    items={[['Decision fits the package', reviewed ? 'Yes' : 'No'], ['Check fits the package', checked ? 'Yes' : 'No'], ['May be released', ready ? 'Yes' : 'No']]}
    caption="r42, r43 and r44 are three saved versions in order. Under Tarn’s rule both records must name the version in the package. Even a small later edit makes a new version. The records are invented.">
    <PlotStage formula="Which version does each record name?" status={ready ? 'all agree' : 'mismatch'} tone={ready ? 'primary' : 'warning'}>
      <Drawing height={226} maxWidth={560} label={`The review names r${review}, the check names r${check} and the package holds r${released}.`}>{width => {
        const gap = Math.min(150, width * 0.29);
        const left = width * 0.6 - gap;
        const x = revision => left + (revision - 42) * gap;
        const row = (y, name, revision, fits, below) => { const color = below ? tone.work : fits ? tone.proof : tone.fault; return <g><Mark x={8} y={y + 5} anchor="start" weight={700} color={color}>{name}</Mark><path d={below ? `M${x(revision)} ${y - 14}V146` : `M${x(revision) + (name === 'review' ? -5 : 5)} ${y + 12}V102`} stroke={color} strokeWidth="2.8" strokeDasharray={fits || below ? undefined : '5 4'} />{below ? <><rect x={x(revision) - 24} y={y - 14} width="48" height="30" rx="4" fill={color} fillOpacity=".24" stroke={color} strokeWidth="2.2" /><path d={`M${x(revision) - 24} ${y - 4}H${x(revision) + 24}`} stroke={color} strokeWidth="1.6" /></> : <Status x={x(revision) + (name === 'review' ? -5 : 5)} y={y} is={fits ? 'yes' : 'no'} r={11} />}</g>; };
        return <><rect x={x(released) - gap * 0.4} y="8" width={gap * 0.8} height="210" rx="8" fill={tone.work} fillOpacity=".08" />{row(28, 'review', review, reviewed)}{row(62, 'check', check, checked)}<Commits x={left} y={114} gap={gap} names={options.map(option => option[1])} strong={['r' + released]} />{row(190, 'package', released, true, true)}</>;
      }}</Drawing>
    </PlotStage>
    <ControlGroup title="Move each record">
      <Segmented label="Reviewer saw" value={review} options={options} onChange={setReview} />
      <Segmented label="Check ran on" value={check} options={options} onChange={setCheck} />
      <Segmented label="Package holds" value={released} options={options} onChange={setReleased} />
    </ControlGroup>
  </ProjectLab>;
}
