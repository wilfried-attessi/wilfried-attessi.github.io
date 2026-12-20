// Run with node --test _src/test-retail.cjs from the site root.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const summary = require('../retail-metrics.js');
const raw=fs.readFileSync(path.join(__dirname,'../retail-data.js'),'utf8');
const data=JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}')+1));
const all=(r='',p='')=>summary(data,'2022-01','2023-05',r,p);
test('original totals and order grain',()=>{
  assert.deepEqual(all().total,{lines:1170,orders:453,sales:70936144,profit:10935342,losses:401,severe:196,lossDollars:4018919});
  assert.equal(Object.keys(all().months).length,17);
  assert.equal(Object.keys(all().cells).length,20);
});
test('regional and product filters',()=>{
  assert.equal(all('North','Chairs').total.severe,7);
  assert.equal(all('North','Chairs').total.orders,51);
  assert.equal(all('East','Phones').total.losses,27);
  assert.equal(all('East','Phones').total.lines,60);
  assert.equal(all('East').total.orders,107);
  assert.equal(all('','Phones').total.lines,220);
});
test('rolling three-month windows, missing data and combined filters',()=>{
  const months=Object.keys(all().months);
  for (const r of ['','North','East','West','South']) for (const p of ['','Chairs','Phones','Tables','Binders','Storage']) {
    for (const [i,month] of months.entries()) {
      const last=months[Math.min(i+2,months.length-1)];
      const {total,months:series}=summary(data,month,last,r,p);
      const lines=data.rows.filter(v=>v[0]>=month&&v[0]<=last&&(!r||r===v[1])&&(!p||p===v[2]));
      assert.equal(total.lines, lines.reduce((n,v)=>n+v[3],0));
      for (const metric of Object.keys(total)) {
        assert.equal(total[metric],Object.values(series).reduce((n,row)=>n+row[metric],0));
      }
    }
  }
  assert.equal(summary(data,'2024-01','2024-12','','').total.lines,0);
});
