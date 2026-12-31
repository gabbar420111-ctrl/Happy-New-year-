(() => {
const C = CONFIG, $ = s => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const low = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 4) <= 2;
const q = new URLSearchParams(location.search);
const test = Number(q.get('test'));
const target = test ? Date.now() + test * 1000 : Date.parse(C.targets[C.timezone]);
let G = null, partying = false, fired = false;

// ---------- 3D sky (the page still works if this fails) ----------
try {
  const T = THREE, cv = $('#sky');
  const R = new T.WebGLRenderer({canvas: cv, alpha: true, antialias: !low});
  R.setPixelRatio(Math.min(devicePixelRatio, low ? 1 : 1.5));
  const S = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, .1, 400);
  cam.position.z = 14;
  const resize = () => { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); };
  addEventListener('resize', resize); resize();
  const rnd = n => (Math.random() - .5) * n;
  const tex = (draw, size = 64) => { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); return new T.CanvasTexture(c); };
  const glyph = ch => tex(x => { x.font = '50px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ff6fb5'; x.fillText(ch, 32, 36); });
  const dot = tex(x => { const g = x.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'#fff'); g.addColorStop(1,'transparent'); x.fillStyle = g; x.fillRect(0,0,64,64); });
  const points = (n, spread, size, color, map = dot) => {
    const g = new T.BufferGeometry(), a = new Float32Array(n * 3).map(() => rnd(spread));
    g.setAttribute('position', new T.BufferAttribute(a, 3));
    const p = new T.Points(g, new T.PointsMaterial({size, color, map, transparent: true, depthWrite: false}));
    S.add(p); return p;
  };
  const stars = points(low ? 700 : 1800, 140, .5, 0xffffff);
  points(40, 70, 14, 0x6a2cff).material.opacity = .08;
  const moonMap = tex((x, s) => {
    x.fillStyle = '#d9d5e8'; x.fillRect(0,0,s,s);
    for (let i = 0; i < 350; i++) { x.fillStyle = `rgba(80,75,115,${Math.random()*.22})`; x.beginPath(); x.arc(Math.random()*s, Math.random()*s, Math.random()**3*40+2, 0, 7); x.fill(); }
  }, 512);
  const moon = new T.Mesh(new T.SphereGeometry(3, 48, 48), new T.MeshStandardMaterial({map: moonMap, bumpMap: moonMap, bumpScale: .15, emissive: 0x241c4a}));
  moon.position.y = 2.2;
  const halo = new T.Sprite(new T.SpriteMaterial({map: dot, color: 0xb36bff, opacity: .45, depthWrite: false}));
  halo.scale.set(11, 11, 1); moon.add(halo); S.add(moon);
  const sun = new T.DirectionalLight(0xfff0ff, 1.1); sun.position.set(-5,3,6);
  S.add(sun, new T.AmbientLight(0x5550aa, .6));

  // five procedural places
  const world = new T.Group(); world.position.y = 1; S.add(world);
  const add = (g, geo, color, x, y, z, glow = .25) => { const m = new T.Mesh(geo, new T.MeshStandardMaterial({color, emissive: color, emissiveIntensity: glow})); m.position.set(x,y,z); g.add(m); return m; };
  const box = (w,h,d) => new T.BoxGeometry(w,h,d), ball = r => new T.SphereGeometry(r,10,8), cyl = (a,b,h,n=12) => new T.CylinderGeometry(a,b,h,n);
  const builders = [
    g => { add(g,cyl(5,5,.3,32),0x143d3a,0,-2,0); for (let i=0;i<9;i++){ const x=Math.cos(i*.7)*4, z=Math.sin(i*.7)*3; add(g,cyl(.1,.15,1.2),0x5b3b45,x,-1.3,z); add(g,ball(.7),0x2f9e7a,x,-.3,z); } add(g,box(2,.2,.6),0xc58a62,0,-1.4,1); add(g,ball(.6),0xfff3c4,0,2,-2,1); },
    g => { add(g,box(8,4.5,3),0x1877c9,0,0,0).material.opacity=.18; g.children[0].material.transparent=true; for (let i=0;i<14;i++){ const f=new T.Group(), c=[0xff8a3d,0xff5cae,0x5cfff0][i%3]; add(f,ball(.25),c,0,0,0,.8).scale.x=1.6; add(f,cyl(0,.22,.35,4),c,-.55,0,0,.8).rotation.z=-1.57; f.position.set(rnd(6),rnd(3.5),rnd(2)); f.userData.swim=.01+Math.random()*.02; g.add(f); } },
    g => { add(g,box(7,.4,4),0x342b52,0,-2,0); add(g,cyl(1,1,.15),0xffffff,0,-.8,1); add(g,cyl(.1,.3,1.2),0x999999,0,-1.4,1); add(g,ball(.18),0xffaa33,0,-.5,1,1); [-1.8,1.8].forEach(x=>add(g,box(.8,1.4,.8),0xd14b8f,x,-1.2,1)); for (let i=0;i<12;i++) add(g,box(.6,1+Math.random()*3,.6),0x4b4fd0,-5+i*.9,-1,-3,.5); },
    g => { add(g,cyl(5,5,.1,48),0x123a7a,0,-2,0,.4); add(g,ball(.8),0xfff3c4,0,1.8,-2,1); add(g,ball(.8),0xfff3c4,0,-1.95,1,.5).scale.y=.05; for (let i=0;i<20;i++) add(g,ball(.07),0xffe27a,rnd(8),rnd(3)-.5,rnd(4),1); add(g,box(2,.35,.8),0x8a4f3d,-1.5,-1.75,1.5); },
    g => { add(g,box(7,.2,4),0x221c46,0,-2,0); add(g,box(7,4,.2),0x101438,0,0,-2); for (let i=0;i<24;i++) add(g,box(.5,.5,.1),[0x35e0ff,0xff4fd8,0x20265c][i%3],-2.8+(i%8)*.8,-.4+Math.floor(i/8)*.8,-1.85,.9); add(g,box(2.6,.7,1),0x8f4fff,0,-1.5,0); add(g,box(2.6,.9,.3),0x8f4fff,0,-1,-.5); add(g,new T.TorusGeometry(.8,.06,8,32),0xff5cae,2.6,1,-1,1); }
  ];
  let place = null;
  const show = i => {
    world.children.slice().forEach(c => { c.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); }); world.remove(c); });
    place = new T.Group(); builders[i](place); world.add(place); moon.visible = false;
    if (window.gsap && !calm) gsap.from(place.scale, {x:0, y:0, z:0, duration:1.2, ease:'back.out'});
  };
  const home = () => { if (place) place.visible = false; moon.visible = true; };

  // celebration: fireworks, hearts, petals, shooting star
  const bursts = [];
  const burst = () => {
    if (!partying || document.hidden || bursts.length > 8) return;
    const p = points(low ? 80 : 200, .1, .35, new T.Color().setHSL(Math.random(), 1, .65));
    p.position.set(rnd(14), rnd(10)+2, rnd(6));
    p.userData = {age: 0, v: Array.from({length: p.geometry.attributes.position.count}, () => new T.Vector3().randomDirection().multiplyScalar(.04+Math.random()*.1))};
    bursts.push(p);
  };
  const falling = [];
  const party = () => {
    home(); partying = true;
    if (!falling.length) ['❤','❀'].forEach(c => falling.push(points(low ? 500 : 1500, 40, .6, 0xffffff, glyph(c))));
    for (let i = 0; i < (calm ? 1 : 30); i++) setTimeout(burst, i * 500);
    if (window.gsap && !calm) gsap.fromTo(cam.position, {z:30}, {z:14, duration:4, ease:'power2.out'});
  };
  const shoot = new T.Mesh(box(3,.03,.03), new T.MeshBasicMaterial({color: 0xffffff})); shoot.rotation.z = -.4; shoot.position.x = 99; S.add(shoot);
  let drag = 0, last = 0;
  addEventListener('pointerdown', e => last = e.clientX);
  addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') { drag += (e.clientX - last) * .008; last = e.clientX; } });
  const loop = t => {
    requestAnimationFrame(loop);
    const m = calm ? 0 : 1;
    moon.rotation.y = t * .00012 * m + drag; world.rotation.y = Math.sin(t*.0002)*.3*m + drag;
    stars.rotation.y = t * .00001 * m;
    shoot.position.x += .7; shoot.position.y -= .3;
    if (m && shoot.position.x > 40 && Math.random() < (partying ? .08 : .006)) shoot.position.set(-30, 8 + rnd(14), -8);
    if (place && place.visible) place.children.forEach(f => { if (f.userData.swim && m) { f.position.x += f.userData.swim; if (f.position.x > 3.6) f.position.x = -3.6; } });
    falling.forEach((p, i) => { if (m) { p.position.y -= .03 + i*.01; p.rotation.y += .001; if (p.position.y < -20) p.position.y = 20; } });
    for (let i = bursts.length - 1; i >= 0; i--) {
      const p = bursts[i], a = p.geometry.attributes.position;
      p.userData.v.forEach((v, j) => { v.y -= .0012; v.multiplyScalar(.98); a.setXYZ(j, a.getX(j)+v.x, a.getY(j)+v.y, a.getZ(j)+v.z); });
      a.needsUpdate = true; p.material.opacity = 1 - (++p.userData.age)/90;
      if (p.userData.age > 90) { S.remove(p); p.geometry.dispose(); p.material.dispose(); bursts.splice(i, 1); }
    }
    R.render(S, cam);
  };
  requestAnimationFrame(loop);
  G = {show, home, party};
} catch (e) { console.warn('3D unavailable', e); $('#sky').hidden = true; }

