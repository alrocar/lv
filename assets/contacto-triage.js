/* Progressive-disclosure triage on /contacto/. Form fields stay usable without JS. */
(function (root) {
  'use strict';

  var AUDIENCE_LABEL = {
    bebe: 'Bebé o peque',
    nino: 'Niño, niña o adolescente',
    adulto: 'Adulto',
    familiar: 'Familiar'
  };

  function ready(fn) {
    if (root.document.readyState === 'loading') {
      root.document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  }

  function setup() {
    var form = root.document.getElementById('contacto-form');
    var triage = form && form.querySelector('[data-lv-contact-triage]');
    if (!form || !triage) return;

    var step1 = triage.querySelector("[data-lv-triage-step='1']");
    var step2 = triage.querySelector("[data-lv-triage-step='2']");
    var step3 = triage.querySelector("[data-lv-triage-step='3']");
    var back = triage.querySelector('[data-lv-triage-back]');
    var groups = triage.querySelectorAll('[data-lv-triage-symptoms]');
    var summary = form.querySelector('[data-lv-triage-summary]');
    var chip = form.querySelector('[data-lv-triage-chip]');
    var changeBtn = form.querySelector('[data-lv-triage-change]');
    var motivo = form.querySelector('textarea[name="motivo"]');
    var motivoLabel = form.querySelector('[data-lv-motivo-label]');
    var audience = '';
    var audienceLabel = '';
    var concern = '';
    var concernLabel = '';
    var modalityLabel = '';
    var skipWrite = false;
    var currentStep = 1;

    triage.hidden = false;

    function setPressed(selector, active) {
      triage.querySelectorAll(selector).forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn === active ? 'true' : 'false');
      });
    }

    function showStep(step) {
      currentStep = step;
      if (step1) step1.hidden = step !== 1;
      if (step2) step2.hidden = step !== 2;
      if (step3) step3.hidden = step !== 3;
      if (back) back.hidden = step === 1 || step === 'done';
      triage.hidden = step === 'done';
    }

    function syncModality(value) {
      var radios = form.querySelectorAll('input[name="modalidad"]');
      radios.forEach(function (radio) {
        radio.checked = radio.value === value;
      });
    }

    function prefixText() {
      if (skipWrite || !audienceLabel) return '';
      if (!concernLabel) return '[' + audienceLabel + ']';
      return '[' + audienceLabel + ' · ' + concernLabel + ']';
    }

    function paintSummary() {
      var parts = [];
      if (skipWrite) parts.push('Mensaje libre');
      else {
        if (audienceLabel) parts.push(audienceLabel);
        if (concernLabel) parts.push(concernLabel);
        if (modalityLabel) parts.push(modalityLabel);
      }
      if (chip) chip.textContent = parts.join(' · ');
      if (summary) summary.hidden = parts.length === 0;
      form.setAttribute('data-lv-triage-prefix', prefixText());
    }

    function highlightMotivo(on) {
      if (!motivo) return;
      motivo.classList.toggle('is-needed', Boolean(on));
      if (motivoLabel) {
        motivoLabel.textContent = on
          ? 'Mensaje · cuéntamelo con tus palabras'
          : 'Mensaje (opcional si ya has elegido arriba)';
      }
      if (on) {
        motivo.focus();
        motivo.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    function resetTriage() {
      audience = '';
      audienceLabel = '';
      concern = '';
      concernLabel = '';
      modalityLabel = '';
      skipWrite = false;
      form.removeAttribute('data-lv-triage-prefix');
      setPressed('[data-lv-triage-audience]', null);
      setPressed('[data-lv-triage-symptom]', null);
      setPressed('[data-lv-triage-modality]', null);
      if (summary) summary.hidden = true;
      highlightMotivo(false);
      showStep(1);
    }

    triage.querySelectorAll('[data-lv-triage-audience]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        skipWrite = false;
        audience = btn.getAttribute('data-lv-triage-audience') || '';
        audienceLabel = AUDIENCE_LABEL[audience] || btn.textContent.trim();
        concern = '';
        concernLabel = '';
        modalityLabel = '';
        setPressed('[data-lv-triage-audience]', btn);
        groups.forEach(function (group) {
          group.hidden = group.getAttribute('data-lv-triage-symptoms') !== audience;
        });
        paintSummary();
        highlightMotivo(false);
        showStep(2);
        if (step2) step2.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    var skipBtn = triage.querySelector('[data-lv-triage-skip]');
    if (skipBtn) {
      skipBtn.addEventListener('click', function () {
        skipWrite = true;
        audience = '';
        audienceLabel = '';
        concern = '';
        concernLabel = '';
        modalityLabel = '';
        setPressed('[data-lv-triage-audience]', skipBtn);
        paintSummary();
        showStep('done');
        highlightMotivo(true);
      });
    }

    triage.querySelectorAll('[data-lv-triage-symptom]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        concern = btn.getAttribute('data-lv-triage-symptom') || '';
        concernLabel = btn.getAttribute('data-lv-triage-label') || btn.textContent.trim();
        setPressed('[data-lv-triage-symptom]', btn);
        paintSummary();
        showStep(3);
        if (step3) step3.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    triage.querySelectorAll('[data-lv-triage-modality]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var value = btn.getAttribute('data-lv-triage-modality') || 'Indiferente';
        modalityLabel = btn.getAttribute('data-lv-triage-label') || btn.textContent.trim();
        setPressed('[data-lv-triage-modality]', btn);
        syncModality(value);
        paintSummary();
        showStep('done');
        highlightMotivo(concern === 'otro');
      });
    });

    if (back) {
      back.addEventListener('click', function () {
        if (currentStep === 3) {
          showStep(2);
          return;
        }
        if (currentStep === 2) {
          concern = '';
          concernLabel = '';
          paintSummary();
          showStep(1);
        }
      });
    }

    if (changeBtn) {
      changeBtn.addEventListener('click', function () {
        if (skipWrite) {
          resetTriage();
          return;
        }
        showStep(concern ? 3 : (audience ? 2 : 1));
        triage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }

    form.querySelectorAll('input[name="modalidad"]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        if (!radio.checked) return;
        if (radio.value === 'Presencial en La Pobla de Vallbona') modalityLabel = 'Presencial';
        else if (radio.value === 'Online') modalityLabel = 'Online';
        else modalityLabel = 'Aún no lo sé';
        paintSummary();
      });
    });

    form.addEventListener('lv-contact-reset', resetTriage);
    showStep(1);
  }

  ready(setup);
})(typeof window !== 'undefined' ? window : globalThis);
