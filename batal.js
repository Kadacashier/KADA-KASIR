(function(){
function $(i){return document.getElementById(i);}
var sibuk=false;
function minta(){
return new Promise(function(res){
var ov=$("pnI").parentNode.parentNode;
$("pnT").textContent="Masukkan PIN pemilik untuk mengurangi barang.";
$("pnI").value="";
ov.style.display="flex";
$("pnOk").onclick=function(){var v=$("pnI").value;ov.style.display="none";res(v);};
$("pnBatal").onclick=function(){ov.style.display="none";res(null);};
});
}
async function boleh(){
var r=await db.from("businesses").select("allow_cancel").eq("id",BID).limit(1);
return !r.error&&r.data&&r.data.length&&r.data[0].allow_cancel===true;
}
document.addEventListener("click",async function(e){
var b=e.target.closest?e.target.closest("#jsKer button"):null;
if(!b){return;}
e.stopPropagation();
e.preventDefault();
if(sibuk){return;}
sibuk=true;
try{
var bebas=await boleh();
var q=b.parentNode;
var t=q.firstChild?q.firstChild.textContent:"";
var m=t.match(/^(.*) x \d+/);
var nama=m?m[1]:"barang";
if(!bebas){
var pin=await minta();
if(pin===null){return;}
var k=await db.rpc("cek_pin_usaha",{bid:BID,pin_coba:pin});
if(k.error||!k.data){msg("PIN salah. Barang tidak dikurangi.");return;}
}
var nm=await db.rpc("nama_karyawan");
var siapa=nm.data;
if(!siapa){var u=await db.auth.getUser();siapa=(u.data.user.user_metadata||{}).owner_name||"Pemilik";}
await db.from("cancel_log").insert({business_id:BID,nama:siapa,item_name:nama});
if(b.onclick){b.onclick.call(b);}
}finally{
sibuk=false;
}
},true);
var box=null;
async function muatLog(){
var h=$("hLap");
if(!h||!BID){return;}
if(!box){
box=document.createElement("div");
box.innerHTML="<h3>Catatan pembatalan</h3><div id='blDaftar'>Memuat...</div>";
h.appendChild(box);
}
var d=$("blDaftar");
var r=await db.from("cancel_log").select("nama,item_name,created_at").eq("business_id",BID).order("created_at",{ascending:false}).limit(20);
if(r.error){d.textContent="Belum terbaca: "+r.error.message;return;}
d.textContent="";
if(!r.data.length){d.textContent="Belum ada pembatalan.";return;}
r.data.forEach(function(x){
var q=document.createElement("div");q.className="item";
var w=new Date(x.created_at);
q.textContent=w.toLocaleDateString("id-ID")+" "+w.toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"})+" - "+(x.nama||"-")+" mengurangi "+(x.item_name||"-");
d.appendChild(q);
});
}
async function pasangCentang(){
var hp=$("hP");
var w=document.createElement("div");
w.style.cssText="background:#fef3c7;padding:10px;border-radius:8px;margin-bottom:12px";
var l=document.createElement("label");
l.style.cssText="display:flex;align-items:center;gap:8px;margin:0;font-weight:bold";
var c=document.createElement("input");
c.type="checkbox";c.id="izinBatal";
c.style.cssText="width:22px;height:22px;margin:0";
var s=document.createElement("span");
s.textContent="Izinkan kru mengurangi barang tanpa PIN";
l.appendChild(c);l.appendChild(s);
var n=document.createElement("div");
n.style.cssText="font-size:12px;color:#6b7280;margin-top:4px";
n.textContent="Kalau dicentang, kru bebas mengurangi pesanan pembeli tanpa PIN. Kalau tidak, tombol - meminta PIN pemilik. Semua pengurangan tetap tercatat.";
w.appendChild(l);w.appendChild(n);
hp.insertBefore(w,hp.firstChild);
var r=await db.from("businesses").select("allow_cancel").eq("id",BID).limit(1);
if(!r.error&&r.data&&r.data.length){c.checked=r.data[0].allow_cancel===true;}
c.onchange=async function(){
var u=await db.from("businesses").update({allow_cancel:c.checked}).eq("id",BID);
if(u.error){msg("Gagal menyimpan izin: "+u.error.message);c.checked=!c.checked;return;}
msg(c.checked?"Kru boleh mengurangi barang tanpa PIN.":"Pengurangan barang meminta PIN pemilik.",true);
};
}
var t=setInterval(function(){if(BID&&$("hLap")&&$("nL")){clearInterval(t);muatLog();$("nL").addEventListener("click",function(){setTimeout(muatLog,1500);});}},500);
var t2=setInterval(function(){if(BID&&$("hP")&&$("nL")){clearInterval(t2);if($("nP").style.display!=="none"){pasangCentang();}}},700);
})();
