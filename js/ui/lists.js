// The lists you pick from: recipes, and what the shop buys and sells.
function recipeList() {              // only the ones you know
  $('recipes').innerHTML = recipes().map(r => `<button type="button" class="recipe"><canvas width="16" height="16" data-i="${r.id}"></canvas><span class="what">${plainName(r.id)}<small>${split(r.id).type === 'food' ? `Mood +${FOODS[split(r.id).kind].mood}` : r.note}</small></span>`
    + `<span class="needs">${Object.keys(r.needs).map(k => `<span><canvas width="16" height="16" data-i="${k === 'fish' ? 'fish:carp' : sources(k)[0]}"></canvas><b></b></span>`).join('')}</span></button>`).join('');
  for (const c of $('recipes').querySelectorAll('canvas')) icon(c.getContext('2d'), c.dataset.i);
  [...$('recipes').children].forEach((b, i) => b.onclick = e => { make(i, across(e)); if (e.detail) b.blur(); });
}
function paintRecipes() {
  const cold = !nearFire();
  $('fire-note').textContent = cold ? 'Food needs a burning campfire beside you.' : 'The campfire is burning. You can cook!';
  $('fire-note').classList.toggle('cold', cold);
  recipes().forEach((r, i) => {
    const b = $('recipes').children[i];
    if (!b) return;
    b.classList.toggle('ready', enough(r) && !tooCold(r)); b.setAttribute('aria-disabled', !enough(r) || tooCold(r));
    Object.entries(r.needs).forEach(([k, n], j) => { const t = b.querySelectorAll('.needs b')[j]; t.textContent = `${have(k)}/${n}`; t.classList.toggle('short', have(k) < n); });
  });
}
function wareIcon(q, id) {
  const {type, kind} = split(id);
  if (type === 'animal') q.drawImage(art.animals, kind === 'cow' ? 2 : 8, ANIMALS[kind].row * 24 + (kind === 'cow' ? 0 : 7), kind === 'cow' ? 30 : 16, kind === 'cow' ? 24 : 16, 0, kind === 'cow' ? 2 : 0, 16, kind === 'cow' ? 13 : 16);
  else icon(q, id);
}
const lists = {};
function shopList(name, items, click) {      // only rebuilt when something in it is different
  const html = items.map(w => `<button type="button" class="recipe${w.ready ? ' ready' : ''}" aria-disabled="${!w.ready}"><canvas width="16" height="16" data-i="${w.id}"></canvas><span class="what">${w.name}<small>${w.note}</small></span><span class="needs"><span><canvas width="16" height="16" data-i="good:coin"></canvas><b class="${w.ready ? '' : 'short'}">${w.price}</b></span></span></button>`).join('');
  if (lists[name] === html) return;
  lists[name] = html; $(name).innerHTML = html;
  for (const c of $(name).querySelectorAll('canvas')) wareIcon(c.getContext('2d'), c.dataset.i);
  [...$(name).children].forEach((b, i) => b.onclick = e => { click(i, across(e)); if (e.detail) document.activeElement?.blur(); });
}
function paintShop() {
  if (storeMode !== 'shop') return;
  shopList('buy', wares().map(w => ({...w, ready: farm.money >= w.price})), i => buy(i));
  const ids = pile();
  shopList('sell', ids.map(id => ({id, name: plainName(id), note: `You have ${stock(id)}`, price: sellPrice(id), ready: true})), (i, all) => sell(pile()[i], all));
  $('sell-none').hidden = ids.length > 0;
  $('shop-line').textContent = shopLine; $('shop-money').textContent = farm.money;
  const q = $('shop-face').getContext('2d'); q.clearRect(0, 0, 26, 26); rabbit(q, 'olive', 0, 'down', -3, 0); glasses(q, -3, 0, 0);
  paintCursor();
}
function openShop() { shopLine = pick(HELLO); openStore('shop'); }
