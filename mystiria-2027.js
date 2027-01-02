(function(){
var KEY='gamos_mystiria_2027_v1';
var MONTHS=['Ιανουάριος','Φεβρουάριος','Μάρτιος','Απρίλιος','Μάιος','Ιούνιος','Ιούλιος','Αύγουστος','Σεπτέμβριος','Οκτώβριος','Νοέμβριος','Δεκέμβριος'];
var TYPES=['Γάμος','Βάπτιση','Γάμος & Βάπτιση','Πολιτικός γάμος','Άλλο'];
var items=[];
var view={name:'months',month:0,editId:null};
var board=null,refreshTimer=null,lastRaw='';
function load(){
 try{var x=JSON.parse(localStorage.getItem(KEY)||'[]');items=Array.isArray(x)?x:[];}catch(e){items=[];}
 lastRaw=localStorage.getItem(KEY)||'[]';
 return items;
}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function fmtDate(iso){
 if(!iso)return '';
 var p=String(iso).split('-');if(p.length!==3)return iso;
 return p[2]+'/'+p[1]+'/'+p[0];
}
function num(v){var n=parseFloat(String(v||'').replace(',','.').replace(/[^0-9.]/g,''));return isNaN(n)?null:n;}
function balanceOf(x){
 var b=num(x.balance);if(b!==null)return b;
 var p=num(x.packagePrice),d=num(x.deposit);
 if(p!==null)return p-(d||0);
 return null;
}
function setStatus(text,ok){
 var el=document.getElementById('mystSync');if(!el)return;
 el.innerHTML=esc(text)+(ok===false?' <button id="mystRetry" style="border:0;background:#344b43;color:#fff;border-radius:8px;padding:6px 12px;font-weight:800;cursor:pointer">ΞΑΝΑΔΟΚΙΜΗ</button>':'');
 el.style.color=ok===false?'#a33b2e':'#344b43';
 var r=document.getElementById('mystRetry');
 if(r)r.onclick=function(){save();};
}
async function save(){
 localStorage.setItem(KEY,JSON.stringify(items));
 try{reconcileDates2027();}catch(e){}
 lastRaw=localStorage.getItem(KEY)||'[]';
 setStatus('☁️ Αποθήκευση και συγχρονισμός σε όλες τις συσκευές…');
 var ok=false;
 try{if(typeof syncPushConfirmed==='function')ok=await syncPushConfirmed();}catch(e){}
 if(ok){load();setStatus('☁️ Αποθηκεύτηκε ✓ Συγχρονισμένο σε όλες τις συσκευές',true);}
 else setStatus('⚠️ Δεν αποθηκεύτηκε ακόμα στον server — έλεγξε τη σύνδεση. Τα στοιχεία μένουν σε αυτή τη συσκευή και θα συγχρονιστούν μόλις υπάρξει σύνδεση.',false);
 return ok;
}
var CSS={
 wrap:'max-width:760px;margin:0 auto',
 back:'float:left;border:0;background:none;color:#66584b;font-weight:800;cursor:pointer;font-size:17px;padding:8px 0',
 title:'clear:both;text-align:center;padding-top:6px',
 h2:'margin:6px 0 4px;font-size:30px;letter-spacing:1px;color:#332d28',
 sub:'margin:0 0 6px;color:#786b5d;font-size:18px;font-weight:700',
 sync:'margin:0 0 20px;color:#344b43;font-weight:700;font-size:16px;line-height:1.45',
 monthBtn:'display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:#fffdf9;border:1px solid #d8c8b6;border-radius:16px;padding:18px 16px;margin:0 0 12px;cursor:pointer;box-shadow:0 5px 18px #0000000c;font-family:inherit',
 monthName:'flex:1;font-size:22px;font-weight:800;color:#332d28',
 count:'background:#344b43;color:#fff;border-radius:999px;padding:4px 13px;font-size:16px;font-weight:800',
 arrow:'font-size:24px;color:#9a8a76;font-weight:800',
 addBtn:'display:block;width:100%;border:0;background:#344b43;color:#fff;border-radius:14px;padding:17px;font-size:19px;font-weight:800;cursor:pointer;margin:0 0 16px;font-family:inherit',
 card:'background:#fffdf9;border:1px solid #d8c8b6;border-radius:16px;padding:16px;margin:0 0 14px;box-shadow:0 5px 18px #0000000c',
 cardHead:'display:flex;align-items:flex-start;gap:10px',
 cardTitle:'flex:1;font-size:21px;font-weight:800;color:#332d28;line-height:1.3',
 line:'font-size:17px;color:#55483c;line-height:1.55;margin-top:5px',
 label:'display:block;font-size:15px;font-weight:800;letter-spacing:.5px;color:#66584b;margin:16px 0 6px',
 input:'width:100%;box-sizing:border-box;padding:14px;border:1px solid #cfc1b2;border-radius:10px;background:#fff;font:inherit;font-size:18px;color:#332d28',
 saveBtn:'display:block;width:100%;border:0;background:#344b43;color:#fff;border-radius:14px;padding:17px;font-size:19px;font-weight:800;cursor:pointer;margin:22px 0 12px;font-family:inherit',
 delBtn:'display:block;width:100%;border:0;background:#f3e2dd;color:#a33b2e;border-radius:14px;padding:15px;font-size:17px;font-weight:800;cursor:pointer;font-family:inherit',
 editBtn:'border:0;background:#e3d4c2;border-radius:9px;padding:9px 13px;cursor:pointer;font-size:16px',
 empty:'padding:26px 10px;color:#9a8a76;text-align:center;font-size:18px;background:#fffdf9;border:1px dashed #d8c8b6;border-radius:16px'
};
function header(backLabel,backId,title,sub){
 return '<button id="'+backId+'" style="'+CSS.back+'">← '+esc(backLabel)+'</button>'
  +'<div style="'+CSS.title+'"><div style="font-size:44px;line-height:1">📁</div>'
  +'<h2 style="'+CSS.h2+'">'+esc(title)+'</h2>'
  +(sub?'<p style="'+CSS.sub+'">'+esc(sub)+'</p>':'')
  +'<p id="mystSync" style="'+CSS.sync+'">☁️ Συγχρονισμός σε όλες τις συσκευές</p></div>';
}
function renderMonths(){
 view={name:'months',month:view.month,editId:null};
 var total=items.length;
 var rows=MONTHS.map(function(name,mi){
  var c=items.filter(function(x){return Number(x.month)===mi;}).length;
  return '<button class="myst-month" data-month="'+mi+'" style="'+CSS.monthBtn+'">'
   +'<span style="font-size:28px">📁</span><span style="'+CSS.monthName+'">'+name+' 2027</span>'
   +'<span style="'+CSS.count+'">'+c+(c===1?' μυστήριο':' μυστήρια')+'</span>'
   +'<span style="'+CSS.arrow+'">›</span></button>';
 }).join('');
 board.innerHTML='<div style="'+CSS.wrap+'">'
  +header('ΠΙΣΩ','mystClose','ΜΥΣΤΗΡΙΑ 2027',total?('Σύνολο: '+total+(total===1?' μυστήριο':' μυστήρια')):'Διάλεξε μήνα και γράψε τα στοιχεία για κάθε μυστήριο')
  +rows+'</div>';
 document.getElementById('mystClose').onclick=closeBoard;
 board.querySelectorAll('.myst-month').forEach(function(b){
  b.onclick=function(){renderMonth(Number(b.getAttribute('data-month')));};
 });
 window.scrollTo(0,0);board.scrollTop=0;
}
function cardHtml(x,noEdit){
 var bal=balanceOf(x);
 var lines=[];
 if(x.date)lines.push('📅 <b>'+esc(fmtDate(x.date))+'</b>'+(x.time?' &nbsp;🕐 '+esc(x.time):''));
 else if(x.time)lines.push('🕐 '+esc(x.time));
 if(x.church)lines.push('⛪ '+esc(x.church));
 if(x.reception)lines.push('🥂 Δεξίωση: '+esc(x.reception));
 if(x.phone)lines.push('📞 '+esc(x.phone));
 if(x.collab)lines.push('👥 Συνεργάτες: '+esc(x.collab));
 var money=[];
 if(x.packagePrice)money.push('Πακέτο: '+esc(x.packagePrice));
 if(x.deposit)money.push('Προκαταβολή: '+esc(x.deposit));
 if(bal!==null)money.push('<b>Υπόλοιπο: '+esc(bal.toFixed(2).replace('.',','))+' €</b>');
 if(money.length)lines.push('💰 '+money.join(' &nbsp;•&nbsp; '));
 if(x.notes)lines.push('📝 '+esc(x.notes).replace(/\n/g,'<br>'));
 return '<div style="'+CSS.card+'"><div style="'+CSS.cardHead+'">'
  +'<div style="'+CSS.cardTitle+'">'+esc(x.type||'Μυστήριο')+(x.names?' — '+esc(x.names):'')+'</div>'
  +(noEdit?'':'<button class="myst-edit" data-id="'+esc(x.id)+'" title="Επεξεργασία" style="'+CSS.editBtn+'">✏️</button>')+'</div>'
  +lines.map(function(l){return '<div style="'+CSS.line+'">'+l+'</div>';}).join('')
  +'</div>';
}
function renderMonth(mi){
 view={name:'month',month:mi,editId:null};
 var mine=items.filter(function(x){return Number(x.month)===mi;})
  .slice().sort(function(a,b){return String(a.date||'9999').localeCompare(String(b.date||'9999'));});
 board.innerHTML='<div style="'+CSS.wrap+'">'
  +header('ΜΥΣΤΗΡΙΑ 2027','mystBackMonths',MONTHS[mi]+' 2027',mine.length?(mine.length+(mine.length===1?' μυστήριο':' μυστήρια')):'')
  +'<button id="mystAdd" style="'+CSS.addBtn+'">＋ ΝΕΟ ΜΥΣΤΗΡΙΟ</button>'
  +(mine.length?mine.map(cardHtml).join(''):'<div style="'+CSS.empty+'">Δεν έχεις γράψει ακόμη μυστήριο για αυτόν τον μήνα.<br>Πάτησε «＋ ΝΕΟ ΜΥΣΤΗΡΙΟ» για να προσθέσεις.</div>')
  +'</div>';
 document.getElementById('mystBackMonths').onclick=renderMonths;
 document.getElementById('mystAdd').onclick=function(){renderForm(mi,null);};
 board.querySelectorAll('.myst-edit').forEach(function(b){
  b.onclick=function(){
   var x=items.find(function(i){return String(i.id)===b.getAttribute('data-id');});
   if(x)renderForm(mi,x);
  };
 });
 board.scrollTop=0;
}
function field(label,id,value,attrs){
 return '<label style="'+CSS.label+'" for="'+id+'">'+label+'</label>'
  +'<input id="'+id+'" style="'+CSS.input+'" value="'+esc(value||'')+'" '+(attrs||'')+'>';
}
function renderForm(mi,existing){
 view={name:'form',month:mi,editId:existing?existing.id:null};
 var x=existing||{month:mi,date:'',type:'Γάμος',names:'',time:'',church:'',reception:'',phone:'',collab:'',packagePrice:'',deposit:'',balance:'',notes:''};
 var typeOpts=TYPES.map(function(t){
  return '<option value="'+esc(t)+'"'+(x.type===t?' selected':'')+'>'+esc(t)+'</option>';
 }).join('');
 board.innerHTML='<div style="'+CSS.wrap+'">'
  +header(MONTHS[mi]+' 2027','mystBackMonth',existing?'ΕΠΕΞΕΡΓΑΣΙΑ ΜΥΣΤΗΡΙΟΥ':'ΝΕΟ ΜΥΣΤΗΡΙΟ',MONTHS[mi]+' 2027')
  +'<div style="'+CSS.card+'">'
  +field('ΗΜΕΡΟΜΗΝΙΑ','mfDate',x.date,'type="date" min="2027-01-01" max="2027-12-31"')
  +'<label style="'+CSS.label+'" for="mfType">ΕΙΔΟΣ ΜΥΣΤΗΡΙΟΥ</label>'
  +'<select id="mfType" style="'+CSS.input+'">'+typeOpts+'</select>'
  +field('ΟΝΟΜΑΤΑ (ζευγάρι / παιδί)','mfNames',x.names,'placeholder="π.χ. Μαρία & Γιώργος" autocomplete="off"')
  +field('ΩΡΑ','mfTime',x.time,'type="time"')
  +field('ΕΚΚΛΗΣΙΑ / ΤΟΠΟΣ','mfChurch',x.church,'placeholder="π.χ. Αγ. Νικόλαος, Πειραιάς" autocomplete="off"')
  +field('ΔΕΞΙΩΣΗ','mfReception',x.reception,'placeholder="π.χ. Κτήμα …" autocomplete="off"')
  +field('ΤΗΛΕΦΩΝΟ ΕΠΙΚΟΙΝΩΝΙΑΣ','mfPhone',x.phone,'type="tel" placeholder="69…" autocomplete="off"')
  +field('ΣΥΝΕΡΓΑΤΕΣ Φ/Β','mfCollab',x.collab,'placeholder="π.χ. Φ: Panos, Β: Ηλίας" autocomplete="off"')
  +'<label style="'+CSS.label+'"><input type="checkbox" id="mfPhotoOnly" '+(x.photoOnly?'checked ':'')+'style="width:22px;height:22px;vertical-align:middle"> 📸 ΜΟΝΟ ΦΩΤΟΓΡΑΦΙΚΗ ΚΑΛΥΨΗ (χωρίς βίντεο)</label>'
  +field('ΠΑΚΕΤΟ / ΤΙΜΗ (€)','mfPackage',x.packagePrice,'inputmode="decimal" placeholder="π.χ. 1200" autocomplete="off"')
  +field('ΠΡΟΚΑΤΑΒΟΛΗ (€)','mfDeposit',x.deposit,'inputmode="decimal" placeholder="π.χ. 300" autocomplete="off"')
  +field('ΥΠΟΛΟΙΠΟ (€) — αν το αφήσεις κενό, υπολογίζεται μόνο του','mfBalance',x.balance,'inputmode="decimal" placeholder="π.χ. 900" autocomplete="off"')
  +'<label style="'+CSS.label+'" for="mfNotes">ΣΗΜΕΙΩΣΕΙΣ</label>'
  +'<textarea id="mfNotes" rows="4" style="'+CSS.input+';resize:vertical" placeholder="Γράψε ό,τι άλλο χρειάζεται να θυμάσαι…">'+esc(x.notes||'')+'</textarea>'
  +'<button id="mfSave" style="'+CSS.saveBtn+'">💾 ΑΠΟΘΗΚΕΥΣΗ</button>'
  +(existing?'<button id="mfDelete" style="'+CSS.delBtn+'">🗑️ ΔΙΑΓΡΑΦΗ ΜΥΣΤΗΡΙΟΥ</button>':'')
  +'</div></div>';
 document.getElementById('mystBackMonth').onclick=function(){renderMonth(mi);};
 document.getElementById('mfSave').onclick=async function(){
  var val=function(id){return document.getElementById(id).value.trim();};
  var date=val('mfDate');
  var month=mi;
  if(date){var m=parseInt(date.split('-')[1],10);if(m>=1&&m<=12)month=m-1;}
  var item={
   id:existing?existing.id:('m'+Date.now()+'-'+Math.random().toString(36).slice(2,8)),
   month:month,date:date,type:val('mfType'),names:val('mfNames'),time:val('mfTime'),
   church:val('mfChurch'),reception:val('mfReception'),phone:val('mfPhone'),
   collab:val('mfCollab'),packagePrice:val('mfPackage'),deposit:val('mfDeposit'),
   balance:val('mfBalance'),notes:val('mfNotes'),photoOnly:document.getElementById('mfPhotoOnly').checked,updatedAt:new Date().toISOString()
  };
  if(existing){
   var idx=items.findIndex(function(i){return String(i.id)===String(existing.id);});
   if(idx>=0)items[idx]=item;else items.push(item);
  }else items.push(item);
  renderMonth(month);
  await save();
 };
 var del=document.getElementById('mfDelete');
 if(del)del.onclick=async function(){
  var label=(x.type||'Μυστήριο')+(x.names?' — '+x.names:'')+(x.date?' ('+fmtDate(x.date)+')':'');
  if(!confirm('Να διαγραφεί οριστικά το μυστήριο «'+label+'»;'))return;
  items=items.filter(function(i){return String(i.id)!==String(x.id);});
  renderMonth(mi);
  await save();
 };
 board.scrollTop=0;
}


/* ===== ΚΑΝΟΝΑΣ ΗΜΕΡΟΜΗΝΙΩΝ 2027 (2027-01-02) =====
   Κάθε μυστήριο του φακέλου ΜΥΣΤΗΡΙΑ 2027 γράφεται αυτόματα στις
   ΔΕΣΜΕΥΜΕΝΕΣ ΗΜΕΡΟΜΗΝΙΕΣ 2027 και βγαίνει από τα ΕΛΕΥΘΕΡΑ
   ΣΑΒΒΑΤΟΚΥΡΙΑΚΑ 2027. Αν διαγραφεί/αλλάξει ημερομηνία, η παλιά
   ημερομηνία φεύγει από τις δεσμευμένες και επιστρέφει στα ελεύθερα. */
var DESM_KEY='gamos_desmevmenes_2027_v1';
var ELE_KEY='gamos_eleythera_2027_v1';
var RULE_KEY='gamos_kanonas_2027_v1';
var DESM_SEED=[[1,'21/2'],[2,'13/3'],[2,'6/3'],[2,'07/3'],[4,'16/5'],[4,'9/5'],[4,'08/5 ×2'],[4,'29/5 Ηλίας'],[5,'26/6'],[5,'05/6 ×2'],[5,'6/6'],[6,'03/7'],[6,'24/7'],[8,'11/9'],[8,'25/9'],[8,'26/9'],[8,'04/9 Ηλίας'],[8,'18/9'],[9,'2/10'],[9,'29/10']];
var ELE_SEED={sat:[[2,9,16,23,30],[6,13,20,27],[20,27],[3,10,17,24],[1,15,22],[12,19],[10,17,31],[7,14,21,28],[],[9,16,23,30],[6,13,20,27],[4,11,18,25]],sun:[[3,10,17,24,31],[7,14,28],[14,21,28],[4,11,18,25],[2,23,30],[13,20,27],[4,11,18,25],[1,8,15,22,29],[5,12,19],[3,10,17,24,31],[7,14,21,28],[5,12,19,26]]};
function pad2(n){return (n<10?'0':'')+n;}
function isoOf(y,m,d){return y+'-'+pad2(m)+'-'+pad2(d);}
function validIso(iso){
 var m=/^2027-(\d{2})-(\d{2})$/.exec(String(iso||''));if(!m)return false;
 var mo=Number(m[1]),da=Number(m[2]);
 var dt=new Date(2027,mo-1,da);
 return dt.getFullYear()===2027&&dt.getMonth()===mo-1&&dt.getDate()===da;
}
function parseReservedIso(text){
 var m=/^\s*(\d{1,2})\/(\d{1,2})/.exec(String(text||''));if(!m)return null;
 var iso=isoOf(2027,Number(m[2]),Number(m[1]));
 return validIso(iso)?iso:null;
}
function isPlainReserved(text){
 return /^\s*\d{1,2}\/\d{1,2}(\s*×\s*\d+)?\s*$/.test(String(text||''));
}
function loadJsonKey(key,fallback){
 try{var x=JSON.parse(localStorage.getItem(key)||'null');if(x!==null&&x!==undefined)return x;}catch(e){}
 return fallback;
}
function reconcileDates2027(){
 /* Ασφάλεια νέας συσκευής: χωρίς τοπικά μυστήρια δεν αγγίζουμε τίποτα,
    μέχρι να κατέβει ο συγχρονισμός. */
 if(localStorage.getItem(KEY)===null)return null;
 var mysteries=loadJsonKey(KEY,[]);
 if(!Array.isArray(mysteries))mysteries=[];
 var dated=mysteries.filter(function(x){return x&&validIso(x.date);})
  .slice().sort(function(a,b){return String(a.date).localeCompare(String(b.date));});
 var mysteryDates={};
 dated.forEach(function(x){mysteryDates[x.date]=true;});
 /* --- Δεσμευμένες: χειροκίνητες κρατιούνται, αυτόματες ξαναχτίζονται --- */
 var desm=loadJsonKey(DESM_KEY,null);
 if(!Array.isArray(desm))desm=DESM_SEED.map(function(sd,i){return{id:'seed-'+i,month:sd[0],text:sd[1]};});
 var manual=desm.filter(function(x){
  if(!x||x.auto)return false;
  var iso=parseReservedIso(x.text);
  /* Απλή εγγραφή ημερομηνίας που αντιστοιχεί σε μυστήριο αντικαθίσταται
     από την αυτόματη (με είδος/ονόματα) — χωρίς διπλότυπα, και τα ×2
     φαίνονται ως δύο ξεχωριστές εγγραφές. */
  if(iso&&mysteryDates[iso]&&isPlainReserved(x.text))return false;
  return true;
 });
 var auto=dated.map(function(x){
  var p=x.date.split('-');
  return{id:'auto-'+x.id,month:Number(p[1])-1,date:x.date,auto:true,mysteryId:String(x.id),
   text:p[2]+'/'+p[1]+' '+(x.type||'Μυστήριο')+(x.names?' — '+x.names:'')};
 });
 var newDesm=manual.concat(auto).sort(function(a,b){
  var ma=Number(a.month),mb=Number(b.month);
  if(ma!==mb)return ma-mb;
  var da=parseReservedIso(a.text)||'9999',db=parseReservedIso(b.text)||'9999';
  if(da!==db)return da<db?-1:1;
  return (a.auto?0:1)-(b.auto?0:1);
 });
 /* --- Ελεύθερα Σαββατοκύριακα --- */
 var ele=loadJsonKey(ELE_KEY,null);
 if(!ele||!Array.isArray(ele.sat)||!Array.isArray(ele.sun))ele=JSON.parse(JSON.stringify(ELE_SEED));
 var meta=loadJsonKey(RULE_KEY,null);
 var firstRun=!meta||!Array.isArray(meta.autoRemoved);
 var autoRemoved=firstRun?[]:meta.autoRemoved.slice();
 var blocked={};
 dated.forEach(function(x){blocked[x.date]=true;});
 manual.forEach(function(x){var iso=parseReservedIso(x.text);if(iso)blocked[iso]=true;});
 function kindOf(iso){
  var p=iso.split('-');var dow=new Date(2027,Number(p[1])-1,Number(p[2])).getDay();
  return dow===6?'sat':(dow===0?'sun':null);
 }
 if(firstRun){
  /* Πρώτη εφαρμογή: όποιο Σαβ/Κυρ λείπει από τα ελεύθερα επειδή είναι
     μυστήριο ή χειροκίνητα δεσμευμένο, σημειώνεται ως «αυτόματα
     αφαιρεμένο» ώστε να επιστρέψει αν ποτέ ελευθερωθεί. */
  Object.keys(blocked).forEach(function(iso){
   var kind=kindOf(iso);if(!kind)return;
   var p=iso.split('-'),mi=Number(p[1])-1,day=Number(p[2]);
   if((ele[kind][mi]||[]).indexOf(day)<0&&autoRemoved.indexOf(iso)<0)autoRemoved.push(iso);
  });
 }
 var changed=false;
 Object.keys(blocked).forEach(function(iso){
  var kind=kindOf(iso);if(!kind)return;
  var p=iso.split('-'),mi=Number(p[1])-1,day=Number(p[2]);
  var arr=ele[kind][mi]||[];
  if(arr.indexOf(day)>=0){
   ele[kind][mi]=arr.filter(function(d){return d!==day;});changed=true;
  }
  if(autoRemoved.indexOf(iso)<0){autoRemoved.push(iso);changed=true;}
 });
 autoRemoved=autoRemoved.filter(function(iso){
  if(blocked[iso])return true;
  var kind=kindOf(iso);
  if(kind&&validIso(iso)){
   var p=iso.split('-'),mi=Number(p[1])-1,day=Number(p[2]);
   if((ele[kind][mi]||[]).indexOf(day)<0){
    ele[kind][mi]=(ele[kind][mi]||[]).concat([day]).sort(function(a,b){return a-b;});
    changed=true;
   }
  }
  return false;
 });
 var newMeta={autoRemoved:autoRemoved.sort(),updatedAt:new Date().toISOString()};
 if(JSON.stringify(desm)!==JSON.stringify(newDesm)){localStorage.setItem(DESM_KEY,JSON.stringify(newDesm));changed=true;}
 if(changed||localStorage.getItem(ELE_KEY)===null)localStorage.setItem(ELE_KEY,JSON.stringify(ele));
 if(firstRun||JSON.stringify((meta||{}).autoRemoved||[])!==JSON.stringify(newMeta.autoRemoved)){
  localStorage.setItem(RULE_KEY,JSON.stringify(newMeta));changed=true;
 }
 return{changed:changed,desm:newDesm,ele:ele,
  freeSat:ele.sat.reduce(function(n,a){return n+(a?a.length:0);},0),
  freeSun:ele.sun.reduce(function(n,a){return n+(a?a.length:0);},0),
  autoCount:auto.length,manualCount:manual.length};
}
window.reconcileGamosDates2027=reconcileDates2027;
async function reconcileAndSync2027(){
 var r=null;
 try{r=reconcileDates2027();}catch(e){}
 if(r&&r.changed){
  try{if(typeof syncPushConfirmed==='function')await syncPushConfirmed();}catch(e){}
  try{load();}catch(e){}
 }
 return r;
}

function normTxt(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
function isIlias(x){return normTxt(x.collab).indexOf('ηλια')>=0||normTxt(x.collab).indexOf('ilias')>=0;}
function iliasItems(){
 return items.filter(isIlias).slice().sort(function(a,b){
  return (Number(a.month)-Number(b.month))||String(a.date||'9999').localeCompare(String(b.date||'9999'));
 });
}
function renderIlias(){
 view={name:'ilias',month:view.month,editId:null};
 var mine=iliasItems();
 var html='<div style="'+CSS.wrap+'">'
  +header('ΣΥΝΕΡΓΑΤΕΣ','iliasClose','ΜΥΣΤΗΡΙΑ ΠΟΥ ΔΟΘΗΚΑΝ ΣΤΟΝ ΗΛΙΑ ΓΙΑ ΤΟ 2027',
    'Σύνολο: '+mine.length+(mine.length===1?' μυστήριο':' μυστήρια')+' · ενημερώνεται αυτόματα από τον φάκελο ΜΥΣΤΗΡΙΑ 2027');
 if(!mine.length){
  html+='<div style="'+CSS.empty+'">Δεν έχει δοθεί ακόμη μυστήριο στον Ηλία για το 2027.<br>Όταν σε ένα μυστήριο γράψεις «Β: Ηλίας», θα εμφανιστεί εδώ μόνο του.</div>';
 }
 MONTHS.forEach(function(name,mi){
  var inMonth=mine.filter(function(x){return Number(x.month)===mi;});
  if(!inMonth.length)return;
  html+='<div style="display:flex;align-items:center;gap:10px;margin:22px 0 12px">'
   +'<span style="flex:1;font-size:24px;font-weight:800;color:#332d28">📁 '+name+' 2027</span>'
   +'<span style="'+CSS.count+'">'+inMonth.length+(inMonth.length===1?' μυστήριο':' μυστήρια')+'</span></div>'
   +inMonth.map(function(x){return cardHtml(x,true);}).join('');
 });
 html+='<p style="text-align:center;color:#786b5d;font-size:16px;font-weight:700;margin:18px 0 0">Για αλλαγές, άνοιξε τον φάκελο 📁 ΜΥΣΤΗΡΙΑ 2027 — εδώ ενημερώνονται αυτόματα.</p></div>';
 board.innerHTML=html;
 document.getElementById('iliasClose').onclick=closeBoard;
 board.scrollTop=0;
}
async function openIlias(){
 load();
 var old=document.getElementById('mystiriaBoard');if(old)old.remove();
 var menu=document.getElementById('sideMenu');if(menu)menu.classList.add('hidden');
 board=document.createElement('div');board.id='mystiriaBoard';
 board.style.cssText='position:fixed;inset:0;z-index:9999;overflow:auto;background:#f7f1e8;color:#332d28;font-family:Georgia,"Times New Roman",serif;padding:18px 14px 40px;box-sizing:border-box';
 document.body.appendChild(board);
 renderIlias();
 setStatus('☁️ Φόρτωση από τον συγχρονισμό…');
 try{
  if(typeof syncReconcile==='function')await syncReconcile();
  await reconcileAndSync2027();
  load();renderIlias();
  setStatus('☁️ Συγχρονισμένο ✓ — ό,τι αλλάζει στα ΜΥΣΤΗΡΙΑ 2027 ενημερώνεται εδώ αυτόματα',true);
 }catch(e){
  setStatus('⚠️ Δεν έγινε σύνδεση με τον συγχρονισμό αυτή τη στιγμή — βλέπεις όσα έχει αυτή η συσκευή.',false);
 }
 if(refreshTimer)clearInterval(refreshTimer);
 refreshTimer=setInterval(function(){
  if(!board){clearInterval(refreshTimer);refreshTimer=null;return;}
  if(view.name!=='ilias')return;
  var raw=localStorage.getItem(KEY)||'[]';
  if(raw!==lastRaw){load();renderIlias();setStatus('☁️ Συγχρονισμένο ✓ σε όλες τις συσκευές',true);}
 },4000);
}

function isPhotoOnly(x){
 if(x.photoOnly===true)return true;
 var c=normTxt(x.collab),all=c+' '+normTxt(x.notes);
 if(all.indexOf('μονο φωτογραφ')>=0)return true;
 if(isIlias(x))return false;
 if(c.indexOf('β:')>=0||c.indexOf('β :')>=0||c.indexOf('βιντεο')>=0)return false;
 return c.indexOf('panos')>=0||c.indexOf('πανος')>=0;
}
function photoOnlyItems(){
 return items.filter(isPhotoOnly).slice().sort(function(a,b){
  return (Number(a.month)-Number(b.month))||String(a.date||'9999').localeCompare(String(b.date||'9999'));
 });
}
function renderPhotoOnly(){
 view={name:'photoOnly',month:view.month,editId:null};
 var mine=photoOnlyItems();
 var html='<div style="'+CSS.wrap+'">'
  +header('ΣΥΝΕΡΓΑΤΕΣ','photoClose','ΜΥΣΤΗΡΙΑ ΜΟΝΟ ΦΩΤΟΓΡΑΦΙΚΗ ΚΑΛΥΨΗ ΓΙΑ ΤΟ 2027',
    'Σύνολο: '+mine.length+(mine.length===1?' μυστήριο':' μυστήρια')+' · ενημερώνεται αυτόματα από τον φάκελο ΜΥΣΤΗΡΙΑ 2027');
 if(!mine.length){
  html+='<div style="'+CSS.empty+'">Δεν υπάρχει ακόμη μυστήριο μόνο με φωτογραφική κάλυψη για το 2027.<br>Όταν σε ένα μυστήριο σημειώσεις «Μόνο φωτογραφική κάλυψη», θα εμφανιστεί εδώ μόνο του.</div>';
 }
 MONTHS.forEach(function(name,mi){
  var inMonth=mine.filter(function(x){return Number(x.month)===mi;});
  if(!inMonth.length)return;
  html+='<div style="display:flex;align-items:center;gap:10px;margin:22px 0 12px">'
   +'<span style="flex:1;font-size:24px;font-weight:800;color:#332d28">📁 '+name+' 2027</span>'
   +'<span style="'+CSS.count+'">'+inMonth.length+(inMonth.length===1?' μυστήριο':' μυστήρια')+'</span></div>'
   +inMonth.map(function(x){return cardHtml(x,true);}).join('');
 });
 html+='<p style="text-align:center;color:#786b5d;font-size:16px;font-weight:700;margin:18px 0 0">Για αλλαγές, άνοιξε τον φάκελο 📁 ΜΥΣΤΗΡΙΑ 2027 — εδώ ενημερώνονται αυτόματα.</p></div>';
 board.innerHTML=html;
 document.getElementById('photoClose').onclick=closeBoard;
 board.scrollTop=0;
}
async function openPhotoOnly(){
 load();
 var old=document.getElementById('mystiriaBoard');if(old)old.remove();
 var menu=document.getElementById('sideMenu');if(menu)menu.classList.add('hidden');
 board=document.createElement('div');board.id='mystiriaBoard';
 board.style.cssText='position:fixed;inset:0;z-index:9999;overflow:auto;background:#f7f1e8;color:#332d28;font-family:Georgia,"Times New Roman",serif;padding:18px 14px 40px;box-sizing:border-box';
 document.body.appendChild(board);
 renderPhotoOnly();
 setStatus('☁️ Φόρτωση από τον συγχρονισμό…');
 try{
  if(typeof syncReconcile==='function')await syncReconcile();
  await reconcileAndSync2027();
  load();renderPhotoOnly();
  setStatus('☁️ Συγχρονισμένο ✓ — ό,τι αλλάζει στα ΜΥΣΤΗΡΙΑ 2027 ενημερώνεται εδώ αυτόματα',true);
 }catch(e){
  setStatus('⚠️ Δεν έγινε σύνδεση με τον συγχρονισμό αυτή τη στιγμή — βλέπεις όσα έχει αυτή η συσκευή.',false);
 }
 if(refreshTimer)clearInterval(refreshTimer);
 refreshTimer=setInterval(function(){
  if(!board){clearInterval(refreshTimer);refreshTimer=null;return;}
  if(view.name!=='photoOnly')return;
  var raw=localStorage.getItem(KEY)||'[]';
  if(raw!==lastRaw){load();renderPhotoOnly();setStatus('☁️ Συγχρονισμένο ✓ σε όλες τις συσκευές',true);}
 },4000);
}
window.openPhotoOnly2027=openPhotoOnly;
window.openIlias2027=openIlias;
function injectIliasFolder(){
 var mount=document.getElementById('detailMount');
 if(!mount||(document.getElementById('ilias2027Folder')&&document.getElementById('photo2027Folder')))return;
 var head=mount.querySelector('h2');
 if(!head||head.textContent.indexOf('ΣΥΝΕΡΓΑΤΕΣ')<0)return;
 var b=document.createElement('button');
 b.type='button';b.id='ilias2027Folder';b.className='collab-folder';
 b.style.cssText='display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:#fffdf9;border:2px solid #344b43;border-radius:16px;padding:18px 16px;margin:0 0 14px;cursor:pointer;box-shadow:0 5px 18px #0000000c;font-family:inherit;font-size:20px;font-weight:800;color:#332d28;line-height:1.35';
 load();
 var c=iliasItems().length;
 b.innerHTML='<span style="font-size:28px">📁</span><span style="flex:1">ΜΥΣΤΗΡΙΑ ΠΟΥ ΔΟΘΗΚΑΝ ΣΤΟΝ ΗΛΙΑ ΓΙΑ ΤΟ 2027</span><span style="'+CSS.count+'">'+c+'</span><span style="'+CSS.arrow+'">›</span>';
 b.onclick=openIlias;
 var folders=document.getElementById('collabFolders');
 if(!document.getElementById('ilias2027Folder')){
  if(folders)folders.insertBefore(b,folders.firstChild);
  else mount.appendChild(b);
 }
 if(!document.getElementById('photo2027Folder')){
  var pb=document.createElement('button');
  pb.type='button';pb.id='photo2027Folder';pb.className='collab-folder';
  pb.style.cssText=b.style.cssText;
  var pc=photoOnlyItems().length;
  pb.innerHTML='<span style="font-size:28px">📁</span><span style="flex:1">ΜΥΣΤΗΡΙΑ ΜΟΝΟ ΦΩΤΟΓΡΑΦΙΚΗ ΚΑΛΥΨΗ ΓΙΑ ΤΟ 2027</span><span style="'+CSS.count+'">'+pc+'</span><span style="'+CSS.arrow+'">›</span>';
  pb.onclick=openPhotoOnly;
  var il=document.getElementById('ilias2027Folder');
  if(il&&il.parentNode)il.parentNode.insertBefore(pb,il.nextSibling);
  else if(folders)folders.appendChild(pb);
  else mount.appendChild(pb);
 }
}
if(window.MutationObserver){
 var mo=new MutationObserver(function(){injectIliasFolder();});
 window.addEventListener('load',function(){
  var mount=document.getElementById('detailMount');
  if(mount)mo.observe(mount,{childList:true});
  injectIliasFolder();
 });
}

function closeBoard(){
 if(refreshTimer){clearInterval(refreshTimer);refreshTimer=null;}
 if(board){board.remove();board=null;}
}
async function openBoard(){
 load();
 var old=document.getElementById('mystiriaBoard');if(old)old.remove();
 var menu=document.getElementById('sideMenu');if(menu)menu.classList.add('hidden');
 board=document.createElement('div');board.id='mystiriaBoard';
 board.style.cssText='position:fixed;inset:0;z-index:9999;overflow:auto;background:#f7f1e8;color:#332d28;font-family:Georgia,"Times New Roman",serif;padding:18px 14px 40px;box-sizing:border-box';
 document.body.appendChild(board);
 renderMonths();
 setStatus('☁️ Φόρτωση από τον συγχρονισμό…');
 try{
  if(typeof syncReconcile==='function')await syncReconcile();
  await reconcileAndSync2027();
  load();
  if(view.name==='months')renderMonths();
  setStatus('☁️ Συγχρονισμένο ✓ — ό,τι γράφεις εδώ εμφανίζεται σε όλες τις συσκευές σου',true);
 }catch(e){
  setStatus('⚠️ Δεν έγινε σύνδεση με τον συγχρονισμό αυτή τη στιγμή — βλέπεις όσα έχει αυτή η συσκευή.',false);
 }
 if(refreshTimer)clearInterval(refreshTimer);
 refreshTimer=setInterval(function(){
  if(!board){clearInterval(refreshTimer);refreshTimer=null;return;}
  if(view.name==='form')return;
  var raw=localStorage.getItem(KEY)||'[]';
  if(raw!==lastRaw){
   load();
   if(view.name==='months')renderMonths();
   else if(view.name==='month')renderMonth(view.month);
   setStatus('☁️ Συγχρονισμένο ✓ σε όλες τις συσκευές',true);
  }
 },4000);
}
window.openMystiria2027=openBoard;
var qs=new URLSearchParams(location.search);
if(qs.get('mystiria')==='2027')window.addEventListener('load',openBoard);
if(qs.get('synergates')==='ilias2027')window.addEventListener('load',openIlias);
if(qs.get('synergates')==='fotografia2027')window.addEventListener('load',openPhotoOnly);
window.addEventListener('load',function(){
 setTimeout(function(){reconcileAndSync2027();},2600);
});
})();
