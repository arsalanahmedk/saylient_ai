'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');

const engine = require('../lib/call-engine.js');

const SAMPLES = [
  ['late_payment', 'The payment is late again, the invoice is still pending.'],
  ['deadline_extension', 'Why is it delayed? I need it by Friday.'],
  ['scope_creep', 'While you are at it, can you also add a booking page?'],
  ['revision_limit', 'Please revise this again, change the design once more.'],
  ['low_budget_offer', 'That is too expensive for us, our budget is low.'],
  ['ghosting_followup', 'Sorry for the late reply, I was busy with another launch.'],
  ['rude_client', 'This is terrible, I am very unhappy with the quality.'],
  ['refund_demand', 'I want a refund, please return my money.'],
  ['boundary_setting', 'Can you work on Sunday and share your personal number?'],
  ['negotiation', 'Can we meet halfway and find a middle ground on this?'],
  ['thanks_and_closing', 'Thank you, this is great work. That is all from my side.'],
];

test('each scenario sample is detected with a reply in every tone', () => {
  for (const [expected, sentence] of SAMPLES) {
    const result = engine.analyzeSentence(sentence);
    assert.equal(result.scenario, expected, sentence + ' -> ' + result.scenario);
    assert.ok(result.scenarioLabel.length > 0);
    assert.ok(engine.STRATEGY_LABELS[result.strategy], 'valid strategy');
    assert.ok(result.confidence > 0.25 && result.confidence <= 0.95);
    for (const tone of engine.TONES) {
      assert.ok(result.replies[tone].length > 10, expected + '/' + tone);
      assert.ok(!result.replies[tone].includes('{'), 'no unfilled slot');
    }
  }
});

test('all 11 brief scenarios exist in the engine', () => {
  assert.deepEqual(engine.SCENARIO_KEYS.slice().sort(), [
    'boundary_setting',
    'deadline_extension',
    'ghosting_followup',
    'late_payment',
    'low_budget_offer',
    'negotiation',
    'refund_demand',
    'revision_limit',
    'rude_client',
    'scope_creep',
    'thanks_and_closing',
  ]);
});

test('amount said by the client is reused, never invented', () => {
  const withAmount = engine.analyzeSentence('Can you do it for $200? Our budget is low.');
  assert.equal(withAmount.scenario, 'low_budget_offer');
  assert.ok(withAmount.replies.professional.includes('$200'));

  const without = engine.analyzeSentence('Our budget is low, that is too expensive.');
  assert.ok(!/\$\s?\d/.test(without.replies.professional), 'no invented amount');
});

test('roman urdu phrases are detected', () => {
  assert.equal(
    engine.analyzeSentence('Payment kab milegi, paisay nahi aaye abhi tak').scenario,
    'late_payment',
  );
  assert.equal(
    engine.analyzeSentence('Ye bhi add kar do, chhota sa kaam hai').scenario,
    'scope_creep',
  );
  assert.equal(
    engine.analyzeSentence('Paisa wapas kar do, refund kar do').scenario,
    'refund_demand',
  );
});

test('unmatched sentence gets an honest general reply, low confidence', () => {
  const result = engine.analyzeSentence('The weather in London is quite cold this week.');
  assert.equal(result.scenario, 'general');
  assert.ok(result.confidence <= 0.3);
  for (const tone of engine.TONES) assert.ok(result.replies[tone].length > 10);
});

test('empty and non-string input never throw', () => {
  for (const input of ['', '   ', null, undefined, 42]) {
    const result = engine.analyzeSentence(input);
    assert.equal(result.scenario, 'general');
  }
});

test('refund beats generic payment wording (specificity order)', () => {
  const result = engine.analyzeSentence('I want a refund of the payment, money back please.');
  assert.equal(result.scenario, 'refund_demand');
});
