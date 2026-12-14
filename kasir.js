(function(){
var SID=null;
function $(i){return document.getElementById(i);}
window.kataHari=function(a){var h=Math.floor(Date.now()/86400000);return a[h%a.length];};
var box=document.createElement("div");
box.innerHTML='<h3>Kasir</h3><div id="ksStatus"></div><div id="ksBuka"><label>Uang awal di laci (angka)</label><input id="ksUang" type="number" inputmode="numeric"><button id="ksBtnBuka" type="button">BUKA KASIR</button></div><button class="abu" id="ksBtnTutup" type="button">TUTUP KASIR</button>';
$("slotKasir").appendChild(box);
function gambar(){
$("ksStatus").textContent=SID?"Kasir sedang BUKA.":"Kasir belum dibuka.";
$("ksBuka").className=SID?"hide":"";
$("ksBtnTutup").className=SID?"abu":"hide";
}
async function cek(){
var r=await db.from("register_sessions").select("id").eq("business_id",BID).eq("status","open").limit(1);
if(r.error){msg("Sesi belum terbaca: "+r.error.message);return;}
SID=r.data.length?r.data[0].id:null;
window.SID=SID;
gambar();
}
$("ksBtnBuka").onclick=async function(){
var a=parseInt($("ksUang").value);
if(isNaN(a)){a=0;}
await tanya("Berdoa dulu sebelum bekerja ya. Semoga sehat selalu dan pekerjaan hari ini lancar. Aamiin.","Sudah berdoa");
await tanya("Kejujuran adalah modal usaha kita. Catat semua penjualan dan jangan membatalkan barang tanpa izin pemilik. Semua selisih akan terlihat saat stok dihitung. Kalau melihat hal yang mencurigakan, segera lapor ke pemilik.","Saya mengerti, buka kasir");
var u=await db.auth.getUser();
var r=await db.from("register_sessions").insert({business_id:BID,cashier_user_id:u.data.user.id,opening_cash:a,status:"open"}).select("id").single();
if(r.error){msg("Gagal buka kasir: "+r.error.message);return;}
SID=r.data.id;window.SID=SID;gambar();
msg("Kasir dibuka.",true);
ingat(kataHari(["Semangat pagi! Cek dulu uang awal di laci ya.","Selamat bekerja! Pastikan uang awal di laci sudah pas.","Hari baru, rezeki baru. Cek uang awal di laci dulu ya.","Senyum dulu, lalu cek uang awal di laci."]));
};
$("ksBtnTutup").onclick=async function(){
var r=await db.from("register_sessions").update({status:"closed",closed_at:new Date().toISOString()}).eq("id",SID);
if(r.error){msg("Gagal tutup kasir: "+r.error.message);return;}
SID=null;window.SID=null;gambar();
msg("Kasir ditutup.",true);
ingat(kataHari(["Terima kasih untuk kerja kerasnya hari ini. Jangan lupa hitung uang di laci.","Alhamdulillah, selesai. Hitung uang di laci dulu ya.","Kerja bagus hari ini! Cek uang di laci sebelum pulang."]));
};
gambar();
var t=setInterval(function(){if(BID){clearInterval(t);cek();}},500);
})();
