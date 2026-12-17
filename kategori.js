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
isiPilihan();
}
function isiPilihan(){
var sel=$("kSel");
if(!sel){return;}
var lama=sel.value;
sel.textContent="";
var o0=document.createElement("option");o0.value="";o0.textContent="- Pilih kategori -";sel.appendChild(o0);
kats.forEach(function(k){
if(k==="Lainnya"){return;}
var o=document.createElement("option");o.value=k;o.textContent=k;sel.appendChild(o);
});
var ob=document.createElement("option");ob.value="__baru";ob.textContent="+ Buat kategori baru";sel.appendChild(ob);
sel.value=lama;
if(sel.value!==lama){sel.value="";}
}
function formKategori(){
var pn=$("pN");
var lb=pn.previousElementSibling;
var w=document.createElement("div");
var l=document.createElement("label");l.textContent="Kategori";
var sel=document.createElement("select");
sel.id="kSel";
sel.style.cssText="width:100%;padding:12px;font-size:16px;border:1px solid #ccc;border-radius:8px;box-sizing:border-box;background:#fff";
var nb=document.createElement("input");
nb.id="kBaru";nb.type="text";nb.placeholder="Nama kategori baru, contoh: Bebek";
nb.style.display="none";nb.style.marginTop="8px";
var cat=document.createElement("div");
cat.style.cssText="font-size:12px;color:#6b7280;margin-top:3px";
cat.textContent="Pilih kategori dulu, lalu isi nama menu. Menu akan masuk ke kategori ini.";
sel.onchange=function(){nb.style.display=sel.value==="__baru"?"":"none";};
w.appendChild(l);w.appendChild(sel);w.appendChild(nb);w.appendChild(cat);
pn.parentNode.insertBefore(w,lb&&lb.tagName==="LABEL"?lb:pn);
isiPilihan();
$("bP").onclick=async function(){
var k=sel.value;
if(k==="__baru"){k=nb.value.trim();}
if(!k){msg("Pilih kategori dulu, atau buat kategori baru.");return;}
var n=$("pN").value.trim(),h=parseInt($("pH").value);
if(!n||isNaN(h)){msg("Isi nama menu dan harga jual.");return;}
$("bP").disabled=true;
var r=await db.from("products").insert({business_id:BID,item_name:n,selling_price:h,stock_quantity:0,category_name:k});
if(r.error){msg("Gagal tambah menu: "+r.error.message);}
else{
$("pN").value="";$("pH").value="";nb.value="";
msg("Menu tersimpan di kategori "+k+".",true);
if(window.muat){await window.muat();}
await ambil();
sel.value=k;
}
$("bP").disabled=false;
};
}
var t=setInterval(function(){
if(BID&&$("jsBarang")&&$("pN")&&$("bP")){
clearInterval(t);
bar=document.createElement("div");
bar.style.cssText="display:flex;gap:6px;overflow-x:auto;margin-bottom:8px;padding-bottom:4px";
$("jsBarang").parentNode.insertBefore(bar,$("jsBarang"));
new MutationObserver(function(){
clearTimeout(tm);
tm=setTimeout(ambil,100);
}).observe($("jsBarang"),{childList:true});
formKategori();
ambil();
}
},500);
})();
