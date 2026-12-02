const { randomBytes, randomUUID } = require('node:crypto');
const QR = require('qrcode');
const { existsSync, readdirSync } = require('node:fs');
const bank = require('./showdown-question-bank');
const names = [...new Set(bank.map(q => q.category))];
const bankIds = new Set(bank.map(q => q.id));
const hasMemory = q => Boolean(q.image || q.memory);
const isText = q => !hasMemory(q) && !q.visual;
const levels = [1,2,3];
const groupLevels = rows => levels.map(level => rows.filter(q => q.difficulty === level));
const originalAvatarCount = require('./avatars');
const avatarDirectory = __dirname + '/showdown/portraits';
const extraAvatars = existsSync(avatarDirectory) ? readdirSync(avatarDirectory) : [];
const portraits = extraAvatars.filter(name => /^[a-z0-9-]+\.(?:png|jpe?g|webp)$/i.test(name)).sort().slice(0,50-originalAvatarCount);
const avatarCount = originalAvatarCount + portraits.length;

const shuffle = array => {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

function makePlan(excluded = new Set(), soloPlayers = 4) {
  const available = shuffle(bank.filter(q => !excluded.has(q.id)));
  const reserve = new Set();
  for (const name of names) {
    for (const [index, rows] of groupLevels(available.filter(q => q.category === name)).entries()) {
      // Keep up to six per level for each solo category, while leaving cards for Mixte.
      const keep = Math.min(6, Math.max(0,rows.length - (index < 2 ? 2 : 0)));
      const candidates = [...rows].sort((a,b) => Number(hasMemory(a)) - Number(hasMemory(b)));
      candidates.slice(0,keep).forEach(q => reserve.add(q));
    }
  }
  const pool = available.filter(q => !reserve.has(q));
  const quotas = [[12,8],[8,12]];
  for (const level of [1,2]) {
    if (pool.filter(q => q.difficulty === level).length < 20) {
      throw Error('Il faut assez de questions faciles et intermédiaires pour les deux manches. Réactive des questions.');
    }
  }
  const themes = shuffle(names).filter(name => pool.filter(q => q.category === name && q.difficulty < 3).length >= 2);
  const counts = new Map(themes.map(name => [name,[1,2].map(level =>
    pool.filter(q => q.category === name && q.difficulty === level).length)]));
  const failed = new Set();
  function assign(index, remaining) {
    if (index === themes.length) return [];
    const key = [index,...remaining.flat()].join(',');
    if (failed.has(key)) return null;
    const available = counts.get(themes[index]);
    for (const [first,second] of shuffle([[0,0],[0,1],[1,0],[1,1]])) {
      if (!remaining[0][first] || !remaining[1][second] || !available[first]
        || available[second] < (first === second ? 2 : 1)) continue;
      const next = remaining.map(row => [...row]);
      next[0][first]--;
      next[1][second]--;
      const tail = assign(index + 1,next);
      if (tail) return [[first+1,second+1],...tail];
    }
    failed.add(key);
    return null;
  }
  // Favor category coverage. Under a very restrictive selection, keep the difficulty quotas.
  const assignments = assign(0,quotas);
  const take = (level,name) => {
    const index = pool.findIndex(q => q.difficulty === level && (!name || q.category === name));
    return pool.splice(index,1)[0];
  };
  const collective = quotas.map((quota,round) => {
    const rows = assignments ? themes.map((name,index) => take(assignments[index][round],name)) : [];
    for (const [index, count] of quota.entries()) {
      const remaining = count - rows.filter(q => q.difficulty === index + 1).length;
      for (let i = 0; i < remaining; i++) rows.push(take(index+1));
    }
    return shuffle(rows);
  });
  const pairs = [];
  for (const name of names) {
    for (const level of [2,3]) {
      const group = pool.filter(q => q.category === name && q.difficulty === level && isText(q))
        .sort((a,b) => a.question.length - b.question.length);
      for (let i = 0; i + 1 < group.length; i += 2) pairs.push([group[i],group[i+1]]);
    }
  }
  // Keep the 90-second finale rapid and assign comparable prompts to both players.
  const short = pair => pair.every(q => q.question.length <= 110 && q.options.every(o => o.length <= 45));
  const finals = [...shuffle(pairs.filter(short)), ...shuffle(pairs.filter(pair => !short(pair)))].slice(0,22);
  if (finals.length !== 22) throw Error('Il faut 44 questions textuelles appariées pour la finale. Réactive des questions.');
  const committed = new Set([...collective.flat(),...finals.flat()]);
  const remaining = available.filter(q => !committed.has(q));
  const categories = new Map(names.flatMap(name => {
    const rows = remaining.filter(q => q.category === name);
    return rows.length >= 6 ? [[name,groupLevels(rows)]] : [];
  }));
  if (categories.size < soloPlayers) throw Error(`Il faut ${soloPlayers} catégories avec au moins six questions pour la manche 3.`);
  const spare = remaining.filter(q => isText(q) && !reserve.has(q));
  return { categories, collective, finals, spare };
}

function installShowdown(app, io) {
  const namespace = io.of('/showdown');
  const rooms = new Map();
  // Faster feedback only for local automated tests. Competitive timings remain fixed in normal use.
  const speed = process.env.NODE_ENV === 'test' ? Number(process.env.SHOWDOWN_CLOCK) || 1 : 1;
  const duration = ms => Math.max(50, Math.round(ms * speed));
  const ms = {answer:duration(10000), memory:duration(6000),
    ranking:duration(8000), final:duration(90000)};
  const powers = {1:['half','challenge'],2:['double','block','steal']};

  app.get('/showdown/', (_req,res) => res.sendFile('index.html', {root: __dirname + '/showdown'}));
  for (const file of ['showdown.css','showdown-client.js','fred-bleu.jpg','fred-or.png','accueil-diamant.png','accueil.mp3','memoire-plateau.png','memoire-cables.png']) {
    app.get('/showdown/' + file, (_req,res) => res.sendFile(file, {root: __dirname + '/showdown'}));
  }
  app.get('/showdown/portrait/:id', (req,res) => {
    const id = Number(req.params.id);
    const file = Number.isInteger(id) && portraits[id - originalAvatarCount - 1];
    if (!file) return res.sendStatus(404);
    res.sendFile(file, {root:avatarDirectory});
  });
  app.get('/showdown/qr/:code', async (req,res) => {
    if (!rooms.has(req.params.code)) return res.sendStatus(404);
    const origin = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
    res.type('image/svg+xml').send(await QR.toString(`${origin}/showdown/?r=${encodeURIComponent(req.params.code)}`, {type:'svg', margin:4}));
  });

  const players = r => [...r.players.values()];
  const rank = list => [...list].sort((a,b) => b.score - a.score || a.seed - b.seed);
  const competitive = r => players(r).filter(p => r.active.includes(p.id));
  const summary = p => ({id:p.id, name:p.name, avatar:p.avatar, score:p.score, online:!!p.socket});
  const availableHelpers = r => players(r).filter(p => !r.active.includes(p.id));
  const stageThreeCount = count => count === 8 ? 4 : Math.min(5,count);
  const soloRows = (r,name) => r.plan.categories.get(name)?.map(rows => rows.filter(q => !r.played.has(q.id)));
  const pickCategories = r => [...r.plan.categories.keys()].map(name => ({
    name, used:r.used.has(name), counts:soloRows(r,name).map(rows => rows.length),
  }));

  function publicQuestion(r, display, admin, player) {
    if (!r.q || !['observe','reading','question','assisted','correction','barrage','finalRun'].includes(r.phase)) return null;
    if (r.phase === 'observe') return {image:r.q.image, memory:r.q.memory};
    if (r.phase === 'reading') return {text:display ? r.q.question : undefined, visual:display ? r.q.visual : undefined, solution:admin ? r.q.options[r.q.correct] : undefined};
    if (r.phase === 'finalRun' && !display) return player?.id === r.turn ? {options:r.q.options} : null;
    if (r.phase === 'assisted' && !display && player?.id !== r.called) return null;
    if (r.round === 3 && !display && player?.id !== r.turn && player?.id !== r.called) return null;
    if (r.phase === 'barrage' && !display && !r.tie?.ids.includes(player?.id)) return null;
    const hidden = r.phase === 'question' ? r.powersByPlayer.get(player?.id)?.hidden : null;
    return {text:r.q.question, visual:r.q.visual, options:r.q.options.map((o,i) => hidden?.includes(i) ? null : o),
      image:r.phase === 'correction' ? r.q.image : undefined,
      memory:r.phase === 'correction' ? r.q.memory : undefined,
      explanation:r.phase === 'correction' ? r.q.explanation : undefined,
      solution:admin && r.round < 4 ? r.q.options[r.q.correct] : undefined,
      correct:r.phase === 'correction' ? r.q.correct : undefined};
  }

  function snapshot(r, display, admin, player) {
    const reveal = r.phase !== 'lobby' || (r.players.size > 0 && players(r).every(p => p.avatar));
    return {
      code:r.code, phase:r.phase, round:r.round, ends:r.ends, serverNow:Date.now(), ticket:r.ticket,
      paused:r.paused, remaining:r.remaining, clockId:r.clockId,
      count:r.players.size, capacity:r.capacity, closed:r.closed, avatars:avatarCount,
      taken:players(r).filter(p => p.avatar && p !== player).map(p => p.avatar),
      lobby: r.phase === 'lobby' ? players(r).map(p => ({
        id:admin ? p.id : undefined, ready:!!p.avatar, online:!!p.socket, ...(reveal ? summary(p) : {}),
      })) : [],
      allReady: r.players.size >= 3 && players(r).every(p => p.avatar && p.socket),
      me:player ? {...summary(player), active:r.active.includes(player.id), powers:r.round < 3 && r.active.includes(player.id) ? player.powers : null, pick:r.answers.get(r.phase === 'correction' && player.id === r.called ? r.turn : player.id),
        rank: r.active.includes(player.id) ? 1 + competitive(r).filter(p => p.score > player.score).length : null,
        selected:r.powersByPlayer.get(player.id)?.power, blocked:r.blocked.has(player.id)} : null,
      q:publicQuestion(r,display,admin,player), number:r.index + 1, total:r.sequence.length,
      category:r.category, difficulty:r.round === 3 ? r.q?.difficulty : undefined,
      ranking:['ranking','qualification'].includes(r.phase) ? rank(competitive(r)).map(summary) : [],
      qualifiers:r.phase === 'qualification' ? r.qualified : [],
      targets:r.phase === 'reading' && player && r.active.includes(player.id) ? competitive(r).filter(p => p !== player).map(summary) : [],
      results:r.phase === 'correction' ? (display ? r.results : r.results.filter(item => item.id === player?.id)) : [],
      challenges:display && r.phase === 'correction' ? r.challenges : [],
      challenge: player && ['reading','question'].includes(r.phase)
        ? [...r.powersByPlayer].filter(([,action]) => action.power === 'challenge' && action.target === player.id)
          .map(([id]) => summary(r.players.get(id))) : [],
      called:r.called ? summary(r.players.get(r.called)) : null,
      availableHelpers:admin && ['pick','pickConfirmed'].includes(r.phase) ? availableHelpers(r).map(summary) : [],
      helperCount:admin && ['pick','pickConfirmed'].includes(r.phase) ? Math.min(2,availableHelpers(r).length) : 0,
      helpers:r.round === 3 && r.phase === 'question' && player?.id === r.turn ? r.helpers.map(id => summary(r.players.get(id))) : [],
      turn:r.turn ? summary(r.players.get(r.turn)) : null,
      categories:display && ['pick','pickConfirmed'].includes(r.phase) ? pickCategories(r) : [],
      draft:admin && ['pick','pickConfirmed'].includes(r.phase) ? r.draft : undefined,
      tie:r.phase === 'barrage' ? r.tie.slots : null,
      oral:admin && r.phase === 'tieWait' ? r.tie.ids.map(id => summary(r.players.get(id))) : [],
      finalScore:r.round === 4 && r.turn ? r.players.get(r.turn).score : null,
      target:r.round === 4 && r.finalIndex === 1 ? r.players.get(r.finalists[0]).score : null,
      feedback:r.phase === 'finalRun' ? r.feedback : null,
      finalists:r.finalists.map(id => summary(r.players.get(id))),
      winner:r.winner ? summary(r.players.get(r.winner)) : null,
    };
  }

  function push(r) {
    if (r.hostSocket) namespace.to(r.hostSocket).emit('showdown:state', snapshot(r,true,false));
    if (r.remoteSocket) namespace.to(r.remoteSocket).emit('showdown:state', snapshot(r,true,true));
    for (const p of players(r)) {
      if (p.socket) namespace.to(p.socket).emit('showdown:state', snapshot(r,false,false,p));
    }
  }

  function armTimer(r, delay) {
    r.ends = Date.now() + delay;
    r.timer = setTimeout(r.onTimer,delay);
  }

  function phase(r, next, delay, callback) {
    clearTimeout(r.timer);
    r.phase = next;
    r.ticket++;
    r.ends = 0;
    r.onTimer = callback;
    if (delay) {
      r.clockId++;
      armTimer(r,delay);
    }
    push(r);
  }

  function togglePause(r) {
    if (!r.paused) {
      r.remaining = r.ends ? Math.max(1,r.ends - Date.now()) : 0;
      clearTimeout(r.timer);
      r.ends = 0;
    } else if (r.onTimer && r.remaining) {
      armTimer(r,r.remaining);
      r.remaining = 0;
    }
    r.paused = !r.paused;
    push(r);
  }

  function prepareQuestion(r, source) {
    r.played.add(source.id);
    const options = shuffle(source.options);
    r.q = {...source, options, correct:options.indexOf(source.options[0])};
    r.answers = new Map();
  }

  function nextQuestion(r) {
    r.index++;
    r.blocked.clear();
    r.powersByPlayer.clear();
    r.called = null;
    prepareQuestion(r,r.sequence[r.index]);
    const begin = () => phase(r,'reading');
    if (hasMemory(r.q)) phase(r,'observe',ms.memory,begin);
    else begin();
  }

  function eligible(r) {
    return (r.round === 3 ? [r.turn] : r.active).filter(id => !r.blocked.has(id));
  }

  function correct(r) {
    const counted = eligible(r);
    const earliest = counted.filter(id => r.answers.get(id)?.choice === r.q.correct)
      .sort((a,b) => r.answers.get(a).order - r.answers.get(b).order)[0];
    const base = new Map();
    for (const id of counted) {
      if (r.answers.get(id)?.choice === r.q.correct) base.set(id,r.round === 3 ? r.q.difficulty : id === earliest ? 2 : 1);
    }
    const gains = new Map(base);
    const transfers = new Map();
    const challenges = [];
    for (const [id, action] of r.powersByPlayer) {
      if (action.power === 'challenge') {
        const won = base.has(id) && !base.has(action.target);
        if (won) gains.set(id,(gains.get(id) || 0) + 1);
        challenges.push({by:id,target:action.target,won});
      }
      if (action.power === 'double') gains.set(id,(gains.get(id) || 0) + (base.get(id) || 0));
      if (action.power === 'steal') {
        const points = base.get(action.target) || 0;
        gains.set(action.target,(gains.get(action.target) || 0) - points);
        gains.set(id,(gains.get(id) || 0) + points);
        transfers.set(action.target,{to:id, name:r.players.get(id).name, points});
      }
    }
    const participants = r.round === 3 ? [r.players.get(r.turn)] : players(r);
    r.results = participants.map(p => {
      const pick = r.answers.get(p.id);
      const gain = gains.get(p.id) || 0;
      p.score += gain;
      return {...summary(p), gain, answer:pick?.choice ?? null, correct:pick?.choice === r.q.correct,
        blocked:r.blocked.has(p.id), transfer:transfers.get(p.id), ranked:r.active.includes(p.id)};
    });
    r.challenges = challenges;
    phase(r,'correction');
  }

  function afterQuestion(r) {
    if (r.index + 1 < r.sequence.length) {
      if (r.round < 3 && (r.index + 1) % 10 === 0) return phase(r,'ranking',ms.ranking,() => nextQuestion(r));
      return nextQuestion(r);
    }
    if (r.round === 1) return qualify(r,r.players.size === 8 ? 6 : Math.min(r.active.length,Math.max(4,Math.ceil(r.active.length * 0.8))));
    if (r.round === 2) return qualify(r,r.players.size === 8 ? 4 : stageThreeCount(r.active.length));
    if (r.turnIndex + 1 < r.order.length) return phase(r,'turnDone');
    r.turn = null;
    qualify(r,2);
  }

  function qualify(r, count) {
    const ordered = rank(competitive(r));
    const cutoff = ordered[count - 1].score;
    const certain = ordered.filter(p => p.score > cutoff).map(p => p.id);
    const tied = ordered.filter(p => p.score === cutoff).map(p => p.id);
    const slots = count - certain.length;
    const done = winners => {
      r.qualified = [...certain, ...winners];
      phase(r,'qualification');
    };
    if (slots === tied.length) done(tied);
    else startTie(r,tied,slots,done);
  }

  function startTie(r, ids, slots, done) {
    r.tie = {ids, slots, done, winners:[]};
    tieQuestion(r);
  }

  function tieQuestion(r) {
    const index = r.plan.spare.findIndex(q => !r.played.has(q.id)
      && (r.round !== 4 || q.difficulty >= 2)
      && (r.round === 4 || r.used.has(q.category)
        || (soloRows(r,q.category)?.flat().length || 0) > 6));
    const q = index < 0 ? null : r.plan.spare.splice(index,1)[0];
    if (!q) {
      r.q = null;
      return phase(r,'tieWait');
    }
    prepareQuestion(r,q);
    phase(r,'barrage',ms.answer,() => tieQuestion(r));
  }

  function tieWinner(r,id) {
    const tie = r.tie;
    tie.winners.push(id);
    tie.ids = tie.ids.filter(other => other !== id);
    tie.slots--;
    if (tie.ids.length === tie.slots) tie.winners.push(...tie.ids);
    else if (tie.slots) return tieQuestion(r);
    r.tie = null;
    tie.done(tie.winners);
  }

  function roundStart(r,round) {
    r.round = round;
    r.index = -1;
    r.q = null;
    r.blocked.clear();
    r.powersByPlayer.clear();
    for (const p of players(r)) {
      p.score = 0;
      p.powers = Object.fromEntries((powers[round] || []).map(power => [power,true]));
    }
    if (round < 3) {
      r.sequence = r.plan.collective[round - 1];
      r.category = 'Mixte';
    }
    phase(r,'roundReady');
  }

  function pick(r,index) {
    r.turnIndex = index;
    r.turn = r.order[index];
    r.q = null;
    r.index = -1;
    r.category = null;
    r.called = null;
    r.helpers = [];
    r.draft = null;
    phase(r,'pick');
  }

  function finalSetup(r) {
    r.round = 4;
    r.finalists = [...r.qualified].reverse();
    r.active = [...r.finalists];
    for (const p of competitive(r)) p.score = 0;
    r.finalIndex = 0;
    r.turn = r.finalists[0];
    r.feedback = null;
    r.q = null;
    phase(r,'finalReady');
  }

  function finalStart(r) {
    r.index = 0;
    r.sequence = r.plan.finals.map(pair => pair[r.finalIndex]);
    r.feedback = null;
    prepareQuestion(r,r.sequence[0]);
    phase(r,'finalRun',ms.final,() => finalEnd(r));
  }

  function finalEnd(r) {
    if (r.finalIndex === 0) {
      r.finalIndex = 1;
      r.turn = r.finalists[1];
      r.q = null;
      r.feedback = null;
      return phase(r,'finalReady');
    }
    const [a,b] = rank(competitive(r));
    r.turn = null;
    const finish = ([id]) => { r.winner = id; phase(r,'winner'); };
    if (a.score === b.score) startTie(r,[a.id,b.id],1,finish);
    else finish([a.id]);
  }

  function answer(r,p,{choice,ticket} = {}) {
    if (r.paused || ticket !== r.ticket || !r.q || Date.now() >= r.ends || !Number.isInteger(choice) || choice < -1 || choice > 3) return;
    if (r.phase === 'finalRun') {
      if (r.turn !== p.id) return;
      const ok = choice === r.q.correct;
      if (ok) p.score++;
      r.feedback = {type:choice === -1 ? 'pass' : ok ? 'bell' : 'buzz', serial:r.ticket};
      r.q = null;
      r.index++;
      if (r.sequence[r.index]) prepareQuestion(r,r.sequence[r.index]);
      r.ticket++;
      return push(r);
    }
    if (choice < 0) return;
    if (r.phase === 'barrage') {
      if (!r.tie.ids.includes(p.id) || r.answers.has(p.id)) return;
      r.answers.set(p.id,{choice});
      if (choice === r.q.correct) return tieWinner(r,p.id);
      if (r.tie.ids.every(id => r.answers.has(id))) tieQuestion(r);
      return;
    }
    if (r.phase === 'assisted') {
      if (p.id !== r.called) return;
      r.answers.set(r.turn,{choice,order:++r.answerOrder});
      return correct(r);
    }
    if (r.phase !== 'question') return;
    const counted = eligible(r);
    if (!counted.includes(p.id) && !(r.round === 2 && !r.active.includes(p.id))) return;
    if (r.powersByPlayer.get(p.id)?.hidden?.includes(choice)) return;
    const pick = r.answers.get(p.id);
    if (pick && (pick.changed || r.round === 3 || pick.choice === choice)) return;
    r.answers.set(p.id,{choice,changed:!!pick,order:++r.answerOrder});
    if (counted.every(id => r.answers.has(id))) correct(r);
    else push(r);
  }

  function usePower(r,p,{power,target,ticket} = {}) {
    if (r.paused || ticket !== r.ticket || r.phase !== 'reading' || !r.active.includes(p.id)
      || !powers[r.round]?.includes(power) || !p.powers[power] || r.powersByPlayer.has(p.id)) return 'Joker indisponible.';
    if (['block','steal','challenge'].includes(power)) {
      if (target === p.id || !r.active.includes(target)) return 'Cible indisponible.';
      if ([...r.powersByPlayer.values()].some(action => action.target === target)) return 'Cette cible a déjà été choisie. Ton joker est conservé.';
    }
    if (power === 'block' && r.blocked.size >= r.active.length - 1) return 'Il doit rester au moins un joueur autorisé.';
    const hidden = power === 'half' ? shuffle([0,1,2,3].filter(i => i !== r.q.correct)).slice(0,2) : null;
    r.powersByPlayer.set(p.id,{power,target:['double','half'].includes(power) ? null : target,hidden});
    if (power === 'block') r.blocked.add(target);
    p.powers[power] = false;
    push(r);
  }

  namespace.on('connection',s => {
    const current = () => rooms.get(s.data.code);
    const player = r => {
      const p = r?.players.get(s.data.playerId);
      return p?.socket === s.id ? p : null;
    };
    const host = r => r?.hostSocket === s.id || r?.remoteSocket === s.id;
    const admin = r => r?.remoteSocket === s.id;
    s.on('showdown:host',({code,key,remote} = {},reply = () => {}) => {
      if (s.data.code) return reply({error:'Recharge la page pour changer de salon.'});
      let r = rooms.get(code);
      if (remote && (!r || !key || r.key !== key)) return reply({error:'Lien Game Master invalide ou salon fermé.'});
      if (!r || !key || r.key !== key) {
        do { code = randomBytes(3).toString('hex').toUpperCase(); } while (rooms.has(code));
        r = {code, key:randomUUID(), players:new Map(), nextSeed:0, capacity:Math.min(35,avatarCount), closed:false,
          phase:'lobby', round:0, ticket:0, ends:0, clockId:0, paused:false, remaining:0, index:-1,
          sequence:[], active:[], finalists:[], played:new Set(), excluded:new Set(),
          qualified:[], used:new Set(), answers:new Map(), powersByPlayer:new Map(), blocked:new Set(), answerOrder:0};
        rooms.set(code,r);
      }
      if (remote) r.remoteSocket = s.id;
      else r.hostSocket = s.id;
      s.data.code = r.code;
      reply({code:r.code,key:r.key});
      push(r);
    });
    s.on('showdown:join',({code,token,name} = {},reply = () => {}) => {
      const r = rooms.get(code);
      if (!r || (s.data.code && s.data.code !== code) || host(r)) return reply({error:'Salon introuvable.'});
      let p = player(r) || (token && players(r).find(candidate => candidate.token === token));
      if (!p) {
        if (!name) return reply({error:token ? 'Reconnexion impossible. Saisis ton pseudo.' : 'Choisis ton pseudo.'});
        if (r.phase !== 'lobby' || r.closed || r.players.size >= r.capacity) return reply({error:'Inscriptions closes ou salon complet.'});
        const clean = typeof name === 'string' ? name.trim().slice(0,24) : '';
        if (!clean) return reply({error:'Choisis ton pseudo.'});
        p = { id:randomUUID(), token:randomUUID(), name:clean, score:0, avatar:null, seed:r.nextSeed++};
        r.players.set(p.id,p);
      }
      p.socket = s.id;
      s.data = {code,playerId:p.id};
      reply({token:p.token});
      push(r);
    });
    s.on('showdown:ready',(avatar,reply = () => {}) => {
      const r = current(), p = player(r);
      if (!p || r.phase !== 'lobby' || p.avatar || !Number.isInteger(avatar) || avatar < 1 || avatar > avatarCount) return reply({error:'Choix indisponible.'});
      if (players(r).some(other => other.avatar === avatar)) return reply({error:'Cet avatar vient d’être choisi. Essaie-en un autre.'});
      p.avatar = avatar;
      reply({});
      push(r);
    });
    s.on('showdown:answer', data => { const r = current(), p = player(r); if (p) answer(r,p,data); });
    s.on('showdown:power',(data,reply = () => {}) => {
      const r = current(), p = player(r);
      if (p) reply({error:usePower(r,p,data)});
    });
    s.on('showdown:assist',({id,ticket} = {},reply = () => {}) => {
      const r = current(), p = player(r);
      if (!p || r.paused || r.round !== 3 || r.phase !== 'question' || p.id !== r.turn || r.answers.has(p.id)
        || ticket !== r.ticket || Date.now() >= r.ends || !r.helpers.includes(id) || !r.players.get(id)?.socket) {
        return reply({error:'Ce collègue n’est plus disponible pour cette question.'});
      }
      r.helpers = r.helpers.filter(helper => helper !== id);
      r.called = id;
      phase(r,'assisted',ms.answer,() => correct(r));
      reply({});
    });
    s.on('showdown:control',({action,value,ticket} = {}, reply = () => {}) => {
      const r = current();
      if (!admin(r) || ticket !== r.ticket) return reply({error:'Commande indisponible.'});
      if (action === 'pause' && !['lobby','winner'].includes(r.phase)) { togglePause(r); return reply({}); }
      if (r.paused) return reply({error:'La partie est en pause.'});
      if (r.phase === 'lobby') {
        if (action === 'close') r.closed = !r.closed;
        if (action === 'cap' && Number.isInteger(value) && value >= Math.max(3,r.players.size)) r.capacity = Math.min(50,avatarCount,value);
        if (action === 'remove' && r.players.has(value)) {
          const removed = r.players.get(value);
          if (removed.socket) namespace.to(removed.socket).emit('showdown:removed');
          r.players.delete(value);
        }
        if (action === 'start' && snapshot(r,true,true).allReady) {
          try { r.plan = makePlan(r.excluded,stageThreeCount(r.players.size)); } catch(error) { return reply({error:error.message}); }
          r.closed = true;
          r.active = players(r).map(p => p.id);
          roundStart(r,1);
        } else push(r);
      }
      else if (action === 'reveal' && r.phase === 'reading') phase(r,'question',ms.answer,() => correct(r));
      else if (action === 'next' && r.phase === 'correction') afterQuestion(r);
      else if (action === 'next' && r.phase === 'roundReady') {
        if (r.round === 3) pick(r,0); else nextQuestion(r);
      }
      else if (action === 'next' && r.phase === 'qualification') {
        if (r.round === 1) { r.active = r.qualified; roundStart(r,2); }
        else if (r.round === 2) { r.active = r.qualified; r.order = [...r.qualified]; roundStart(r,3); }
        else finalSetup(r);
      }
      else if (action === 'select' && r.phase === 'pick') {
        const {category, levels, helpers} = value || {};
        const eligibleHelpers = availableHelpers(r);
        if (!Array.isArray(helpers) || new Set(helpers).size !== Math.min(2,eligibleHelpers.length)
          || helpers.length !== new Set(helpers).size || !helpers.every(id => eligibleHelpers.some(p => p.id === id))) {
          return reply({error:'Choisis les collègues-jokers disponibles.'});
        }
        const choices = typeof category === 'string' && soloRows(r,category);
        if (!choices || r.used.has(category) || !Array.isArray(levels) || levels.length !== 6
          || !levels.every(level => [1,2,3].includes(level))
          || choices.some((rows,i) => levels.filter(level => level === i+1).length > rows.length)) {
          return reply({error:'Choisis une catégorie et six questions disponibles.'});
        }
        r.draft = {category, levels:[...levels], helpers:[...helpers]};
        r.category = category;
        phase(r,'pickConfirmed');
      }
      else if (action === 'back' && r.phase === 'pickConfirmed') {
        r.category = null;
        phase(r,'pick');
      }
      else if (action === 'next' && r.phase === 'pickConfirmed') {
        const {category,levels,helpers} = r.draft;
        const choices = soloRows(r,category).map(rows => shuffle(rows));
        r.used.add(category);
        r.helpers = [...helpers];
        r.sequence = levels.map(level => choices[level - 1].shift());
        r.draft = null;
        nextQuestion(r);
      }
      else if (action === 'next' && r.phase === 'turnDone') pick(r,r.turnIndex + 1);
      else if (action === 'next' && r.phase === 'finalReady') finalStart(r);
      else if (action === 'decide' && r.phase === 'tieWait' && r.tie.ids.includes(value)) tieWinner(r,value);
      reply({});
    });
    s.on('showdown:bank',(reply = () => {}) => {
      const r = current();
      if (!admin(r) || typeof reply !== 'function') return;
      reply({rows:bank,excluded:[...r.excluded],editable:r.phase === 'lobby'});
    });
    s.on('showdown:exclusions',(ids,reply = () => {}) => {
      const r = current();
      if (!admin(r) || typeof reply !== 'function') return;
      if (r.phase !== 'lobby' || !Array.isArray(ids) || ids.length > bank.length || !ids.every(id => bankIds.has(id))) {
        return reply({error:'La sélection se modifie avant le lancement.'});
      }
      r.excluded = new Set(ids);
      reply({excluded:[...r.excluded]});
    });
    s.on('disconnect',() => {
      const r = current(), p = player(r);
      if (p) { p.socket = null; push(r); }
      if (r?.hostSocket === s.id) r.hostSocket = null;
      if (r?.remoteSocket === s.id) r.remoteSocket = null;
    });
  });
}

module.exports = {installShowdown,makePlan};
