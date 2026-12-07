import('./app.js').catch(err=>{
 console.error(err); const loading=document.getElementById('loading');
 loading.replaceChildren();const p=document.createElement('p');p.textContent='Moteur 3D indisponible';const small=document.createElement('small');small.textContent='Aperçu statique · Vérifie Internet puis recharge.';loading.append(p,small);document.getElementById('playing').textContent='APERÇU';
 for(const id of ['skeleton','camera','play','stop','reset','send','settings','export','import','bone','zero-bone']) document.getElementById(id).disabled=true;
});
