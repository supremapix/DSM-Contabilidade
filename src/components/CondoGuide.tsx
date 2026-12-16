import React from 'react';
import EnhancedSEO from './EnhancedSEO';
import guides from '../data/condominios.json';
import './RegionalGuide.css';
import './CondoGuide.css';

export const condoRoutes = guides.map(page => ({
  ...page,
  editorial: { __html: page.body }
}));

export default React.memo(function CondoGuide({ guide }: { guide: typeof condoRoutes[number] }) {
  return <>
    <EnhancedSEO title={guide.title} description={guide.description} canonicalUrl={'https://www.dsmcontabilidade.digital' + guide.path} type="website" />
    <article className="rmc-guide condo-guide" dangerouslySetInnerHTML={guide.editorial} />
  </>;
});
