(function(){
function $(i){return document.getElementById(i);}
function rp(n){return "Rp "+Number(n).toLocaleString("id-ID");}
var ov=document.createElement("div");
ov.id="skOv";
ov.style.cssText="position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,.5);display:none;align-items:center;justify-content:center;z-index:12;padding:16px;overflow:auto";
ov.innerHTML='<div style="background:#fff;border-radius:12px;padding:20px;max-width:360px;width:100%"><div id="skIsi" style="font-family:monospace;font-size:14px"></div><button id="skCetak" type="button">CETAK</button><button class="abu" id="skTutup" type="button">TUTUP</button></div>';
document.body.appendChild(ov);
var st=document.createElement("style");
st.textContent="@media print{body *{visibility:hidden}#skIsi,#skIsi *{visibility:visible}#skIsi{position:absolute;left:0;top:0;width:100%}}";
document.head.appendChild(st);
function baris(parent,kiri,kanan,tebal){
var q=document.createElement("div");
q.style.cssText="display:flex;justify-content:space-between;gap:8px;margin:2px 0"+(tebal?";font-weight:bold":"");
var a=document.createElement("span");a.textContent=kiri;
q.appendChild(a);
if(kanan!==undefined){var b=document.createElement("span");b.textContent=kanan;q.appendChild(b);}
parent.appendChild(q);
}
function tengah(parent,teks,tebal){
var q=document.createElement("div");
q.style.cssText="text-align:center;margin:2px 0"+(tebal?";font-weight:bold;font-size:16px":"");
q.textContent=teks;
parent.appendChild(q);
}
function garis(parent){
var q=document.createElement("div");
q.style.cssText="border-top:1px dashed #000;margin:8px 0";
parent.appendChild(q);
}
async function namaKasir(){
var r=await db.rpc("nama_karyawan");
if(!r.error&&r.data){return r.data;}
var u=await db.auth.getUser();
var m=(u.data&&u.data.user&&u.data.user.user_metadata)||{};
return m.owner_name||"Pemilik";
}
window.struk=async function(d){
var kasir=await namaKasir();
var usaha=$("dN").textContent||"KADA POS";
var w=new Date();
var isi=$("skIsi");
isi.textContent="";
tengah(isi,usaha,true);
garis(isi);
baris(isi,"No",d.nomor);
baris(isi,"Tanggal",w.toLocaleDateString("id-ID")+" "+w.toLocaleTimeString("id-ID"));
baris(isi,"Kasir",kasir);
garis(isi);
d.item.forEach(function(x){
baris(isi,x.nama);
baris(isi,"  "+x.qty+" "+x.sat+" x "+rp(x.harga),rp(x.qty*x.harga));
});
garis(isi);
baris(isi,"Total",rp(d.total),true);
baris(isi,"Uang",rp(d.uang));
baris(isi,"Kembali",rp(d.kembali));
garis(isi);
tengah(isi,"Terima kasih, selamat datang kembali");
ov.style.display="flex";
};
$("skCetak").onclick=function(){window.print();};
$("skTutup").onclick=function(){ov.style.display="none";};
})();
