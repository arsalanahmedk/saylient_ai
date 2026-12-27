/* SaylientAI extension — local call suggestion engine (pure module).
 *
 * No chrome APIs, no DOM, no network. Runs entirely on-device in the
 * side panel: it watches completed transcript sentences from a live
 * call, detects the client-communication scenario, picks a Brown &
 * Levinson (1987) politeness strategy, and returns a "say this"
 * reply in four tones (Professional / Friendly / Firm / Short).
 *
 * This is a rule-based baseline in the same spirit as the backend
 * engine (apps/api/app/services/analysis_engine.py): weighted keyword
 * phrases, honest confidence from match strength, and replies that
 * reuse only facts present in the sentence itself (an amount or a
 * date the client actually said) — never invented facts.
 *
 * Patterns cover English plus common Roman Urdu phrasings, because
 * calls are often mixed-language. A sentence with no clear scenario
 * still gets a safe general reply (acknowledge + clarify) so the
 * user is never left with an empty screen mid-call.
 */

(function (global) {
  'use strict';

  var TONES = ['professional', 'friendly', 'firm', 'short'];

  var STRATEGY_LABELS = {
    bald_on_record: 'Bald on record — direct and clear',
    positive_politeness: 'Positive politeness — warmth and shared goals',
    negative_politeness: 'Negative politeness — hedged, respects their time',
    off_record: 'Off record — a gentle hint',
  };

  /* Each scenario: label, strategy, why (one honest line shown in the
   * UI), weighted phrases, and the four spoken replies. Replies are
   * written to be said out loud on a call, so they are shorter than
   * written-message drafts. {amount} / {date} slots are filled only
   * when the client actually said that fact; otherwise a generic
   * variant is used. */
  var SCENARIOS = {
    late_payment: {
      label: 'Late payment',
      strategy: 'negative_politeness',
      why: 'Money talk constrains the client, so the reply hedges and asks for a date instead of demanding.',
      phrases: [
        ['payment is late', 3], ['haven\'t paid', 3], ['have not paid', 3],
        ['didn\'t pay', 3], ['payment pending', 3], ['invoice', 2],
        ['overdue', 3], ['still waiting for the payment', 3],
        ['when will you pay', 2], ['pay you', 1.5], ['payment', 1.5],
        ['paisay nahi', 3], ['payment nahi', 3], ['payment kab', 2.5],
        ['paisay kab', 2.5], ['udhaar', 2],
      ],
      replies: {
        professional: 'Thank you for letting me know. Could you please confirm the date the payment will be sent, so I can plan the remaining work accordingly?',
        friendly: 'No problem at all, these things happen. Just let me know roughly when the payment will come through, and we are good.',
        firm: 'I understand, but this payment is now overdue. Please confirm a firm date today so we can keep the project moving.',
        short: 'Could you confirm the payment date, please?',
      },
    },
    deadline_extension: {
      label: 'Deadline pressure',
      strategy: 'negative_politeness',
      why: 'Deadline pressure constrains time on both sides, so the reply commits to an update and asks for room politely.',
      phrases: [
        ['deadline', 2.5], ['need it by', 3], ['need this by', 3],
        ['why is it delayed', 3], ['why the delay', 3], ['taking too long', 3],
        ['when will it be done', 2.5], ['when will you deliver', 2.5],
        ['delivery date', 2], ['hurry', 2], ['as soon as possible', 2],
        ['asap', 2], ['urgent', 1.5], ['late ho', 2.5], ['jaldi', 2],
        ['kab tak', 2], ['time par', 1.5],
      ],
      replies: {
        professional: 'I understand the urgency, and I am sorry for the delay. I will send you a clear progress update today, and I will confirm a delivery time I can honestly meet.',
        friendly: 'You are right to ask, sorry about the wait. Let me check exactly where things stand and update you today itself.',
        firm: 'I hear you. Rushing this will hurt the quality, so I will confirm a realistic delivery time today and stick to it.',
        short: 'Sorry for the delay — I will confirm the delivery time today.',
      },
    },
    scope_creep: {
      label: 'Scope creep',
      strategy: 'negative_politeness',
      why: 'Extra work is a new imposition, so the reply separates it from the agreed scope without refusing outright.',
      phrases: [
        ['also add', 2.5], ['one more thing', 2.5], ['while you are at it', 3],
        ['while you\'re at it', 3], ['extra feature', 3], ['additional feature', 3],
        ['can you also', 2], ['also make', 2], ['also do', 2],
        ['small change', 1.5], ['just add', 2.5], ['add kar do', 2.5],
        ['ye bhi', 2], ['aur ye', 1.5], ['extra kaam', 2.5],
      ],
      replies: {
        professional: 'That is a good idea. It sits outside the scope we agreed, so let me note it as a separate task and share the time and cost for it before I start.',
        friendly: 'Sure, we can do that too. Let me just check how much extra time it needs, and I will confirm before starting.',
        firm: 'I am happy to add it, but it is outside the agreed scope, so it will be a separate paid task. Shall I send you the estimate?',
        short: 'That is extra scope — I will send a quick estimate first.',
      },
    },
    revision_limit: {
      label: 'Revision limit',
      strategy: 'negative_politeness',
      why: 'Endless revisions impose on your time; the reply offers one focused round and asks for consolidated feedback.',
      phrases: [
        ['change it again', 3], ['another revision', 3], ['revise', 2],
        ['revision', 2], ['redo', 2.5], ['do it again', 2.5],
        ['still not right', 2.5], ['change the design', 2],
        ['phir se change', 3], ['dobara', 2], ['theek nahi', 2],
      ],
      replies: {
        professional: 'Of course. To make this round count, could you please share all the changes together in one list? Then I will apply them in a single revision.',
        friendly: 'No worries, let us fix it. Send me everything you want changed in one go, and I will sort it out.',
        firm: 'We have already used the included revisions, so this round will be billed separately. Please share the full list and I will confirm the cost.',
        short: 'Please share all changes together, and I will do one clean revision.',
      },
    },
    low_budget_offer: {
      label: 'Low budget offer',
      strategy: 'negative_politeness',
      why: 'Budget talk threatens face on both sides, so the reply adjusts scope instead of simply refusing the price.',
      phrases: [
        ['budget is low', 3], ['low budget', 3], ['too expensive', 3],
        ['can you do it for', 3], ['discount', 2.5], ['cheaper', 2.5],
        ['lower the price', 3], ['reduce the price', 3], ['best price', 2],
        ['afford', 2], ['budget', 1.5], ['paisay kam', 3],
        ['kam kar do', 2.5], ['mehenga', 2.5], ['rate kam', 2.5],
      ],
      replies: {
        professional: 'I understand the budget limit. Rather than lowering the quality, I can adjust the scope so it fits your budget. Shall I share what is possible within it?',
        friendly: 'I get it, budgets are tight. Let us see what we can include comfortably in your budget without cutting corners.',
        firm: 'My rate reflects the quality and support included, so I cannot reduce it. I can reduce the scope to match your budget instead.',
        short: 'I can adjust the scope to fit your budget.',
      },
      repliesWithAmount: {
        professional: 'I understand {amount} is your budget. Rather than lowering the quality, I can adjust the scope so it fits within {amount}. Shall I share what is possible?',
        friendly: 'I get it, {amount} is the limit. Let us see what we can comfortably include within that.',
        firm: 'I cannot do the full scope for {amount}, but I can offer a reduced scope that fits it properly.',
        short: 'For {amount}, I can offer a reduced scope.',
      },
    },
    ghosting_followup: {
      label: 'Client back after silence',
      strategy: 'positive_politeness',
      why: 'The client returning is a chance to rebuild warmth; the reply welcomes them back without blame.',
      phrases: [
        ['sorry for the late reply', 3], ['sorry for late reply', 3],
        ['sorry for the delay in replying', 3], ['was busy', 2],
        ['been busy', 2], ['back now', 2], ['long time', 2],
        ['sorry i disappeared', 3], ['der se jawab', 3],
        ['masroof tha', 2.5], ['masroof thi', 2.5],
      ],
      replies: {
        professional: 'No problem at all, thank you for getting back to me. Shall we pick up from where we left off? I can summarise the next step for you.',
        friendly: 'Welcome back, good to hear from you. No worries about the gap — shall we continue from where we stopped?',
        firm: 'Thank you for replying. To keep things on track, could we confirm the next step and timeline today?',
        short: 'Welcome back — shall we continue from where we left off?',
      },
    },
    rude_client: {
      label: 'Rude or unhappy client',
      strategy: 'positive_politeness',
      why: 'Criticism threatens positive face; the reply stays calm, shows shared goals, and asks for specifics.',
      phrases: [
        ['this is useless', 3], ['useless', 2.5], ['terrible', 3],
        ['worst', 3], ['very bad', 3], ['not happy', 2.5],
        ['unhappy', 2.5], ['disappointed', 2.5], ['ridiculous', 3],
        ['unacceptable', 3], ['waste of money', 3], ['poor quality', 3],
        ['bekar', 3], ['bohat bura', 3], ['ghatiya', 3],
      ],
      replies: {
        professional: 'I am sorry this has not met your expectations. Please tell me specifically what is not working, and I will address it properly — I want this to be right for you.',
        friendly: 'I am really sorry you feel that way. Let us look at it together — point me to the exact parts, and I will fix them.',
        firm: 'I understand you are unhappy, and I want to resolve it. Let us go through the specific issues one by one so I can act on them.',
        short: 'I am sorry — please point me to the exact issues and I will fix them.',
      },
    },
    refund_demand: {
      label: 'Refund demand',
      strategy: 'negative_politeness',
      why: 'A refund demand is high-imposition; the reply slows things down, offers a fix first, and avoids an instant yes or no.',
      phrases: [
        ['refund', 3.5], ['money back', 3.5], ['return my money', 3.5],
        ['want my money', 3], ['paisay wapas', 3.5], ['refund kar do', 3.5],
      ],
      replies: {
        professional: 'I understand your concern. Before we decide on a refund, please give me a chance to review what went wrong and fix it. If we still cannot resolve it, we will discuss the refund fairly.',
        friendly: 'I hear you, and I am sorry it came to this. Let me first try to put it right — if that does not work, we will talk about the refund openly.',
        firm: 'Let us review the delivered work against our agreement first. If something agreed is missing, I will fix it or we will settle it fairly.',
        short: 'Please let me review and try to fix it first, then we decide fairly.',
      },
    },
    boundary_setting: {
      label: 'Boundary crossing',
      strategy: 'negative_politeness',
      why: 'Out-of-hours or personal-channel requests impose on your time; the reply states the boundary kindly and offers an alternative.',
      phrases: [
        ['work on sunday', 3], ['work on the weekend', 3], ['weekend par', 3],
        ['call me at night', 3], ['available at night', 3],
        ['personal number', 3], ['whatsapp number', 2], ['24/7', 3],
        ['any time', 1.5], ['raat ko', 2.5], ['chutti', 2],
        ['sunday ko', 2.5], ['har waqt', 2.5],
      ],
      replies: {
        professional: 'I keep my working hours for project work so I can give it full focus. Please send the details here, and I will pick them up first thing in my next working session.',
        friendly: 'I am offline at that time, but send me everything here and I will jump on it as soon as I am back.',
        firm: 'I am not available outside my working hours. Please share it in writing here, and I will handle it in the next session.',
        short: 'I am offline then — please send it here and I will pick it up next session.',
      },
    },
    negotiation: {
      label: 'Negotiation',
      strategy: 'positive_politeness',
      why: 'Negotiation works through shared benefit; the reply looks for a middle ground instead of a flat no.',
      phrases: [
        ['meet me halfway', 3], ['meet halfway', 3], ['middle ground', 3],
        ['your best offer', 2.5], ['final price', 2.5], ['deal', 1.5],
        ['negotiate', 2.5], ['some flexibility', 2.5], ['flexible', 1.5],
        ['beech ka rasta', 3], ['kuch kam', 2],
      ],
      replies: {
        professional: 'I am open to finding a middle ground that works for both of us. If we adjust the scope slightly, I can come closer to your number.',
        friendly: 'Let us meet in the middle. Tell me what matters most to you, and I will shape the offer around it.',
        firm: 'I can be flexible on scope or timeline, but the rate itself is firm. Which adjustment works better for you?',
        short: 'Let us find a middle ground — scope or timeline can flex.',
      },
    },
    thanks_and_closing: {
      label: 'Thanks and closing',
      strategy: 'positive_politeness',
      why: 'Gratitude is a warmth moment; the reply returns it and leaves the door open for future work.',
      phrases: [
        ['thank you', 2.5], ['thanks', 2], ['great work', 3],
        ['excellent work', 3], ['well done', 3], ['good job', 2.5],
        ['appreciate it', 2.5], ['that is all', 2], ['that\'s all', 2],
        ['shukriya', 3], ['bohat acha', 2.5], ['zabardast', 2.5],
      ],
      replies: {
        professional: 'Thank you, I really appreciate that. It was a pleasure working with you — please reach out any time you need help with the next phase.',
        friendly: 'Thank you so much, that means a lot. I enjoyed working on this with you — keep me in mind for the next project.',
        firm: 'Thank you. To close this out cleanly, I will send the final files and summary today.',
        short: 'Thank you — it was a pleasure working with you.',
      },
    },
  };

  var GENERAL = {
    label: 'General reply',
    strategy: 'bald_on_record',
    why: 'No strong scenario signal, so a clear acknowledgement plus a clarifying question keeps the call moving.',
    replies: {
      professional: 'Thank you for explaining that. Could you please share a little more detail, so I can respond accurately?',
      friendly: 'Got it, thanks for telling me. Can you walk me through it once more, just so I am sure I understood?',
      firm: 'I want to get this right. Please confirm the exact requirement, and I will give you a clear answer.',
      short: 'Could you share a bit more detail, please?',
    },
  };

  var AMOUNT_RE = /(\$|£|€|Rs\.?|PKR|USD)\s?(\d[\d,]*(?:\.\d{1,2})?)/i;
  var DATE_RE = /\b(today|tomorrow|next week|this week|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i;

  function phraseScore(text, phrases) {
    var score = 0;
    var matched = [];
    var lower = ' ' + text.toLowerCase().replace(/\s+/g, ' ') + ' ';
    for (var i = 0; i < phrases.length; i++) {
      var phrase = phrases[i][0];
      var weight = phrases[i][1];
      if (lower.indexOf(phrase) !== -1) {
        score += weight;
        matched.push(phrase);
      }
    }
    return { score: score, matched: matched };
  }

  function fillSlots(template, facts) {
    return template
      .replace(/\{amount\}/g, facts.amount || '')
      .replace(/\{date\}/g, facts.date || '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* Analyse one completed transcript sentence.
   * Returns { scenario, scenarioLabel, strategy, strategyLabel, why,
   *           confidence (0..1, honest), matched, replies {tone: text} } */
  function analyzeSentence(rawText) {
    var text = typeof rawText === 'string' ? rawText.trim() : '';
    var bestKey = null;
    var bestScore = 0;
    var bestMatched = [];
    Object.keys(SCENARIOS).forEach(function (key) {
      var result = phraseScore(text, SCENARIOS[key].phrases);
      if (result.score > bestScore) {
        bestScore = result.score;
        bestKey = key;
        bestMatched = result.matched;
      }
    });

    var amountMatch = text.match(AMOUNT_RE);
    var dateMatch = text.match(DATE_RE);
    var facts = {
      amount: amountMatch
        ? (['$', '£', '€'].indexOf(amountMatch[1]) !== -1
          ? amountMatch[1] + amountMatch[2]
          : amountMatch[1].replace(/\.$/, '') + ' ' + amountMatch[2])
        : null,
      date: dateMatch ? dateMatch[1].toLowerCase() : null,
    };

    var def = bestKey && bestScore >= 1.5 ? SCENARIOS[bestKey] : GENERAL;
    var scenario = bestKey && bestScore >= 1.5 ? bestKey : 'general';
    var source = (facts.amount && def.repliesWithAmount) ? def.repliesWithAmount : def.replies;

    var replies = {};
    TONES.forEach(function (tone) {
      replies[tone] = fillSlots(source[tone], facts);
    });

    /* Saturating confidence, same shape as the backend engine: a
     * single weak match stays honest instead of claiming certainty. */
    var confidence = scenario === 'general'
      ? 0.25
      : Math.min(0.95, 0.35 + 0.55 * (1 - Math.exp(-bestScore / 2)));

    return {
      scenario: scenario,
      scenarioLabel: def.label,
      strategy: def.strategy,
      strategyLabel: STRATEGY_LABELS[def.strategy],
      why: def.why,
      confidence: Math.round(confidence * 100) / 100,
      matched: bestMatched,
      replies: replies,
    };
  }

  var api = {
    analyzeSentence: analyzeSentence,
    TONES: TONES.slice(),
    SCENARIO_KEYS: Object.keys(SCENARIOS),
    STRATEGY_LABELS: STRATEGY_LABELS,
  };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.SaylientCallEngine = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
