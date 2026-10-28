const {test} = require('node:test');
const assert = require('node:assert/strict');
const C = require('../extension/core.js');

const cases = [
  ['$20,000 signing bonus. Base salary: $120,000 per year', [[120000,120000,'year']]],
  ['Base salary: $120,000 per year plus $10,000 bonus', [[120000,120000,'year']]],
  ['Base salary: $120,000 per year + $10,000 bonus', [[120000,120000,'year']]],
  ['Annual salary: $120,000. Monthly bonus: $1,000', [[120000,120000,'year']]],
  ['Annual salary: $120,000, monthly bonus: $1,000', [[120000,120000,'year']]],
  ['Annual salary: $120,000 plus a monthly bonus of $1,000', [[120000,120000,'year']]],
  ['Monthly bonus: $1,000. Annual base salary: $120,000', [[120000,120000,'year']]],
  ['Monthly bonus: $1,000; annual base salary: $120,000', [[120000,120000,'year']]],
  ['$120,000 annual base salary plus $20,000 signing bonus', [[120000,120000,'year']]],
  ['Base salary: $120,000 annually; bonus: $20,000 annually', [[120000,120000,'year']]],
  ['Pay: $57.52 - $80.36/hour. Annual bonus: $10,000', [[119641.6,167148.8,'hour']]],
  ['Base salary: $120,000.00 per year + $20,000.00 equity', [[120000,120000,'year']]],
  ['Salary: CAD $120,000 per year; US base salary: USD $130,000 per year', [[130000,130000,'year']]],
  ['Base salary: $120,000 per year; Canadian salary: CAD $130,000 per year', [[120000,120000,'year']]],
  ['Base salary: $120,000 per year\nBonus: $20,000 annually', [[120000,120000,'year']]],
  ['$20,000 signing bonus per year', []],
  ['$200,000 total compensation annually', []],
  ['Base salary: $120,000 - $150,000 per year', [[120000,150000,'year']]],
  ['Salary: $120k-150k annually', [[120000,150000,'year']]],
  ['Base pay: $10,000 monthly', [[120000,120000,'month']]],
  ['Pay: $2,000 per week', [[104000,104000,'week']]],
  ['Daily base pay: $500', [[130000,130000,'day']]],
  ['Salary range: $120,000 - $150,000', [[120000,150000,'year']]],
  ['Annual salary: $120,000, paid monthly', [[120000,120000,'year']]]
];

for (const [text, expected] of cases) test(`amount-local compensation context: ${text}`, () => {
  assert.deepEqual(C.salaryCandidates(text).map(s => [s.min,s.max,s.unit]), expected);
});

test('bonus addition is not an open-ended salary floor', () => {
  for (const text of ['Base salary: $120,000 per year + $10,000 bonus', 'Base salary: $120,000 + bonus']) {
    const candidates = C.salaryCandidates(text);
    assert.equal(candidates.length, 1);
    assert.equal(candidates[0].openEnded, false);
  }
  for (const text of ['Salary: $120,000+ annually', 'Salary: $120,000 and above annually', 'Salary: $120,000 per year or more']) {
    assert.equal(C.salaryCandidates(text)[0].openEnded, true, text);
  }
});
