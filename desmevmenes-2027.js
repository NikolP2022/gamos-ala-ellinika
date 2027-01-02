(function(){
var KEY='gamos_desmevmenes_2027_v1';
var MONTHS=['Ιανουάριος','Φεβρουάριος','Μάρτιος','Απρίλιος','Μάιος','Ιούνιος','Ιούλιος','Αύγουστος','Σεπτέμβριος','Οκτώβριος','Νοέμβριος','Δεκέμβριος'];
var SEED=[[1,'21/2'],[2,'13/3'],[2,'6/3'],[2,'07/3'],[4,'16/5'],[4,'9/5'],[4,'08/5 ×2'],[4,'29/5 Ηλίας'],[5,'26/6'],[5,'05/6 ×2'],[5,'6/6'],[6,'03/7'],[6,'24/7'],[8,'11/9'],[8,'25/9'],[8,'26/9'],[8,'04/9 Ηλίας'],[8,'18/9'],[9,'2/10'],[9,'29/10']];
function load(){
 try{var x=JSON.parse(localStorage.getItem(KEY)||'null');if(Array.isArray(x))return x;}catch(e){}
 var seeded=SEED.map(function(s,i){return{id:'seed-'+i,month:s[0],text:s[1]};});
 localStorage.setItem(KEY,JSON.stringify(seeded));
 return seeded;
}
var items=load();
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
async function save(statusEl){
 localStorage.setItem(KEY,JSON.stringify(items));
 if(statusEl)statusEl.textContent='☁️ Συγχρονισμός σε όλες τις συσκευές…';
 var ok=false;
 try{if(typeof syncPushConfirmed==='function')ok=await syncPushConfirmed();}catch(e){}
 if(statusEl)statusEl.textContent=ok?'☁️ Συγχρονισμένο ✓ σε όλες τις συσκευές':'☁️ Αποθηκεύτηκε — θα συγχρονιστεί μόλις υπάρξει σύνδεση';
}
function openBoard(){
 items=load();
function ruleRefresh(){
 try{
  localStorage.setItem(KEY,JSON.stringify(items));
  if(typeof window.reconcileGamosDates2027==='function'){
   var r=window.reconcileGamosDates2027();
   if(r&&Array.isArray(r.desm))items=r.desm;
  }
 }catch(e){}
}
 ruleRefresh();
 var old=document.getElementById('desmevmenesBoard');if(old)old.remove();
 var menu=document.getElementById('sideMenu');if(menu)menu.classList.add('hidden');
 var d=document.createElement('div');d.id='desmevmenesBoard';
 d.style.cssText='position:fixed;inset:0;z-index:9999;overflow:auto;background:#f7f1e8;color:#332d28;font-family:Georgia,"Times New Roman",serif;padding:18px 14px 40px;box-sizing:border-box';
 document.body.appendChild(d);
 function render(){
  var cards=MONTHS.map(function(name,mi){
   var mine=items.filter(function(x){return x.month===mi;});
   var rows=mine.length?mine.map(function(x){
    if(x.auto){
     return '<div style="display:flex;align-items:center;gap:6px;padding:7px 2px;border-bottom:1px solid #e3d4c2">'
      +'<span style="flex:1;font-size:19px;font-weight:700">◆ '+esc(x.text)+'</span>'
      +'<span title="Από τον φάκελο ΜΥΣΤΗΡΙΑ 2027" style="font-size:15px;color:#786b5d;font-weight:700">📁</span></div>';
    }
    return '<div style="display:flex;align-items:center;gap:6px;padding:7px 2px;border-bottom:1px solid #e3d4c2">'
     +'<span style="flex:1;font-size:19px;font-weight:700">◆ '+esc(x.text)+'</span>'
     +'<button data-edit="'+esc(x.id)+'" title="Επεξεργασία" style="border:0;background:#e3d4c2;border-radius:8px;padding:7px 10px;cursor:pointer">✏️</button>'
     +'<button data-del="'+esc(x.id)+'" title="Διαγραφή" style="border:0;background:#f3e2dd;border-radius:8px;padding:7px 10px;cursor:pointer">🗑️</button></div>';
   }).join(''):'<div style="padding:14px 4px;color:#9a8a76;text-align:center">— καμία ακόμη —</div>';
   return '<section style="background:#fffdf9;border:1px solid #d8c8b6;border-radius:16px;overflow:hidden;box-shadow:0 5px 18px #0000000c">'
    +'<h3 style="margin:0;background:#344b43;color:#fff;text-align:center;padding:12px 6px;font-size:21px">'+name+'</h3>'
    +'<div style="padding:10px 14px 14px">'+rows
    +'<div style="display:flex;gap:6px;margin-top:12px"><input data-new="'+mi+'" placeholder="π.χ. 15/8 ή 15/8 Μαρία" style="flex:1;min-width:0;padding:11px;border:1px solid #cfc1b2;border-radius:9px;background:#fff;font:inherit">'
    +'<button data-add="'+mi+'" style="border:0;background:#344b43;color:#fff;border-radius:9px;padding:11px 14px;font-weight:800;cursor:pointer">＋</button></div>'
    +'</div></section>';
  }).join('');
  d.innerHTML='<div style="max-width:760px;margin:0 auto">'
   +'<button id="desmClose" style="float:left;border:0;background:none;color:#66584b;font-weight:800;cursor:pointer;font-size:16px">← ΠΙΣΩ</button>'
   +'<button onclick="window.print()" style="float:right;border:0;background:#e3d4c2;border-radius:10px;padding:10px 15px;font-weight:800;color:#332d28;cursor:pointer">🖨️ Εκτύπωση</button>'
   +'<div style="clear:both;text-align:center;padding-top:8px"><div style="font-size:56px;line-height:1;color:#344b43;font-weight:800">2027</div>'
   +'<h2 style="margin:8px 0 4px;font-size:27px;letter-spacing:1px">ΓΑΜΟΙ • ΒΑΠΤΙΣΕΙΣ</h2>'
   +'<p style="margin:0 0 6px;color:#786b5d;font-size:18px;font-weight:700">Δεσμευμένες ημερομηνίες</p>'
   +'<p style="margin:0 0 6px;color:#786b5d;font-size:16px;font-weight:700">📁 = αυτόματα από τα ΜΥΣΤΗΡΙΑ 2027 · κάθε νέα ημερομηνία μπαίνει εδώ και βγαίνει από τα ελεύθερα Σαββατοκύριακα</p>'
   +'<p id="desmSync" style="margin:0 0 20px;color:#344b43;font-weight:700">☁️ Συγχρονισμός σε όλες τις συσκευές</p></div>'
   +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px">'+cards+'</div></div>';
  var statusEl=document.getElementById('desmSync');
  document.getElementById('desmClose').onclick=function(){d.remove();};
  d.querySelectorAll('[data-add]').forEach(function(b){b.onclick=async function(){
   var mi=Number(b.getAttribute('data-add'));
   var inp=d.querySelector('[data-new="'+mi+'"]');
   var t=(inp.value||'').trim();if(!t){inp.focus();return;}
   items.push({id:'d'+Date.now()+'-'+Math.random().toString(36).slice(2,7),month:mi,text:t});
   ruleRefresh();render();await save(document.getElementById('desmSync'));
  };});
  d.querySelectorAll('[data-new]').forEach(function(inp){inp.addEventListener('keydown',function(e){
   if(e.key==='Enter'){var b=d.querySelector('[data-add="'+inp.getAttribute('data-new')+'"]');if(b)b.click();}
  });});
  d.querySelectorAll('[data-edit]').forEach(function(b){b.onclick=async function(){
   var x=items.find(function(i){return String(i.id)===b.getAttribute('data-edit');});if(!x)return;
   var t=prompt('Επεξεργασία ημερομηνίας:',x.text);if(t===null)return;t=t.trim();if(!t)return;
   x.text=t;ruleRefresh();render();await save(document.getElementById('desmSync'));
  };});
  d.querySelectorAll('[data-del]').forEach(function(b){b.onclick=async function(){
   var x=items.find(function(i){return String(i.id)===b.getAttribute('data-del');});if(!x)return;
   if(!confirm('Να διαγραφεί το «'+x.text+'»;'))return;
   items=items.filter(function(i){return String(i.id)!==String(x.id);});
   ruleRefresh();render();await save(document.getElementById('desmSync'));
  };});
 }
 render();
 try{if(typeof syncPushConfirmed==='function')syncPushConfirmed();}catch(e){}
}
window.openDesmevmenes2027=openBoard;
if(new URLSearchParams(location.search).get('desmevmenes')==='2027')window.addEventListener('load',openBoard);
})();