// ---------- page ----------
const floaters = (ch, n) => { for (let i = 0; i < (calm ? 0 : n); i++) { const s = document.createElement('span'); s.className = 'fly'; s.textContent = ch; s.style.left = Math.random()*90+'vw'; s.style.animationDelay = Math.random()*2+'s'; ($('#view').open ? $('#view') : document.body).append(s); setTimeout(() => s.remove(), 9500); } };

const viewer = $('#view');
viewer.querySelector('button').onclick = () => viewer.close();
C.photos.forEach((name, i) => ['#gallery', '#holo'].forEach(id => {
  const b = document.createElement('button'), img = new Image();
  b.className = 'frame'; img.loading = 'lazy'; img.alt = 'Moon memory ' + (i+1); img.src = 'assets/photos/' + name;
  img.onerror = () => { b.textContent = '🌙 Add ' + name; b.disabled = true; };
  b.onclick = () => { viewer.querySelector('img').src = img.src; viewer.showModal(); if (window.gsap && !calm) gsap.from('#view img', {scale:.3, rotationY:90, duration:.8}); floaters('💗', 14); };
  b.append(img); $(id).append(b);
}));

C.places.forEach(([name, line], i) => { const b = document.createElement('button'); b.textContent = name; b.onclick = () => { if (G) G.show(i); $('#caption').textContent = line; }; $('#places').append(b); });
new IntersectionObserver(e => { if (e[0].isIntersecting && G) G.home(); }, {threshold:.6}).observe($('.hero'));

