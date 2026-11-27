'use strict';

const main = document.querySelector('main');
const projectorButton = document.querySelector('#projector');
const page = document.body.dataset.page;
const index = stations.findIndex(station => station.id === page);
const prefix = 'watershed-review:';

function read(key) {
  try { return sessionStorage.getItem(prefix + key); } catch { return null; }
}
function save(key, value) {
  try { sessionStorage.setItem(prefix + key, value); } catch { /* The activities still run. */ }
}
function setProjector(active) {
  document.body.classList.toggle('projector', active);
  projectorButton.setAttribute('aria-pressed', String(active));
  save('projector', active ? 'on' : 'off');
}
setProjector(read('projector') === 'on');
projectorButton.addEventListener('click', () => setProjector(projectorButton.getAttribute('aria-pressed') !== 'true'));

function renderHome() {
  const done = stations.filter(station => read(station.id) === 'done').length;
  const next = stations.find(station => read(station.id) !== 'done');
  main.innerHTML = `
    <section class="hero"><p class="eyebrow">Brooks’ Biology • Final Exam Review</p>
      <h1>Watershed Field Lab</h1>
      <p>Investigate a Colorado watershed, from prairie food webs to the molecules that shape living things.</p>
      <div class="row"><a class="button" href="${next ? next.id + '.html' : 'prairie.html'}">${done && next ? 'Resume mission' : done ? 'Review the mission' : 'Start guided mission'}</a></div>
    </section>
    <section aria-labelledby="stations-title"><h2 id="stations-title">Choose a station</h2>
    <p class="status">${done} of ${stations.length} complete in this tab</p>
    <div class="tiles">${stations.map(station => `<a class="tile" href="${station.id}.html">
      <span class="eyebrow">${station.area}${read(station.id) === 'done' ? ' · Complete' : ''}</span>
      <h3>${station.title}</h3><p>${station.brief}</p></a>`).join('')}</div></section>`;
}

function renderStation(station, position) {
  const next = stations[position + 1];
  main.innerHTML = `
    <nav class="crumb" aria-label="Station navigation"><a href="index.html">All stations</a></nav>
    <header class="station-head"><p class="eyebrow">Station ${position + 1} of ${stations.length} · ${station.area}</p>
    <h1>${station.title}</h1><p>${station.setup}</p></header>
    <div class="layout">
      <section class="panel model" aria-labelledby="model-title">
        <h2 id="model-title">Run the model</h2><div id="model"></div>
        ${station.image ? `<details class="ref"><summary>Open reference image</summary>
          <img src="${station.image[0]}" alt="${station.image[1]}"><p>${station.image[2]}</p>
          ${station.id === 'selection' ? '<p>Image credit: Brooks/Cole Publishing, from the classroom materials.</p>' : ''}</details>` : ''}
      </section>
      <section class="panel" aria-labelledby="practice-title"><h2 id="practice-title">Check your reasoning</h2>
        <form id="practice"><fieldset><legend>${station.question}</legend>
          ${station.choices.map((choice, i) => `<label class="choice"><input required type="radio" name="choice" value="${i}"><span>${choice}</span></label>`).join('')}
        </fieldset><div class="row"><button type="submit">Check answer</button>
        <button type="button" class="secondary" id="reveal">Reveal explanation</button></div>
        <p class="feedback" role="status" id="feedback" hidden></p></form>
        <h3>Explain or discuss</h3><p class="reflection">${station.discuss}</p>
        <p id="complete" class="status" role="status">${read(station.id) === 'done' ? 'Station complete' : ''}</p>
        ${station.further ? '<h3>Explore further</h3>' + station.further.map(([label, url]) => `<p><a href="${url}">${label}</a></p>`).join('') : ''}
      </section>
    </div>
    <nav class="row bottom" aria-label="Mission route">
      ${position ? `<a class="button secondary" href="${stations[position - 1].id}.html">Previous station</a>` : '<a class="button secondary" href="index.html">Station menu</a>'}
      <a class="button" href="${next ? next.id + '.html' : 'index.html'}">${next ? 'Next: ' + next.title : 'Finish at the station menu'}</a>
    </nav>`;
  const practice = document.querySelector('#practice');
  const feedback = document.querySelector('#feedback');
  const reveal = document.querySelector('#reveal');
  reveal.hidden = projectorButton.getAttribute('aria-pressed') !== 'true';
  projectorButton.addEventListener('click', () => { reveal.hidden = projectorButton.getAttribute('aria-pressed') !== 'true'; });
  practice.addEventListener('submit', event => {
    event.preventDefault();
    const choice = Number(new FormData(practice).get('choice'));
    feedback.hidden = false;
    if (choice === station.correct) {
      feedback.textContent = 'Correct. ' + station.why;
      document.querySelector('#complete').textContent = 'Station complete';
      save(station.id, 'done');
    } else {
      feedback.textContent = 'Try again. Revisit the model or compare the evidence with your choice.';
    }
  });
  reveal.addEventListener('click', () => {
    feedback.hidden = false;
    feedback.textContent = station.choices[station.correct] + ' ' + station.why;
  });
}

