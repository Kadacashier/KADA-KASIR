(function(){
function $(i){return document.getElementById(i);}
var map={},kats=[],aktif="Semua",bar=null,tm=null;
function gambarBar(){
bar.textContent="";
["Semua"].concat(kats).forEach(function(k){
var b=document.createElement("button");
b.type="button";b.textContent=k;
b.className=k===aktif?"":"abu";
b.style.cssText="width:auto;margin:0;padding:8px 14px;font-size:14px;flex:none";
b.onclick=function(){aktif=k;gambarBar();terapkan();};
bar.appendChild(b);
});
}
function terapkan(){
$("jsBarang").querySelectorAll(".item").forEach(function(q){
var t=q.firstChild?q.firstChild.textContent:"";
var i=t.indexOf(" - Rp");
var nama=i>0?t.slice(0,i):t;
var k=map[nama]||"Lainnya";
q.style.display=(aktif==="Semua"||k===aktif)?"":"none";
});
}
async function ambil(){
var r=await db.from("products").select("item_name,category_name").eq("business_id",BID).eq("is_active",true);
if(r.error){return;}
map={};
var s={};
r.data.forEach(function(x){
var k=x.category_name||"Lainnya";
map[x.item_name]=k;s[k]=1;
});
kats=Object.keys(s).sort();
if(aktif!=="Semua"&&!s[aktif]){aktif="Semua";}
gambarBar();
terapkan();
}
var t=setInterval(function(){
if(BID&&$("jsBarang")){
clearInterval(t);
bar=document.createElement("div");
bar.style.cssText="display:flex;gap:6px;overflow-x:auto;margin-bottom:8px;padding-bottom:4px";
$("jsBarang").parentNode.insertBefore(bar,$("jsBarang"));
new MutationObserver(function(){
clearTimeout(tm);
tm=setTimeout(ambil,100);
}).observe($("jsBarang"),{childList:true});
ambil();
}
},500);
})();
