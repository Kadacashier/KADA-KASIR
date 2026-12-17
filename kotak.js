(function(){
function $(i){return document.getElementById(i);}
var st=document.createElement("style");
st.textContent="#jsBarang{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}#jsBarang .item{display:flex;flex-direction:column;justify-content:space-between;min-height:96px;padding:10px;border:1px solid #e5e7eb;border-radius:12px;background:#fff;font-size:13px;line-height:1.3}#jsBarang .item button{width:100%!important;margin:8px 0 0 0!important;padding:8px!important}#jsBarang .kat{font-size:11px;color:#6b7280;margin-top:4px}";
document.head.appendChild(st);
var tm=null;
async function tandai(){
var r=await db.from("products").select("item_name,category_name").eq("business_id",BID).eq("is_active",true);
if(r.error){return;}
var map={};
r.data.forEach(function(x){map[x.item_name]=x.category_name||"Lainnya";});
$("jsBarang").querySelectorAll(".item").forEach(function(q){
if(q.querySelector(".kat")){return;}
var t=q.firstChild?q.firstChild.textContent:"";
var i=t.indexOf(" - Rp");
var nama=i>0?t.slice(0,i):t;
var d=document.createElement("div");
d.className="kat";
d.textContent=map[nama]||"Lainnya";
var b=q.querySelector("button");
q.insertBefore(d,b);
});
}
var t=setInterval(function(){
if(BID&&$("jsBarang")){
clearInterval(t);
new MutationObserver(function(){
clearTimeout(tm);
tm=setTimeout(tandai,150);
}).observe($("jsBarang"),{childList:true});
tandai();
}
},500);
})();
