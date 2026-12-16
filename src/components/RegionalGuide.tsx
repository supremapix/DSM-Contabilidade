import React from 'react';
import EnhancedSEO from './EnhancedSEO';
import guide from '../data/guia-rmc.json';
import './RegionalGuide.css';
// The same vetted editorial document is rendered into the static page at build time.
// @ts-expect-error Vite resolves the raw HTML import at build time.
import body from '../data/guia-rmc.html?raw';

const editorial = { __html: body };

export default React.memo(function RegionalGuide() {
  return <>
    <EnhancedSEO title={guide.title} description={guide.description} canonicalUrl={'https://www.dsmcontabilidade.digital' + guide.path} type="website" />
    <article className="rmc-guide" dangerouslySetInnerHTML={editorial} />
  </>;
});
