import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/computer-vision-image-processing-course-plan.md?raw';
import basinFixture from './examples/basin-monitoring.py?url&no-inline';

const sourcesStart = plan.indexOf('## Sources');
const coverageStart = plan.indexOf('## Coverage map');
const outlineStart = plan.indexOf('## Outline');

export default function Sources() {
  return <>
    <SourceDocuments heading="Computer Vision & Image Processing sources"
      description="Find the source curricula, primary reference documents and topic coverage."
      documents={[
        ['References and inspection dates', plan.slice(sourcesStart, coverageStart)],
        ['Curriculum coverage', plan.slice(coverageStart, outlineStart)],
      ]} />
    <section className="markdown">
      <h2>Basin monitoring capstone fixture</h2>
      <p>Run the fixture with Python, NumPy and OpenCV. The script builds four synthetic scenes and checks the expected measurement outcomes.</p>
      <p><a href={basinFixture} download="basin-monitoring.py">Download the basin monitoring Python fixture</a></p>
    </section>
  </>;
}