const openLetter = () => {
  const el = $('#letter'); if (!el.hidden) return; el.hidden = false; $('#open').hidden = true;
  let n = 0; const type = () => { el.textContent = C.letter.slice(0, n += calm ? C.letter.length : 2); if (n < C.letter.length) setTimeout(type, 30); }; type();
};
const unlocked = () => fired || Date.now() >= target;
$('#open').onclick = () => unlocked() ? openLetter() : $('#open').textContent = 'Sealed until midnight 💌';
$('#reveal').onclick = () => { openLetter(); $('#letter').scrollIntoView({behavior: calm ? 'auto' : 'smooth', block:'center'}); };

const celebrate = () => {
  fired = true; $('#intro').hidden = true; $('#party').hidden = false; document.body.classList.add('party');
  $('#open').textContent = 'Open the letter'; openLetter();
  $('#party').scrollIntoView({block:'start'});
  if (G) G.party();
  floaters('❤️', 25); floaters('🌹', 12);
  if (window.gsap && !calm) gsap.from('#party > h2, #party > p', {opacity:0, y:60, rotationX:-90, scale:.5, duration:1.2, stagger:1});
};
$('#preview').onclick = $('#replay').onclick = celebrate;

// music: starts only after a tap; never required
let audio = null;
if (C.music) {
  audio = new Audio(C.music); audio.loop = true; audio.volume = C.volume;
  const start = () => audio.play().then(() => { $('#mute').hidden = false; removeEventListener('click', start); }).catch(() => {});
  addEventListener('click', start);
}
$('#mute').onclick = () => { audio.muted = !audio.muted; $('#mute').textContent = audio.muted ? 'Unmute' : 'Mute'; };
const root = document.documentElement;
if (!root.requestFullscreen) $('#full').hidden = true;
$('#full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen().catch(() => {});

setTimeout(() => $('#enter').disabled = false, 1800);
$('#enter').onclick = () => $('#intro').hidden = true;

$('#zone').textContent = 'Until midnight, 1 January 2027, ' + C.timezone;
const tick = () => {
  const s = Math.max(0, Math.ceil((target - Date.now()) / 1000));
  $('#count').innerHTML = [[s/86400|0,'days'],[s/3600%24|0,'hours'],[s/60%60|0,'mins'],[s%60,'secs']].map(([v,l]) => `<span>${String(v).padStart(2,'0')}<small>${l}</small></span>`).join('');
  if (!s && !fired) celebrate();
};
tick(); setInterval(tick, 250);

// constellation
const svg = $('#moonstars');
['10,85 20,15 40,55 60,15 70,85', '110,15 135,30 140,65 115,85 95,65 95,30 110,15', '190,15 215,30 220,65 195,85 175,65 175,30 190,15', '255,85 260,15 320,85 325,15'].forEach(line => {
  svg.innerHTML += `<polyline points="${line}"/>` + line.split(' ').map(p => { const [x,y] = p.split(','); return `<circle cx="${x}" cy="${y}" r="3"/>`; }).join('');
});
$('#rose').onclick = () => { $('#rose').classList.toggle('bloom'); floaters('🌹', 10); };
let w = 0;
$('#lantern').onclick = () => { $('#wish').textContent = C.wishes[w++ % C.wishes.length]; floaters('🏮', 3); };
document.querySelectorAll('.yes').forEach(b => b.onclick = () => { $('#answer').textContent = 'Then 2027 is already my favourite year. I love you, my Moon.'; floaters('💖', 30); });
})();
