document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded',()=>{
 const toggle=document.querySelector('.menu-toggle'),links=document.querySelector('.nav-links');
 if(toggle&&links){const mq=window.matchMedia('(max-width:760px)');
 const setOpen=open=>{links.classList.toggle('open',open);toggle.classList.toggle('active',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Chiudi menu':'Apri menu');links.inert=mq.matches&&!open;};
 setOpen(false);toggle.addEventListener('click',()=>setOpen(toggle.getAttribute('aria-expanded')!=='true'));
 links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setOpen(false)));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){setOpen(false);toggle.focus();}});
 document.addEventListener('click',e=>{if(!e.target.closest('.navbar'))setOpen(false);});mq.addEventListener('change',()=>setOpen(false));}
 if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{rootMargin:'0px 0px -8% 0px'});
 document.querySelectorAll('.section .container > h2,.section .container > .eyebrow,.section-intro,.about-inner,.services-scroller,.work-grid > div,.faq-container details,.contact-text,.contact-form').forEach((el,i)=>{el.classList.add('reveal');io.observe(el);});}
 const form=document.getElementById('contact-form');if(!form)return;
 form.addEventListener('submit',async e=>{e.preventDefault();const button=form.querySelector('button[type="submit"]'),status=document.getElementById('form-status'),label=button.textContent;
 button.disabled=true;button.textContent='Invio in corso…';status.textContent='';const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
 try{const response=await fetch(form.action,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'},signal:controller.signal});if(!response.ok)throw new Error('Invio non riuscito');window.location.assign(form.dataset.success);}
 catch(error){status.textContent='Non è stato possibile confermare l’invio. Il testo è ancora qui: riprova oppure scrivi a itsrougelab@gmail.com.';button.disabled=false;button.textContent=label;}
 finally{clearTimeout(timer);}});
});
