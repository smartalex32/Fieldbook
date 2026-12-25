import React from 'react';
import { caseScene, browseUrl, granuleRecord } from './content/case.js';
import before from './assets/before.jpg';
import after from './assets/after.jpg';
import './case-browse.css';

const previews = [before, after];

export default function CaseBrowse() {
  return <section className="sar-browse" aria-label="Real Sentinel-1 images of Emilia-Romagna">
    <h3>Sentinel-1 over Emilia-Romagna</h3>
    <p>29 April acquisition · 2 May and 16–17 May floods · 23 May acquisition</p>
    <p>South is at the top and east is on the right, so this is a mirror image of a map. The Apennines are at the top left and the Venice lagoon is at the bottom.</p>
    <div className="sar-panels">
      {caseScene.products.slice(0, 2).map((product, i) => <figure key={product.id}>
        <img src={previews[i]} alt={`Sentinel-1 archive preview for ${product.day}, with south at the top and east on the right. The Apennines are at the top left, the Venice lagoon is at the bottom and the dark Adriatic Sea is on the right.`}
          width="1024" height="648" loading="lazy" decoding="async" />
        <figcaption>
          <strong>{product.day} · {product.start} UTC</strong>
          <br />{product.role} · {caseScene.direction} track {caseScene.track} · frame {caseScene.frame}
          <br /><a href={granuleRecord(product.id)}>{product.id}</a>
          <br /><a href={browseUrl(product.id)}>Archive browse image</a>
        </figcaption>
      </figure>)}
    </div>
    <p>Contains modified Copernicus Sentinel data 2023. Browse visualisations via Alaska Satellite Facility. The original archive JPEGs use an unspecified display scale and channel recipe. Use them to recognise the coastline and shared footprint. Quantitative brightness, mapped flood extent and change require calibrated, aligned measurements.</p>
  </section>;
}
