import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { captions } from './content/diagrams.js';
import framing from './figures/framing.jsx';
import inductiveBiases from './figures/inductive-biases.jsx';
import transformers from './figures/transformers.jsx';
import adaptation from './figures/adaptation.jsx';
import alignment from './figures/alignment.jsx';
import generation from './figures/generation.jsx';
import reinforcement from './figures/reinforcement.jsx';
import operations from './figures/operations.jsx';
import networks from './figures/networks.jsx';
import supervised from './figures/supervised.jsx';
import trees from './figures/trees.jsx';
import unsupervised from './figures/unsupervised.jsx';
import validation from './figures/validation.jsx';

const drawings = { ...framing, ...supervised, ...validation, ...trees, ...unsupervised, ...networks, ...inductiveBiases, ...transformers, ...adaptation, ...alignment, ...generation, ...reinforcement, ...operations };

export default function Illustration({ lesson, figure = lesson.id }) {
  const [title, caption] = captions[figure];
  const [height, Drawing] = drawings[figure];
  return (
    <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone>
      <Drawing />
    </StaticFigure>
  );
}
