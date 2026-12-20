/* Pure calculations in integer cents. Distinct orders can span several products. */
function retailSummary(data, start, end, region, product) {
  const blank = () => ({lines:0, sales:0, profit:0, losses:0, severe:0, lossDollars:0, orders:0});
  const months = {};
  const cells = {};
  const total = blank();
  function add(group, row) {
    for (const key of Object.keys(group)) {
      if (key !== 'orders' || product) group[key] += row[key];
    }
  }
  for (const [m, r, n] of data.orderCounts) {
    if (m < start || m > end) continue;
    months[m] ||= blank();
    if (!product && (!region || r === region)) {
      months[m].orders += n;
      total.orders += n;
    }
  }
  for (const values of data.rows) {
    const row = Object.fromEntries(data.fields.map((key,i) => [key, values[i]]));
    if (row.month < start || row.month > end) continue;
    const key = row.region + '/' + row.product;
    const cell = cells[key] ||= blank();
    for (const k of Object.keys(cell)) cell[k] += row[k];
    if (region && row.region !== region || product && row.product !== product) continue;
    add(total, row);
    add(months[row.month], row);
  }
  return {total, months, cells};
}
if (typeof module !== 'undefined') module.exports = retailSummary;
