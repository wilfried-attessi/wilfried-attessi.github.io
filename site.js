'use strict';
const $ = id => document.getElementById(id);
const french = document.documentElement.lang === 'fr';
const t = (en, fr) => french ? fr : en;
const locale = t('en-CA', 'fr-CA');
const num = (n, digits=0) => n.toLocaleString(locale, {minimumFractionDigits:digits, maximumFractionDigits:digits});
const money = n => french ? num(n/1e6,2)+' M$' : '$'+num(n/1e6,2)+'M';
const pct = n => num(n*100,2)+t('%',' %');
const margin = row => row[1]/row[0];
const toggle = document.querySelector('.toggle');
function menu(open) {
  $('navlinks').classList.toggle('open',open);
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.onclick = () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  menu(open);
  if(open) $('navlinks').querySelector('a').focus({preventScroll:true});
};
document.querySelector('nav').addEventListener('focusout', e => {
  if(e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) menu(false);
});
document.addEventListener('click', e => { if(!toggle.contains(e.target)) menu(false); });
document.addEventListener('keydown',e => {
  if (e.key === 'Escape' && $('navlinks').classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
document.querySelector('.lang').addEventListener('click',function(){
  this.hash = location.hash;
});

// The hero is a year-to-date view. Each bar includes the preceding months.
const years = Object.keys(sales).filter(y => y !== 'all');
const months = Array.from({length:12},(_,i) => new Date(2021,i,1).toLocaleString(locale,{month:'short'}));
let yearIndex = years.length - 1;
function showYear(change = 0) {
  yearIndex = (yearIndex + change + years.length) % years.length;
  const year = years[yearIndex], data = sales[year];
  $('year').textContent = year;
  const totals = [0,0,0];
  const values = Array.from({length:12},(_,i) => {
    data.month[String(i+1).padStart(2,'0')].forEach((v,j) => totals[j] += v);
    return [...totals];
  });
  function selectMonth(m) {
    const row = values[m];
    $('amount').textContent = money(row[0]);
    $('until').textContent = m ? months[0]+' – '+months[m] : months[0];
    $('orders').textContent = num(row[2]);
    $('margin').textContent = pct(margin(row));
    Array.from($('trend').children).forEach((el,i)=>el.setAttribute('aria-pressed',String(i===m)));
  }
  $('trend').replaceChildren(...values.map((row,i) => {
    const b = document.createElement('button');
    b.style.setProperty('--pct',row[0]/13000000);
    const label = months[i]+' '+year+' · '+money(row[0]);
    b.title = label;
    b.setAttribute('aria-label',label);
    b.innerHTML = '<span></span><b>'+months[i][0].toUpperCase()+'</b>';
    b.onclick = () => selectMonth(i);
    return b;
  }));
  selectMonth(11);
}
$('prev').onclick = () => showYear(-1);
$('next').onclick = () => showYear(1);
showYear();

const labels = {Technology:'Technologie',Furniture:'Mobilier','Office Supplies':'Fournitures',Consumer:'Particuliers',Corporate:'Entreprises','Home Office':'Télétravail',Central:'Centre',East:'Est',West:'Ouest',South:'Sud'};
const translated = key => french ? labels[key] : key;
function plot(title,rows,calc,format) {
  const values = Object.entries(rows).map(([name,row]) => [translated(name), calc(row)]).sort((a,b) => b[1]-a[1]);
  const max = values[0][1];
  const lines = values.map(([name,n]) => '<div class="plotline"><span>'+name+'</span><i style="--pct:'+100*n/max+'%"></i><b>'+format(n)+'</b></div>');
  return '<div class="plot"><h4>'+title+'</h4>'+lines.join('')+'</div>';
}
const modes = [...document.querySelectorAll('[data-mode]')];
let profit = false;
function report() {
  const {category,region,segment,total} = sales[$('period').value];
  const [revenue,gain,count] = total.all;
  const metrics = profit ?
    [[t('Profit','Bénéfice'),money(gain)],[t('Profit margin','Marge'),pct(gain/revenue)]] :
    [[t('Sales','Ventes'),money(revenue)],[t('Orders','Commandes'),num(count)]];
  const charts = profit ?
    plot(t('Margin by segment','Marge par segment'),segment,margin,pct)+
    plot(t('Margin by category','Marge par catégorie'),category,margin,pct) :
    plot(t('Sales by category','Ventes par catégorie'),category,r=>r[0],money)+
    plot(t('Sales by region','Ventes par région'),region,r=>r[0],money);
  $('report').innerHTML = '<div class="metrics">'+metrics.map(([label,v])=>'<div class="stat"><small>'+label+'</small>'+v+'</div>').join('')+'</div><div class="charts">'+charts+'</div>';
}
modes.forEach(b => b.onclick = () => {
  modes.forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
  profit = b.dataset.mode === 'profit';
  report();
});
$('period').onchange = report;
report();

function pairs() {
  const drugs = Number($('drugs').value), reactions = Number($('reactions').value);
  const cells = [];
  for(let i=1;i<=drugs;i++) for(let j=1;j<=reactions;j++)
    cells.push('<span>'+t('D','M')+i+' × R'+j+'</span>');
  $('pairs').style.setProperty('--cols',reactions);
  $('pairs').innerHTML = cells.join('');
  $('rows').textContent = drugs*reactions;
}
$('drugs').onchange = $('reactions').onchange = pairs;
pairs();

// Move the same dashboard into the dialog so filters and keyboard state persist.
document.querySelectorAll('[data-open]').forEach(el => el.onclick = () => {
  const modal = $(el.dataset.open);
  if(modal === $('detail')) $('expanded').append($('dashboard'));
  modal.showModal();
});
document.querySelectorAll('dialog').forEach(d => {
  d.querySelector('.close').onclick = () => d.close();
  d.onclick = e => {
    if(e.target !== d) return;
    const r=d.getBoundingClientRect();
    if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
  };
});
$('detail').onclose = () => $('inline').append($('dashboard'));
