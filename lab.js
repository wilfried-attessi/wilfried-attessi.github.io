'use strict';
(() => {
  const lab = document.getElementById('lab');
  if (!lab || typeof labData === 'undefined') return;
  const isFrench = document.documentElement.lang === 'fr';
  const t = (english, french) => isFrench ? french : english;
  const num = (value, digits = 0) => value.toLocaleString(t('en-CA', 'fr-CA'),
    {minimumFractionDigits:digits, maximumFractionDigits:digits});
  const cases = [...lab.querySelectorAll('[data-project]')];
  const links = [...lab.querySelectorAll('.lab-links a')];
  const percent = n => num(n, 1) + t('%', ' %');
  const cad = cents => t('$' + num(cents / 100), num(cents / 100) + ' $');
  const lead = (value, label) =>
    `<p class="lab-lead"><strong>${value}</strong>${label}</p>`;
  const bar = (label, value, share, alternate = false) =>
    `<div class="${alternate ? 'lab-alt' : ''}">
      <div class="lab-line"><span>${label}</span><b>${value}</b></div>
      <div class="lab-track" aria-hidden="true"><div style="width:${share * 100}%"></div></div>
    </div>`;
  const plot = rows => `<div class="lab-plot">${rows.join('')}</div>`;
  const note = text => `<p class="lab-note">${text}</p>`;

  function azure(key) {
    const {received, accepted, excluded} = labData.pipeline[key];
    const total = received - accepted;
    const labels = {
      duplicate: t('Duplicate copies', 'Doublons'),
      conflict: t('Conflicting orders', 'Commandes en conflit'),
      invalid: t('Invalid fields', 'Champs invalides'),
      malformed: t('Malformed JSON', 'JSON illisible')
    };
    return lead(num(accepted), t('orders accepted', 'commandes retenues'))
      + plot(Object.entries(labels).map(([id, label]) =>
        bar(label, num(excluded[id]), excluded[id] / total)))
      + note(t(`${num(total)} of ${num(received)} lines excluded. Bars show each reason’s share of excluded lines.`,
               `${num(total)} lignes écartées sur ${num(received)}. Chaque barre indique la part du motif parmi les exclusions.`));
  }

  function fraud(key) {
    const {holdout, positives, queues} = labData.fraud;
    const {model, amount} = queues.find(row => row.budget === Number(key));
    const kpis = [[percent(model.precision), t('Precision', 'Précision')],
                  [percent(model.recall), t('Recall', 'Rappel')],
                  [model.false_alerts, t('False alerts', 'Fausses alertes')]];
    return lead(model.found + ' / ' + positives, t('anomalies detected', 'anomalies détectées'))
      + plot([bar(t('Contextual score', 'Score contextuel'), model.found, model.found / positives),
              bar(t('Amount only', 'Montant seul'), amount.found, amount.found / positives, true)])
      + '<div class="lab-breakdown">' + kpis.map(([v, label]) =>
          `<div><b>${v}</b>${label}</div>`).join('') + '</div>'
      + note(t(`The score misses ${model.missed} anomalies in ${num(holdout)} simulated payments. Both methods review ${key} payments.`,
               `Le score laisse passer ${model.missed} anomalies sur ${num(holdout)} paiements fictifs. Chaque méthode examine ${key} paiements.`));
  }

  function business(key) {
    const rows = labData.business.filter(r => r.q === Number(key));
    const total = rows.reduce((sum, r) => sum + r.profit, 0);
    const best = rows.reduce((a, b) => a.sales > b.sales ? a : b);
    const category = {Home:t('Home', 'Maison'), Office:t('Office', 'Bureau'), Tech:'Tech'};
    return lead(cad(total), t('gross profit', 'de bénéfice brut'))
      + plot(rows.map(row => bar(category[row.category],
          cad(row.profit) + ' · ' + num(row.margin_pct, 2) + t('%', ' %'), row.profit / total)))
      + note(t(`Bars show shares of gross profit. Percentages show gross margin. ${category[best.category]} leads sales at ${cad(best.sales)}.`,
               `Les barres indiquent la part du bénéfice brut. Les pourcentages donnent le taux de marge. ${category[best.category]} domine les ventes avec ${cad(best.sales)}.`));
  }

  const render = {azure, fraud, business};
  const defaults = {azure:'regular', fraud:'50', business:'4'};
  for (const article of cases) {
    const key = article.dataset.project;
    const buttons = [...article.querySelectorAll('.lab-options button')];
    const choose = value => {
      article.querySelector('.lab-output').innerHTML = render[key](value);
      for (const b of buttons) b.setAttribute('aria-pressed', String(b.value === value));
    };
    for (const b of buttons) b.addEventListener('click', () => choose(b.value));
    choose(defaults[key]);
    article.querySelector('figure').hidden = false;
  }

  if (cases.length === 1) return;
  function selectProject() {
    const hash = location.hash;
    const active = hash === '#lab' ? '#azure' : hash;
    if (!links.some(link => link.hash === active)) return;
    for (const link of links) {
      if (link.hash === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    for (const article of cases) article.hidden = '#' + article.dataset.project !== active;
  }
  // Initialize even if the URL points to another section.
  cases.slice(1).forEach(a => { a.hidden = true; });
  links[0].setAttribute('aria-current', 'location');
  selectProject();
  window.addEventListener('hashchange', selectProject);
})();
