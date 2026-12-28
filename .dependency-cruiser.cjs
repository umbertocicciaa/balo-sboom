/** Le dipendenze puntano solo verso l'interno: infrastructure -> application -> domain. */
const forbid = (name, from, to) => ({ name, severity: 'error', from: typeof from === 'string' ? { path: from } : from, to: { path: to } });

module.exports = {
  forbidden: [
    forbid('domain-e-puro', '^src/domain', '^src/(content|application|infrastructure|main)'),
    forbid('content-usa-solo-domain', '^src/content', '^src/(application|infrastructure|main)'),
    forbid('application-non-conosce-i-dettagli', '^src/application', '^src/(content|infrastructure|main)'),
    forbid('infrastructure-non-conosce-i-contenuti', '^src/infrastructure', '^src/(content|main)'),
    // Le modalità non si conoscono: ciò che serve a entrambe sta fuori dalle loro cartelle.
    forbid('survival-non-conosce-fight', '^src/(domain|application|infrastructure)/.*survival/', '/fight/'),
    forbid('fight-non-conosce-survival', '^src/(domain|application|infrastructure)/.*fight/', '/survival/'),
    forbid('il-comune-non-conosce-le-modalita', { path: '^src/(domain|application|infrastructure)/', pathNot: '/(survival|fight)/' }, '^src/(domain|application|infrastructure)/.*(survival|fight)/'),
    { name: 'no-librerie-nel-core', severity: 'error', from: { path: '^src/(domain|content|application)' }, to: { path: 'node_modules' } },
    { name: 'no-cicli', severity: 'error', from: {}, to: { circular: true, viaOnly: { dependencyTypesNot: ['type-only'] } } },
  ],
  options: { tsPreCompilationDeps: true, tsConfig: { fileName: 'tsconfig.json' }, doNotFollow: { path: 'node_modules' } },
};
