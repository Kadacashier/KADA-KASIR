(function(){
var SID=null;
function $(i){return document.getElementById(i);}
var box=document.createElement("div");
box.innerHTML='<h3>Kasir</h3><div id="ksStatus"></div><div id="ksBuka"><label>Uang awal di laci (angka)</label><input id="ksUang" type="number" inputmode="numeric"><button id="ksBtnBuka" type="button">BUKA KASIR</button></div><button class="abu" id="ksBtnTutup" type="button">TUTUP KASIR</button>';
var dash=$("dash");
dash.insertBefore(box,dash.children[2]);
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
var a=parseInt($("ksUang").value);if(isNaN(a)){a=0;}
var u=await db.auth.getUser();
var r=await db.from("register_sessions").insert({business_id:BID,cashier_user_id:u.data.user.id,opening_cash:a,status:"open"}).select("id").single();
if(r.error){msg("Gagal buka kasir: "+r.error.message);return;}
SID=r.data.id;window.SID=SID;gambar();msg("Kasir dibuka.",true);
};
$("ksBtnTutup").onclick=async function(){
var r=await db.from("register_sessions").update({status:"closed",closed_at:new Date().toISOString()}).eq("id",SID);
if(r.error){msg("Gagal tutup kasir: "+r.error.message);return;}
SID=null;window.SID=null;gambar();msg("Kasir ditutup.",true);
};
gambar();
var t=setInterval(function(){if(window.BID){clearInterval(t);cek();}},500);
})();
