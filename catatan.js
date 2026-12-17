(function(){
function $(i){return document.getElementById(i);}
var N={
pN:"Tulis nama menu persis seperti yang dijual, misalnya Bebek Besar.",
pH:"Harga jual satu porsi. Titik muncul otomatis.",
ksUang:"Modal uang di laci saat kasir dibuka. Hitung dulu sebelum mengisi.",
jsUang:"Uang yang diberikan pembeli. Sebutkan ulang nominalnya ke pembeli.",
clQ:"Total pembayaran lewat QRIS hari ini, sesuai catatan di HP atau rekening.",
clT:"Total pembayaran lewat transfer atau kartu debit hari ini.",
clG:"Total penjualan lewat GrabFood hari ini.",
clF:"Total penjualan lewat GoFood hari ini.",
clB:"Total belanja hari ini. Kalau uang tunai kurang, sisanya otomatis diambil dari QRIS dan transfer.",
clU:"Hitung semua uang di laci, termasuk modal awal. Hitung dua kali.",
ttdNama:"Nama staf yang memeriksa stok dan uang.",
stN:"Nama karyawan, akan tampil di layar dan struk.",
stE:"Email yang dipakai karyawan saat mendaftar. Harus sama persis."
};
var H={
"1.":"Barang yang masuk dari pusat hari ini. Stok awal sudah otomatis dari hitungan kemarin, jadi jangan diisi di sini.",
"2.":"Hitung barang yang benar-benar ada di rak, satu per satu. Isi 0 kalau habis. Jangan menebak.",
"3.":"Isi hanya yang ada hari ini. Kosongkan kalau tidak ada.",
"4.":"Hitung uang tunai di laci dengan teliti.",
"5.":"Kasir dan staf pemeriksa menandatangani dengan jari setelah semua cocok."
};
function note(el,t){
if(el.dataset.cat){return;}
el.dataset.cat="1";
var s=document.createElement("div");
s.style.cssText="font-size:12px;color:#6b7280;margin-top:3px";
s.textContent=t;
el.parentNode.insertBefore(s,el.nextSibling);
}
function kerja(){
var ps=$("pS");
if(ps){
ps.style.display="none";
if(ps.previousElementSibling&&ps.previousElementSibling.tagName==="LABEL"){ps.previousElementSibling.style.display="none";}
}
Object.keys(N).forEach(function(id){var e=$(id);if(e){note(e,N[id]);}});
document.querySelectorAll("#clIsi h4").forEach(function(h){
var k=h.textContent.trim().slice(0,2);
if(H[k]&&!h.dataset.cat){
h.dataset.cat="1";
var s=document.createElement("div");
s.style.cssText="font-size:12px;color:#6b7280;margin:-6px 0 8px";
s.textContent=H[k];
h.parentNode.insertBefore(s,h.nextSibling);
}
});
}
var tm=null;
new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(kerja,60);}).observe(document.body,{childList:true,subtree:true});
kerja();
})();
