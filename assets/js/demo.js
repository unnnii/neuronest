(function () {
  'use strict';

  var stage = document.querySelector('[data-demo-stage]');
  if (!stage || !stage._scan) return;

  var scan = stage._scan;
  var weekRange = document.getElementById('week');
  var weekOutputs = document.querySelectorAll('[data-week-output]');
  var scenarioInputs = document.querySelectorAll('input[name="scenario"]');
  var channelInputs = document.querySelectorAll('input[name="channel"]');
  var flagTag = stage.querySelector('[data-scan-flag]');
  var readout = {
    sense: document.querySelector('[data-readout="sense"]'),
    analysis: document.querySelector('[data-readout="analysis"]'),
    team: document.querySelector('[data-readout="team"]')
  };
  var decision = document.querySelector('[data-decision]');
  var decisionHint = document.querySelector('[data-decision-hint]');
  var decideButtons = decision ? Array.prototype.slice.call(decision.querySelectorAll('[data-decide]')) : [];
  var resetButton = decision ? decision.querySelector('[data-reset]') : null;

  var state = {
    week: parseInt(weekRange.value, 10),
    scenario: 'typical',
    channels: { brain: true, heart: true, temp: true, fluid: true },
    decision: null
  };

  function currentScenario() {
    var checked = document.querySelector('input[name="scenario"]:checked');
    return checked ? checked.value : 'typical';
  }

  function activeChannelCount() {
    return Object.keys(state.channels).filter(function (key) { return state.channels[key]; }).length;
  }

  function setColumn(name, text, tone) {
    var col = readout[name];
    if (!col) return;
    var textNode = col.querySelector('.readout__text');
    if (textNode) textNode.textContent = text;
    col.setAttribute('data-state', tone || 'on');
  }

  function updateDecisionUI() {
    if (!decision) return;
    var showDecision = state.scenario === 'review';
    decision.hidden = !showDecision;
    if (!showDecision) return;
    decideButtons.forEach(function (button) { button.hidden = state.decision !== null; });
    resetButton.hidden = state.decision === null;
    if (state.decision === 'treat') {
      decisionHint.textContent = 'Simulated decision recorded. The affected region is now shown as resolved.';
    } else if (state.decision === 'watch') {
      decisionHint.textContent = 'Simulated decision recorded: keep watching, recheck at the next visit.';
    } else {
      decisionHint.textContent = 'Simulated clinician view. Choose what happens next. Nothing leaves this page.';
    }
  }

  function update() {
    var n = activeChannelCount();
    var week = state.week;
    var flagged = state.scenario === 'review';
    var treated = flagged && state.decision === 'treat';

    scan.setWeek(week);
    scan.setFlagged(flagged && !treated);
    scan.setTreated(treated);
    if (flagTag) {
      flagTag.hidden = !flagged;
      flagTag.textContent = treated ? 'Region treated (simulated)' : 'Region flagged for review';
      flagTag.classList.toggle('scan-flag--treated', treated);
    }
    stage.setAttribute('data-flagged', String(flagged && !treated));
    stage.setAttribute('data-treated', String(treated));

    weekOutputs.forEach(function (output) { output.textContent = 'Week ' + week; });

    if (n === 0) {
      setColumn('sense', 'No channels are on. Raise at least one signal for this simulation to read.', 'off');
      setColumn('analysis', 'Nothing to compare while every channel is switched off.', 'off');
      setColumn('team', 'No alert can form without a signal. Turn a channel back on to continue.', 'off');
    } else if (flagged) {
      if (treated) {
        setColumn('sense', n + ' of 4 channels active. The treated region sits back inside this baby’s learned range for week ' + week + '.', 'on');
        setColumn('analysis', 'The previously flagged region now shows a usual pattern. This response is simulated.', 'on');
      } else {
        setColumn('sense', n + ' of 4 channels active. One pattern sits outside this baby’s learned range for week ' + week + '.', 'on');
        setColumn('analysis', 'The model flags a region for review. It offers a question, not a diagnosis.', 'warm');
      }
      if (treated) {
        setColumn('team', 'Simulated decision: treatment approved. The affected region is shown as resolved.', 'on');
      } else if (state.decision === 'watch') {
        setColumn('team', 'Simulated decision: no treatment yet. Keep watching and recheck.', 'on');
      } else {
        setColumn('team', 'Alert sent to the care team. A clinician reviews before anything happens.', 'warm');
      }
    } else {
      setColumn('sense', n + ' of 4 channels active. Simulated signals sit inside this baby’s usual range for week ' + week + '.', 'on');
      if (n === 4) {
        setColumn('analysis', 'The on-device model compares this week with the learned baseline. No drift is flagged.', 'on');
      } else {
        setColumn('analysis', 'The model compares what it can see. A partial picture may miss a quiet change.', 'warm');
      }
      setColumn('team', 'No alert. Routine care continues as planned.', 'on');
    }
    updateDecisionUI();
  }

  function paintRange() {
    var min = Number(weekRange.min), max = Number(weekRange.max);
    var percent = ((state.week - min) / (max - min)) * 100;
    weekRange.style.setProperty('--fill', percent + '%');
  }

  weekRange.addEventListener('input', function () {
    state.week = parseInt(weekRange.value, 10);
    state.decision = null;
    paintRange();
    update();
  });

  scenarioInputs.forEach(function (input) {
    input.addEventListener('change', function () {
      if (!input.checked) return;
      state.scenario = input.value;
      state.decision = null;
      update();
    });
  });

  channelInputs.forEach(function (input) {
    input.addEventListener('change', function () {
      state.channels[input.value] = input.checked;
      state.decision = null;
      update();
    });
  });

  decideButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      state.decision = button.getAttribute('data-decide');
      update();
      if (resetButton) resetButton.focus();
    });
  });

  if (resetButton) {
    resetButton.addEventListener('click', function () {
      state.decision = null;
      state.scenario = 'typical';
      scenarioInputs.forEach(function (input) { input.checked = input.value === 'typical'; });
      update();
      var typical = document.querySelector('input[name="scenario"][value="typical"]');
      var label = typical ? typical.closest('.segment') : null;
      if (label) label.focus();
      var first = typical || null;
      if (first) first.focus();
    });
  }

  state.scenario = currentScenario();
  channelInputs.forEach(function (input) { state.channels[input.value] = input.checked; });
  paintRange();
  update();
})();
