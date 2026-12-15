const cursor=document.querySelector('.cursor');
const dot=document.querySelector('.cursor-dot');
let mx=innerWidth/2,my=innerHeight/2,cx=mx,cy=my;

addEventListener('mousemove',e=>{
  mx=e.clientX; my=e.clientY;
  dot.style.left=mx+'px'; dot.style.top=my+'px';
  document.body.style.setProperty('--mouse-x',mx+'px');
  document.body.style.setProperty('--mouse-y',my+'px');
});
function cursorLoop(){
  cx+=(mx-cx)*.16; cy+=(my-cy)*.16;
  cursor.style.left=cx+'px'; cursor.style.top=cy+'px';
  requestAnimationFrame(cursorLoop)
}
cursorLoop();

const interactive=document.querySelectorAll('a,.button,.job,.skill,.tool-strip span,.dual-card,.edu-card,.geo-card,.geo-stop');
interactive.forEach(el=>{
  el.addEventListener('mouseenter',()=>cursor.classList.add('grow'));
  el.addEventListener('mouseleave',()=>cursor.classList.remove('grow'));
});

const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(e.isIntersecting)e.target.classList.add('visible')
}),{threshold:.12});
document.querySelectorAll('.reveal,.stagger').forEach(el=>observer.observe(el));

const nav=document.querySelector('.nav'),progress=document.querySelector('.progress');
addEventListener('scroll',()=>{
  nav.classList.toggle('scrolled',scrollY>30);
  const h=document.documentElement.scrollHeight-innerHeight;
  progress.style.width=(h>0?(scrollY/h)*100:0)+'%';
},{passive:true});

const sections=[...document.querySelectorAll('main section[id]')];
const links=[...document.querySelectorAll('.nav nav a')];
const navObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting)links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+entry.target.id))
}),{rootMargin:'-35% 0px -55% 0px'});
sections.forEach(s=>navObserver.observe(s));

document.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener('click',e=>{
  const target=document.querySelector(link.getAttribute('href'));
  if(target){e.preventDefault();target.scrollIntoView({behavior:'smooth',block:'start'})}
}));

/* Magnetic buttons */
document.querySelectorAll('.button,.nav-cta,.email').forEach(el=>{
  el.addEventListener('mousemove',e=>{
    const r=el.getBoundingClientRect(), x=(e.clientX-(r.left+r.width/2))*.12, y=(e.clientY-(r.top+r.height/2))*.12;
    el.style.transform=`translate(${x}px,${y}px)`;
  });
  el.addEventListener('mouseleave',()=>el.style.transform='');
});

/* Subtle 3D tilt for the geography panel */
const map=document.querySelector('.geo-map');
if(map){
  map.addEventListener('mousemove',e=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const r=map.getBoundingClientRect(), rx=((e.clientY-r.top)/r.height-.5)*-3, ry=((e.clientX-r.left)/r.width-.5)*3;
    map.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`;
  });
  map.addEventListener('mouseleave',()=>map.style.transform='');
}

/* Click the two places to shift the active story */
const stops=document.querySelectorAll('.geo-stop');
const cards=document.querySelectorAll('.geo-card');
stops.forEach(stop=>{
  stop.addEventListener('click',()=>{
    const place=stop.dataset.place;
    stops.forEach(x=>x.classList.toggle('active',x===stop));
    cards.forEach(card=>card.classList.toggle('active',card.dataset.card===place));
  });
});
cards.forEach(card=>{
  card.addEventListener('click',()=>{
    const place=card.dataset.card;
    const stop=document.querySelector(`.geo-stop[data-place="${place}"]`);
    stop?.dispatchEvent(new Event('click'));
  });
});

/* Reveal individual timeline rows when they enter */
document.querySelectorAll('.job,.skill,.dual-card,.edu-card').forEach((el,i)=>{
  el.style.transitionDelay=(Math.min(i,7)*.035)+'s';
  const io=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('visible');
        io.disconnect();
      }
    })
  },{threshold:.08});
  io.observe(el);
});

/* Motion pass: scroll-linked depth + gentle card parallax */
const motionItems=document.querySelectorAll('.job,.skill,.dual-card,.edu-card,.journey-facts>div,.now-list>div');
const motionObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add('motion-in');
      motionObserver.unobserve(entry.target);
    }
  });
},{threshold:.08});
motionItems.forEach((el,i)=>{ el.style.setProperty('--motion-delay',Math.min(i%6,.5)+'s'); motionObserver.observe(el); });

/* Add a tiny tilt to interactive cards, disabled on touch/reduced-motion devices. */
const finePointer=matchMedia('(pointer:fine)').matches;
if(finePointer && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  document.querySelectorAll('.dual-card,.edu-card').forEach(card=>{
    card.addEventListener('mousemove',e=>{
      const r=card.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width-.5;
      const y=(e.clientY-r.top)/r.height-.5;
      card.style.transform=`perspective(900px) rotateX(${y*-2.5}deg) rotateY(${x*2.5}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave',()=>card.style.transform='');
  });
}

/* Smoothly fade the cursor when leaving the viewport. */
document.addEventListener('mouseleave',()=>{cursor?.classList.remove('grow'); if(cursor)cursor.style.opacity='0'; if(dot)dot.style.opacity='0'});
document.addEventListener('mouseenter',()=>{if(cursor)cursor.style.opacity='1'; if(dot)dot.style.opacity='1'});