const fmt = (value, digits = 0) => value.toLocaleString('en-US', {maximumFractionDigits: digits});
function range(label, min, max, value, step) {
  return `<label for="control">${label}</label><input id="control" type="range" min="${min}" max="${max}" value="${value}" step="${step}">`;
}
function graph(canvas, series, min, max, xLabel) {
  const context = canvas.getContext('2d');
  const width = 640, height = 255;
  canvas.width = width; canvas.height = height;
  const left = 55, right = 622, top = 15, bottom = 205;
  const y = value => bottom - (value - min) / (max - min) * (bottom - top);
  const x = (i, count) => left + i * (right - left) / Math.max(count - 1, 1);
  context.font = '17px system-ui';
  context.fillStyle = '#142821';
  for (let i = 0; i <= 4; i++) {
    const value = min + (max - min) * i / 4;
    context.strokeStyle = '#c5d3c5';
    context.beginPath(); context.moveTo(left, y(value)); context.lineTo(right, y(value)); context.stroke();
    context.fillText(fmt(value, 1), 3, y(value) + 5);
  }
  series.forEach(({data, color, dashed}) => {
    context.strokeStyle = color; context.fillStyle = color; context.lineWidth = 4;
    context.setLineDash(dashed ? [10, 6] : []);
    context.beginPath();
    data.forEach((value, i) => {
      const point = [x(i, data.length), y(value)];
      if (i === 0) context.moveTo(...point); else context.lineTo(...point);
    });
    context.stroke();
    data.forEach((value, i) => {
      context.beginPath(); context.arc(x(i, data.length), y(value), 4, 0, Math.PI * 2); context.fill();
    });
  });
  context.fillStyle = '#142821'; context.textAlign = 'center';
  context.fillText(xLabel, width / 2, 240);
}
function dataTable(headings, rows) {
  return `<details><summary>View data table</summary><table><thead><tr>${headings.map(heading => `<th scope="col">${heading}</th>`).join('')}</tr></thead>
  <tbody>${rows.map(row => `<tr>${row.map((value, i) => i ? `<td>${value}</td>` : `<th scope="row">${value}</th>`).join('')}</tr>`).join('')}</tbody></table></details>`;
}
function prairie(model) {
  model.innerHTML = range('Grass energy (kJ)', 2000, 12000, 8000, 1000) + '<div id="result" class="result" role="status"></div>';
  const control = model.querySelector('input');
  const result = model.querySelector('#result');
  function update() {
    const base = Number(control.value);
    result.innerHTML = [['Prairie grass', base], ['Grasshoppers', base / 10], ['Grasshopper mice', base / 100]]
      .map(([label, energy]) => `<div class="bar-label">${label} · ${fmt(energy)} kJ</div><div class="bar" style="width:${energy / 120}%"></div>`).join('');
  }
  control.addEventListener('input', update);
  update();
}
function stream(model) {
  const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'];
  const shaded = [14, 14.4, 15.2, 15.5, 15.8];
  const open = [14, 15.8, 17, 18.4, 20.2];
  model.innerHTML = '<label for="prediction">Which site do you predict warms more?</label><select id="prediction"><option>No prediction yet</option><option>Shaded pool</option><option>Open pool</option><option>They warm equally</option></select><button type="button">Reveal next observation</button><div id="observations"></div>';
  const button = model.querySelector('button');
  const observations = model.querySelector('#observations');
  let count = 1;
  function update() {
    const i = count - 1;
    observations.innerHTML = `<p class="result" role="status">${weeks[i]} · Shaded ${shaded[i]} °C · Open ${open[i]} °C</p>
      <p>Shaded pool (solid) and open pool (dashed) · °C</p>
      <canvas class="chart" role="img" aria-label="Simulated stream temperatures in Celsius. Full values are in the data table."></canvas>
      ${dataTable(['Sampling week','Shaded (°C)','Open (°C)'], weeks.slice(0,count).map((week,j) => [week,shaded[j],open[j]]))}`;
    graph(observations.querySelector('canvas'), [{data:shaded.slice(0,count),color:'#22634c'},{data:open.slice(0,count),color:'#9c4d10',dashed:true}], 12, 24, 'Sampling weeks →');
    button.disabled = count === weeks.length;
  }
  button.addEventListener('click', () => { count++; update(); });
  update();
}
function selection(model) {
  model.innerHTML = '<label for="habitat">Habitat color</label><select id="habitat"><option value="dark">Dark ground</option><option value="light">Light ground</option></select><button id="generation" type="button">Run next generation</button> <button id="reset" type="button" class="secondary">Reset</button><div id="history"></div>';
  let frequency = [.5];
  const habitat = model.querySelector('select');
  const history = model.querySelector('#history');
  const advance = model.querySelector('#generation');
  function update() {
    const last = frequency.at(-1);
    history.innerHTML = `<p class="result" role="status">Generation ${frequency.length - 1} · Dark ${fmt(last*100,1)}% · Light ${fmt((1-last)*100,1)}%</p>
      <canvas class="chart" role="img" aria-label="Percent dark beetles across generations. Values are in the data table."></canvas>
      ${dataTable(['Generation','Dark beetles (%)'], frequency.map((v,i) => [i,fmt(v*100,1)]))}`;
    graph(history.querySelector('canvas'), [{data:frequency.map(v=>v*100),color:'#22634c'}],0,100,'Generations →');
    advance.disabled = frequency.length >= 13;
  }
  advance.addEventListener('click', () => {
    const dark = frequency.at(-1);
    const darkWeight = habitat.value === 'dark' ? 1.4 : .8;
    const lightWeight = habitat.value === 'light' ? 1.4 : .8;
    frequency.push(dark * darkWeight / (dark * darkWeight + (1 - dark) * lightWeight));
    update();
  });
  model.querySelector('#reset').addEventListener('click', () => { frequency = [.5]; update(); });
  update();
}
function carbon(model) {
  model.innerHTML = range('Light intensity (%)', 0, 100, 65, 5) + '<div id="exchange"></div>';
  const control = model.querySelector('input');
  const exchange = model.querySelector('#exchange');
  function update() {
    const light = Number(control.value);
    const times = [0,10,20,30];
    const dark = times.map(t => 12 + .12 * t);
    const lit = times.map(t => 12 + (.12 - .28 * light / 100) * t);
    exchange.innerHTML = `<p class="result" role="status">After 30 min · ${light}% light: ${fmt(lit[3],1)} mg/L · Dark: ${fmt(dark[3],1)} mg/L</p>
      <p>Light treatment (solid) and dark control (dashed) · mg/L CO₂</p><canvas class="chart" role="img" aria-label="Algal tube carbon dioxide over time. Exact values are in the data table."></canvas>
      ${dataTable(['Minute','Light treatment (mg/L)','Dark control (mg/L)'],times.map((t,i)=>[t,fmt(lit[i],1),fmt(dark[i],1)]))}`;
    graph(exchange.querySelector('canvas'),[{data:lit,color:'#22634c'},{data:dark,color:'#9c4d10',dashed:true}],6,18,'0 to 30 minutes →');
  }
  control.addEventListener('input',update);
  update();
}
function normalizeMrna(value) {
  // Remove optional direction labels and common separators used when writing codons.
  return value.toUpperCase().trim()
    .replace(/^5\s*['′’]?\s*[:→-]?\s*/, '')
    .replace(/\s*[:→-]?\s*3\s*['′’]?$/, '')
    .replace(/[\s,./|:→–—-]+/g, '');
}

function genes(model) {
  model.innerHTML = `
    <label for="template">DNA template</label>
    <select id="template">
      <option value="TAG GGA">3′–TAG GGA–5′</option>
      <option value="TAG GGT">3′–TAG GGT–5′ (variant)</option>
    </select>
    <form id="transcribe">
      <label for="rna">Your mRNA, written 5′ to 3′</label>
      <p id="rna-format">Enter the six RNA bases in order. For example, <strong>GCU UUU</strong> or <strong>GCUUUU</strong> shows the format. Lowercase, separators, and optional 5′/3′ labels are accepted. Use U instead of T. The model will show the amino acids after it checks your mRNA.</p>
      <input id="rna" type="text" required aria-describedby="rna-format" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Enter two RNA codons">
      <button>Transcribe and translate</button>
    </form>
    <p id="translation" class="result" role="status" hidden></p>`;
  const template = model.querySelector('select');
  const rna = model.querySelector('input');
  const output = model.querySelector('#translation');
  const bases = {A:'U', T:'A', G:'C', C:'G'};
  const aminoAcids = {AUC:'isoleucine', CCU:'proline', CCA:'proline'};
  template.addEventListener('change', () => { output.hidden = true; rna.value = ''; });
  model.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    const answer = normalizeMrna(rna.value);
    const codons = template.value.split(' ').map(triplet => [...triplet].map(base => bases[base]).join(''));
    output.hidden = false;
    if (answer.includes('T')) {
      output.textContent = 'This box takes mRNA. Use U, the RNA base that replaces T.';
    } else if (!/^[ACGU]{6}$/.test(answer)) {
      output.textContent = 'Enter exactly six RNA bases using A, C, G, and U. Spaces between codons are optional.';
    } else if (answer === codons.join('')) {
      output.textContent = `Correct: 5′–${codons.join(' ')}–3′. Translation: ${codons.map(codon => aminoAcids[codon]).join(' → ')}.`;
    } else {
      const offset = answer.slice(0, 3) === codons[0] ? 3 : 0;
      const dna = template.value.split(' ')[offset / 3];
      output.textContent = `Check codon ${offset / 3 + 1} against the DNA template triplet ${dna}. Pair T with A, A with U, G with C, and C with G.`;
    }
  });
}
function cross(model) {
  const options = '<option>Rr</option><option>RR</option><option>rr</option>';
  model.innerHTML = `<label for="parent1">Parent 1</label><select id="parent1">${options}</select>
    <label for="parent2">Parent 2</label><select id="parent2">${options}</select>
    <label for="forecast">Predict the recessive offspring percentage (optional)</label>
    <select id="forecast"><option value="">Choose a prediction</option><option>0</option><option>25</option><option>50</option><option>100</option></select>
    <button type="button">Build Punnett square</button><div class="result" id="offspring" hidden></div><p id="cross-status" class="status" role="status"></p>`;
  const [first,second,forecast] = model.querySelectorAll('select');
  const output = model.querySelector('#offspring');
  const status = model.querySelector('#cross-status');
  [first,second,forecast].forEach(control => control.addEventListener('change', () => {
    output.hidden = true; status.textContent = '';
    if(control !== forecast) forecast.value = '';
  }));
  model.querySelector('button').addEventListener('click', () => {
    let recessive = 0;
    const rows = [...first.value].map(a => '<tr><th scope="row">' + a + '</th>' + [...second.value].map(b=>{
      const genotype = [a,b].sort().join('');
      if (genotype === 'rr') recessive++;
      return `<td>${genotype}</td>`;
    }).join('') + '</tr>');
    const chance = recessive * 25;
    output.innerHTML = `<table><caption>Offspring genotypes</caption><thead><tr><th scope="col">Gametes</th><th scope="col">${second.value[0]}</th><th scope="col">${second.value[1]}</th></tr></thead><tbody>${rows.join('')}</tbody></table>
      <p>Recessive pattern: ${recessive} of 4 outcomes · ${chance}%.</p>`;
    output.hidden = false;
    status.textContent = !forecast.value ? 'Punnett square built.' : Number(forecast.value) === chance ? 'Your prediction matches.' : 'Compare your prediction with the number of rr boxes.';
  });
}

if (index < 0) renderHome();
else {
  const station = stations[index];
  renderStation(station,index);
  const models = {prairie,stream,selection,carbon,genes,cross};
  models[station.id](document.querySelector('#model'));
}
