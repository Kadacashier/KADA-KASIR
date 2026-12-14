(function(){
function $(i){return document.getElementById(i);}
var box=document.createElement("div");
box.innerHTML='<h3>Karyawan</h3><label>Email karyawan</label><input id="stE" type="email"><button id="stB" type="button">TAMBAH KARYAWAN</button><div id="stD"></div>';
$("hP").appendChild(box);
async function muatStaf(){
var d=$("stD");
var r=await db.from("staff").select("id,email").eq("business_id",BID).order("created_at",{ascending:false});
if(r.error){msg("Karyawan belum terbaca: "+r.error.message);return;}
d.textContent="";
if(!r.data.length){d.textContent="Belum ada karyawan.";return;}
r.data.forEach(function(x){
var q=document.createElement("div");q.className="item";
var t=document.createElement("div");t.textContent=x.email;
var b=document.createElement("button");
b.type="button";b.textContent="Hapus";
b.style.width="auto";b.style.margin="8px 0 0 0";b.style.padding="6px 14px";
b.onclick=async function(){
if(!confirm("Hapus akses "+x.email+"?")){return;}
var u=await db.from("staff").delete().eq("id",x.id);
if(u.error){msg("Gagal hapus karyawan: "+u.error.message);return;}
msg("Akses karyawan dihapus.",true);
await muatStaf();
};
q.appendChild(t);q.appendChild(b);d.appendChild(q);
});
}
$("stB").onclick=async function(){
var e=$("stE").value.trim().toLowerCase();
if(!e||e.indexOf("@")<1){msg("Isi email karyawan dengan benar.");return;}
var r=await db.from("staff").insert({business_id:BID,email:e});
if(r.error){
if(r.error.code==="23505"){msg("Email ini sudah terdaftar sebagai karyawan.");}
else{msg("Gagal tambah karyawan: "+r.error.message);}
return;
}
$("stE").value="";
msg("Karyawan ditambahkan. Minta dia mendaftar dengan email itu.",true);
await muatStaf();
};
var t=setInterval(function(){if(BID){clearInterval(t);muatStaf();}},500);
})();
