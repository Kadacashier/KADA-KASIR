(function(){
function $(i){return document.getElementById(i);}
var box=document.createElement("div");
box.style.cssText="background:#fef3c7;padding:12px;border-radius:8px;margin-bottom:12px";
box.innerHTML='<b>Absen</b><div id="abInfo">Memuat...</div><div id="abNote" style="font-size:13px;color:#78350f;margin-top:4px"></div><button id="abMasuk" type="button">ABSEN MASUK</button><button class="abu" id="abPulang" type="button">ABSEN PULANG</button>';
$("slotKasir").parentNode.insertBefore(box,$("slotKasir"));
var mulai=null,selisih=0,batas=8;
var LEMBUR=["Terima kasih sudah bekerja lebih. Jaga kesehatan ya.","Kerja kerasmu sangat berarti. Jangan lupa minum dan istirahat sebentar.","Semangat! Sebentar lagi waktunya pulang.","Lembur itu berat, tapi usahamu dihargai. Tetap ramah ya."];
function sekarang(){return Date.now()+selisih;}
function gambar(){
var info=$("abInfo"),note=$("abNote");
if(!mulai){
info.textContent="Belum absen masuk.";
note.textContent="";
$("abMasuk").style.display="";
$("abPulang").style.display="none";
return;
}
var ms=sekarang()-mulai.getTime();
if(ms<0){ms=0;}
var jam=Math.floor(ms/3600000);
var mnt=Math.floor((ms%3600000)/60000);
var lembur=ms>batas*3600000;
info.textContent="Mulai jam "+mulai.toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"})+". Sudah bekerja "+jam+" jam "+mnt+" menit."+(lembur?" LEMBUR":"");
info.style.fontWeight=lembur?"bold":"normal";
note.textContent=lembur?LEMBUR[Math.floor(sekarang()/300000)%LEMBUR.length]:"";
$("abMasuk").style.display="none";
$("abPulang").style.display="";
}
$("abMasuk").onclick=async function(){
var r=await db.rpc("absen_masuk");
if(r.error||!r.data){msg("Absen masuk gagal.");return;}
mulai=new Date(r.data);
msg("Absen masuk tercatat.",true);
gambar();
};
$("abPulang").onclick=async function(){
if(!confirm("Absen pulang sekarang?")){return;}
var r=await db.rpc("absen_pulang");
if(r.error){msg("Absen pulang gagal.");return;}
mulai=null;
msg("Absen pulang tercatat. Terima kasih untuk hari ini.",true);
gambar();
};
async function muat(){
var j=await db.rpc("jam_server");
if(!j.error&&j.data){selisih=new Date(j.data).getTime()-Date.now();}
var s=await db.rpc("absen_status");
if(!s.error&&s.data){mulai=new Date(s.data);}
var b=await db.from("businesses").select("work_hours").eq("id",BID).limit(1);
if(!b.error&&b.data&&b.data.length&&b.data[0].work_hours){batas=b.data[0].work_hours;}
gambar();
setInterval(gambar,30000);
}
gambar();
var t=setInterval(function(){if(BID){clearInterval(t);muat();}},500);
})();
