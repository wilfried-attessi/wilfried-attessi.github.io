/* Bilingual, client-side view over the published monthly figures. */
(() => {
  const ids = ['start','finish','area','group'];
  const [start,finish,area,group] = ids.map($);
  const dates = [...new Set(retailData.rows.map(v=>v[0]))].sort();
  const regions = ['East','North','South','West'];
  const products = ['Binders','Chairs','Phones','Storage','Tables'];
  const names = {East:'Est',North:'Nord',South:'Sud',West:'Ouest',Binders:'Classeurs',Chairs:'Chaises',Phones:'Téléphones',Storage:'Rangement',Tables:'Tables'};
  const title = key => french ? names[key] : key;
  const monthLabel = key => new Date(key+'-01T12:00:00').toLocaleDateString(locale,{month:'short',year:'numeric'});
  const dollars = (amount, decimals=0) => {
    if (amount == null) return '—';
    const value = num(Math.abs(amount)/100,decimals);
    return (amount < 0 ? '−' : '')+(french ? value+' $' : '$'+value);
  };
  const rate = (value,n,digits=1) => n ? num(value*100/n,digits)+t('%',' %') : '—';
  const fill = (select,items,render) => items.forEach(x=>select.add(new Option(render(x),x)));
  for (const el of [start,finish]) fill(el,dates,monthLabel);
  fill(area,['',...regions],key=>key ? title(key) : t('All regions','Toutes'));
  fill(group,['',...products],key=>key ? title(key) : t('All products','Tous'));
  let metric='sales', limit='losses', current;
  const btns = prop => document.querySelectorAll('[data-'+prop+']');
  function sync(prop, value) {
    btns(prop).forEach(b=>b.setAttribute('aria-pressed', String(b.dataset[prop]===value)));
  }
  function kpis(s) {
    const stat = (label,value,detail) => '<div>'+label+'<b>'+value+'</b><small>'+detail+'</small></div>';
    const valid = s.lines>0;
    const lossLabel = limit==='losses' ? t('Loss rate','Taux de perte') : t('Losses over $100','Pertes de plus de 100 $');
    $('totals').innerHTML =
      stat(t('Sales','Ventes'),dollars(valid?s.sales:null),num(s.orders)+t(' orders',' commandes'))+
      stat(t('Net profit','Bénéfice net'),dollars(valid?s.profit:null),num(s.lines)+t(' sales lines',' lignes de vente'))+
      stat(t('Profit margin','Marge'),rate(s.profit,s.sales),t('Profit ÷ sales','Bénéfice ÷ ventes'))+
      stat(lossLabel,rate(s[limit],s.lines),num(s[limit])+t(' of ',' sur ')+num(s.lines)+t(' lines',' lignes'));
  }
  function trend(months) {
    const entries=Object.entries(months).sort(([a],[b])=>a.localeCompare(b));
    const values=entries.map(([,s])=>s[metric]);
    const high=Math.max(0,...values),low=Math.min(0,...values);
    const span=high-low || 1;
    const zero=-100*low/span;
    const chart=$('spark');
    chart.style.setProperty('--zero',zero+'%');
    chart.style.setProperty('--n',entries.length);
    const buttons=entries.map(([key,s],i)=>{
      const b=document.createElement('button');
      const y=s[metric];
      const label=monthLabel(key);
      const readout=label+' · '+(s.lines?dollars(y,2):t('No data','Aucune donnée'));
      b.setAttribute('aria-label',readout);
      const h=100*Math.abs(y)/span;
      const bottom=y<0?zero-h:zero;
      const tick=(i===0 || i===entries.length-1 || (i%Math.ceil(entries.length/4)===0 && entries.length-1-i>1));
      b.innerHTML='<i style="height:'+h+'%;bottom:'+Math.max(0,bottom)+'%"></i><span>'+(tick?key.slice(5)+'/'+key.slice(2,4):'')+'</span>';
      if(y<0)b.className='negative';
      if(!s.lines)b.className='empty';
      const select=()=>{
        for (const el of chart.children) el.setAttribute('aria-pressed',String(el===b));
        $('point').textContent=readout;
      };
      b.onfocus=b.onclick=select;
      b.onpointerenter=e=>{if(e.pointerType==='mouse') select()};
      return b;
    });
    chart.replaceChildren(...buttons);
    const last=entries.findLastIndex(([,s])=>s.lines);
    buttons[last<0 ? buttons.length-1 : last].onclick();
  }
  function heatmap(cells) {
    const grid=$('heat');
    const parts=[document.createElement('span')];
    let best=null;
    const header=s=>{const h=document.createElement('span');h.textContent=title(s);parts.push(h)};
    regions.forEach(header);
    for(const p of products) {
      header(p);
      for(const r of regions) {
        const s=cells[r+'/'+p], b=document.createElement('button');
        const active=area.value===r && group.value===p;
        b.setAttribute('aria-pressed',String(active));
        b.dataset.cell=r+'/'+p;
        const ratio=s?s[limit]/s.lines:0;
        b.disabled=!s;
        const value=s?rate(s[limit],s.lines):'—';
        const count=s?num(s[limit])+'/'+num(s.lines):'';
        b.innerHTML=value+'<small>'+count+'</small>';
        b.title=title(r)+' · '+title(p)+' · '+(s?rate(s[limit],s.lines)+' ('+count+')':t('No data','Aucune donnée'));
        b.setAttribute('aria-label',b.title);
        if(s) b.className='level'+(ratio===0?0:ratio<.20?1:ratio<.35?2:ratio<.5?3:4);
        b.onclick=()=>{
          area.value=active?'':r;
          group.value=active?'':p;
          update();
          grid.querySelector('[data-cell="'+r+'/'+p+'"]').focus({preventScroll:true});
        };
        parts.push(b);
        if(!s || (area.value && area.value!==r) || (group.value && group.value!==p)) continue;
        if(!best || s[limit]>best.s[limit] || (s[limit]===best.s[limit] && ratio>best.ratio)) best={r,p,s,ratio};
      }
    }
    grid.replaceChildren(...parts);
    return best;
  }
  function explain(s,best) {
    if(!s.lines) return t('No sales lines in this selection. Try a longer period.','Aucune ligne dans cette sélection. Élargissez la période.');
    if(!s[limit])return t('No sales lines meet this loss threshold.','Aucune ligne ne franchit ce seuil de perte.');
    const {r,p,s:cell}=best;
    const amount = num(cell[limit])+t(' of ',' sur ')+num(cell.lines);
    const caption = limit==='losses' ? t('Loss lines','Lignes déficitaires') : t('Losses over $100','Pertes de plus de 100 $');
    const info=title(p)+' · '+title(r)+' — '+caption+' · '+amount+' ('+rate(cell[limit],cell.lines)+'). ';
    if(cell.lines<10)return info+t('Small sample. Check a longer period before drawing conclusions.','Petit effectif. Vérifiez une période plus longue avant de conclure.');
    if(limit==='losses')return info+t('Losses on those lines total ','Les pertes sur ces lignes totalisent ')+dollars(cell.lossDollars,2)+'.';
    return info+t('The threshold changes the loss count only. Sales and profit still include all lines.','Le seuil modifie le décompte des pertes. Les ventes et le bénéfice couvrent toutes les lignes.');
  }
  function update(){
    current=retailSummary(retailData,start.value,finish.value,area.value,group.value);
    sync('series',metric);sync('limit',limit);
    kpis(current.total);
    trend(current.months);
    $('finding').textContent=explain(current.total,heatmap(current.cells));
    $('export').disabled=!current.total.lines;
  }
  function reset() {
    start.value=dates[0];finish.value=dates.at(-1);area.value='';group.value='';
    metric='sales';limit='losses';
    update();
  }
  for(const el of [start,finish,area,group]) el.onchange=()=>{
    if(start.value>finish.value){
      if(el===start)finish.value=start.value;
      else start.value=finish.value;
    }
    update();
  };
  btns('series').forEach(b=>b.onclick=()=>{metric=b.dataset.series;update()});
  btns('limit').forEach(b=>b.onclick=()=>{limit=b.dataset.limit;update()});
  $('clear').onclick=reset;
  $('export').onclick=()=>{
    const header='month,region,product,orders,lines,sales_usd,profit_usd,loss_lines,loss_lines_over_100,loss_amount_usd';
    const body=Object.entries(current.months).filter(([,s])=>s.lines).map(([m,s])=>
      [m,area.value||'All',group.value||'All',s.orders,s.lines,(s.sales/100).toFixed(2),
       (s.profit/100).toFixed(2),s.losses,s.severe,(s.lossDollars/100).toFixed(2)].join(','));
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([[header,...body].join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'}));
    a.download='retail-'+start.value+'-'+finish.value+'.csv';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
  const modal=$('retail-modal');
  $('wide-report').onclick=()=>{
    $('regular-view').style.minHeight=$('retail').offsetHeight+'px';
    $('wide-container').append($('retail'));
    modal.showModal();
  };
  modal.onclose=()=>{
    $('regular-view').append($('retail'));
    $('regular-view').style.minHeight='';
  };
  reset();
})();
