(function(){
var months=[
["Ιανουάριος",[]],["Φεβρουάριος",["21/2"]],["Μάρτιος",["13/3","6/3","07/3"]],
["Απρίλιος",[]],["Μάιος",["16/5","9/5","08/5 ×2","29/5 Ηλίας"]],
["Ιούνιος",["26/6","05/6 ×2","6/6"]],["Ιούλιος",["03/7","24/7"]],
["Αύγουστος",[]],["Σεπτέμβριος",["11/9","25/9","26/9","04/9 Ηλίας","18/9"]],
["Οκτώβριος",["2/10","29/10"]],["Νοέμβριος",[]],["Δεκέμβριος",[]]];
function openBoard(){
 var old=document.getElementById('desmevmenesBoard'); if(old)old.remove();
 var menu=document.getElementById('sideMenu'); if(menu)menu.classList.add('hidden');
 var d=document.createElement('div'); d.id='desmevmenesBoard';
 d.style.cssText='position:fixed;inset:0;z-index:9999;overflow:auto;background:radial-gradient(circle at 50% 0,#5a2027,#2b1116 70%);color:#fff8ec;font-family:Georgia,serif;padding:18px 14px 40px;box-sizing:border-box';
 var cards=months.map(function(m){
  var items=m[1].length?m[1].map(function(x){return '<div style="padding:7px 4px;border-bottom:1px solid #d8b98a66;font-size:19px;font-weight:700;color:#4a1f24">◆ '+x+'</div>'}).join(''):'<div style="padding:18px 4px;color:#9a7a68;font-size:28px;text-align:center">◎</div>';
  return '<section style="background:#f7e8cf;border:2px solid #d8b98a;border-radius:16px;overflow:hidden;box-shadow:0 8px 24px #0008"><h3 style="margin:0;background:#7a2e35;color:#fff3d6;text-align:center;padding:12px 6px;font-size:21px">'+m[0]+'</h3><div style="padding:10px 14px 16px;min-height:92px">'+items+'</div></section>';
 }).join('');
 d.innerHTML='<div style="max-width:760px;margin:0 auto;border:2px solid #d8b98a;border-radius:22px;padding:22px 16px;background:#38171dcc">'
 +'<button id="desmClose" style="float:left;background:#d8b98a;border:0;border-radius:999px;padding:10px 16px;font-weight:800;color:#38171d">← ΠΙΣΩ</button>'
 +'<button onclick="window.print()" style="float:right;background:transparent;border:2px solid #d8b98a;border-radius:999px;padding:9px 15px;font-weight:800;color:#ffe9bd">🖨️ Εκτύπωση</button>'
 +'<div style="clear:both;text-align:center;padding-top:8px"><div style="font-size:64px;line-height:1;color:#f2d49b;font-weight:800">2027</div>'
 +'<h2 style="margin:8px 0 4px;font-size:28px;letter-spacing:1px">ΓΑΜΟΙ • ΒΑΠΤΙΣΕΙΣ</h2>'
 +'<p style="margin:0 0 20px;color:#f2d49b;font-size:19px;font-weight:700">Δεσμευμένες ημερομηνίες</p></div>'
 +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px">'+cards+'</div></div>';
 document.body.appendChild(d);
 document.getElementById('desmClose').onclick=function(){d.remove()};
}
window.openDesmevmenes2027=openBoard;
if(new URLSearchParams(location.search).get('desmevmenes')==='2027')window.addEventListener('load',openBoard);
})();
