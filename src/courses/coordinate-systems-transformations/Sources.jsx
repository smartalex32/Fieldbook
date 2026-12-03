import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/coordinate-systems-transformations-course-plan.md?raw';
import { sources } from './content/sources.js';

const bibliography = groups => groups.map(({ label, url }) => '- [' + label + '](' + url + ')').join('\n');
const coverage = plan.slice(plan.indexOf('## Coverage map'), plan.indexOf('## Outline')).trim();

export default function Sources() {
  return <SourceDocuments heading="Sources for Coordinate Systems & Transformations"
    description="Public texts, standards and library documentation behind the lessons. Station data, lab scenarios and capstone fixtures are synthetic."
    documents={[
      ['Coordinate representations and rigid motion', bibliography([sources.vectors, sources.polar, sources.spatial, sources.rigid])],
      ['Rotation conventions and interpolation', bibliography([sources.euler, sources.lock, sources.quaternion, sources.slerp, sources.ros])],
      ['Earth reference frames, height and time', bibliography([sources.wgs, sources.geocentric, sources.vertical, sources.topocentric, sources.iers, sources.spice])],
      ['Uncertainty and numeric representation', bibliography([sources.uncertainty, sources.binary])],
      ['Curriculum coverage', coverage],
    ]} />;
}
