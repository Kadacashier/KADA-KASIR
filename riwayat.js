(function(){
function $(i){return document.getElementById(i);}
function rp(n){return "Rp "+Number(n).toLocaleString("id-ID");}
var hAsli=window.hal;
var h=document.createElement("div");
h.id="hLap";h.className="hide";
h.innerHTML='<h3>Laporan hari ini</h3><div id="lpIsi">Memuat...</div><button class="abu" id="lpMuat" type="button">MUAT ULANG</button>';
$("hP").parentNode.insertBefore(h,$("nav"));
var n=document.createElement("button");
n.id="nL";n.type="button";n.textContent="Laporan";
$("nav").insertBefore(n,$("bK"));
window.hal=function(x){h.className="hide";n.className="";hAsli(x);};
function baris(parent,teks,merah,tebal){
var q=document.createElement("div");
q.className="item";
q.textContent=teks;
if(merah){q.style.color="#991b1b";}
if(tebal){q.style.fontWeight="bold";}
parent.appendChild(q);
}
function judul(parent,teks){
var e=document.createElement("h4");
e.textContent=teks;
e.style.margin="16px 0 4px";
parent.appendChild(e);
}
function minta(){
return new Promise(function(res){
var ov=$("pnI").parentNode.parentNode;
$("pnT").textContent="Masukkan PIN pemilik untuk melihat laporan.";
$("pnI").value="";
ov.style.display="flex";
$("pnOk").onclick=function(){var v=$("pnI").value;ov.style.display="none";res(v);};
$("pnBatal").onclick=function(){ov.style.display="none";res(null);};
});
}
async function laporan(){
var d=$("lpIsi");
d.textContent="Memuat...";
var t=new Date();t.setHours(0,0,0,0);
var s=await db.from("sales").select("id,total_amount").eq("business_id",BID).eq("status","completed").gte("created_at",t.toISOString());
if(s.error){d.textContent="";msg("Laporan belum terbaca: "+s.error.message);return;}
var tot=0,ids=[];
s.data.forEach(function(x){tot+=Number(x.total_amount);ids.push(x.id);});
var per={};
if(ids.length){
var it=await db.from("sale_items").select("item_name_snapshot,unit_name_snapshot,quantity").in("sale_id",ids);
if(it.error){d.textContent="";msg("Isi penjualan belum terbaca: "+it.error.message);return;}
it.data.forEach(function(x){
var k=x.item_name_snapshot;
if(!per[k]){per[k]={q:0,u:x.unit_name_snapshot||"pcs"};}
per[k].q+=Number(x.quantity);
});
}
var p=await db.from("products").select("item_name,stock_quantity,unit_name,min_stock").eq("business_id",BID).eq("is_active",true);
if(p.error){d.textContent="";msg("Stok belum terbaca: "+p.error.message);return;}
d.textContent="";
baris(d,"Omset hari ini: "+rp(tot),false,true);
baris(d,"Jumlah transaksi: "+s.data.length,false,false);
judul(d,"Barang terjual");
var ks=Object.keys(per);
if(!ks.length){baris(d,"Belum ada penjualan hari ini.",false,false);}
ks.forEach(function(k){baris(d,k+": "+per[k].q+" "+per[k].u,false,false);});
judul(d,"Stok di bawah batas minimum");
var tipis=p.data.filter(function(x){return x.stock_quantity<=x.min_stock;});
if(!tipis.length){baris(d,"Semua stok aman.",false,false);}
tipis.forEach(function(x){
var u=x.unit_name||"pcs";
baris(d,x.item_name+": sisa "+x.stock_quantity+" "+u+" (batas "+x.min_stock+" "+u+")",true,true);
});
}
n.onclick=async function(){
var c=await minta();
if(c===null){return;}
var k=await db.rpc("cek_pin",{pin_coba:c});
if(k.error||!k.data){msg("PIN salah.");return;}
$("pesan").style.display="none";
hAsli("x");
h.className="";
n.className="on";
await laporan();
};
$("lpMuat").onclick=laporan;
})();
