import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import coursePlan from '../../../docs/communications-engineering-course-plan.md?raw';

const models = 'The watershed gauge, relay, channel impairments and field trial evidence are synthetic. Standards illustrations use pinned documents. The independent model checks and the standards inventory are included below. See the [design project](#course/communications-engineering/assessment/watershed-link-review) to apply the assumptions to a decision.';

export default function Sources() {
  return <SourceDocuments
    heading="Communications Engineering sources"
    description="Core curricula, pinned standards and synthetic model provenance."
    documents={[
      ['Models and evidence', models],
      ['Source inventory and curriculum plan', coursePlan],
    ]}
  />;
}
