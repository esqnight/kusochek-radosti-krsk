'use strict';
(() => {
  const anchors = all('.steps a');
  function markStep() {
    const active = anchors.filter(a => $(a.hash).getBoundingClientRect().top <= innerHeight * .42).at(-1) || anchors[0];
    anchors.forEach(a => a.classList.toggle('active', a === active));
    const top = $('#format').getBoundingClientRect().top;
    const bottom = $('#summary').getBoundingClientRect().top;
    $('.mini-order').hidden = !(top < innerHeight * .7 && bottom > innerHeight - 60);
  }
  markStep();
  addEventListener('scroll', markStep, {passive:true});
  addEventListener('resize', markStep);
  if (reduced.matches || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    const lenis = new Lenis({autoRaf:false, lerp:.115, smoothWheel:true});
    window.smooth = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(seconds => lenis.raf(seconds * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  // Декоративные эффекты не блокируют чтение страницы.
  all('[data-count]').forEach(label => {
    const target = Number(label.dataset.count);
    const counter = {n:0};
    gsap.to(counter,{n:target,duration:.85,ease:'power3.out',
      onUpdate:() => {label.textContent = number(Math.round(counter.n));}});
  });
  all('.section').forEach(section => {
    const children = [...section.querySelectorAll('.heading, .builder-grid, .tastes, .tile, .standard, .timeline li, details, form')];
    if (children.length) gsap.from(children, {
      y:22, opacity:.42, duration:.7, stagger:.06, clearProps:'opacity,transform',
      ease:'power2.out', scrollTrigger:{trigger:section,start:'top 94%',once:true}
    });
  });
  gsap.fromTo('.collage img:last-child',{y:24},{y:-28,ease:'none',scrollTrigger:{
    trigger:'.collage', start:'top bottom',end:'bottom top',scrub:.6
  }});
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const quick = (el,key) => gsap.quickTo(el,key,{duration:.45,ease:'power3.out'});
  all('.magnet,.tile').forEach(el => {
    const tilt = el.classList.contains('tile');
    const x = quick(el,tilt?'rotationY':'x'), y = quick(el,tilt?'rotationX':'y');
    if (tilt) el.parentElement.style.perspective = '1600px';
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      x(((e.clientX-r.left)/r.width-.5) * (tilt?5:10));
      y(((e.clientY-r.top)/r.height-.5) * (tilt?-5:7));
    });
    el.addEventListener('pointerleave',() => {x(0);y(0);});
  });
  const canvas = $('#dust'), ctx = canvas.getContext('2d');
  if (!ctx) return;
  const hero = $('.hero'), gallery = $('.gallery');
  const moveX = quick(gallery,'x'), moveY = quick(gallery,'y');
  const cursor = {x:0,y:0};
  gsap.set(gallery,{scale:1.016});
  const particles = Array.from({length:42}, () => ({
    x:Math.random(),y:Math.random(),z:Math.random(),seed:Math.random()*6.28
  }));
  function draw() {
    const w=canvas.width, h=canvas.height;
    ctx.clearRect(0,0,w,h);
    for(const p of particles){
      ctx.beginPath();
      ctx.fillStyle = 'rgba(255,195,123,' + (.07+p.z*.23) + ')';
      ctx.arc(w*p.x + cursor.x*p.z*22,h*p.y + cursor.y*p.z*16,.35+p.z*1.25,0,Math.PI*2);
      ctx.fill();
    }
  }
  function size() {
    canvas.width=hero.clientWidth;
    canvas.height=hero.clientHeight;
    draw();
  }
  function parallax(x,y) {
    moveX(x*8);moveY(y*6);
    gsap.to(cursor,{x,y,duration:.65,overwrite:true,onUpdate:draw});
  }
  size();
  addEventListener('resize',size);
  hero.addEventListener('pointermove',e => {
    const r=hero.getBoundingClientRect();
    parallax((e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5);
  });
  hero.addEventListener('pointerleave',()=>parallax(0,0));
})();
