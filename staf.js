(function(){
function $(i){return document.getElementById(i);}
var box=document.createElement("div");
box.innerHTML='<h3>Karyawan</h3><label>Nama karyawan</label><input id="stN"><label>Email karyawan</label><input id="stE" type="email"><button id="stB" type="button">TAMBAH KARYAWAN</button><div id="stD"></div>';
$("hP").appendChild(box);
function tombol(teks,abu){
var b=document.createElement("button");
b.type="button";b.textContent=teks;
if(abu){b.className="abu";}
b.style.width="auto";b.style.margin="8px 8px 0 0";b.style.padding="6px 14px";
return b;
}
async function muatStaf(){
var d=$("stD");
var r=await db.from("staff").select("id,email,nama").eq("business_id",BID).order("created_at",{ascending:false});
if(r.error){msg("Karyawan belum terbaca: "+r.error.message);return;}
d.textContent="";
if(!r.data.length){d.textContent="Belum ada karyawan.";return;}
r.data.forEach(function(x){
var q=document.createElement("div");q.className="item";
var t=document.createElement("div");
t.textContent=(x.nama||"(belum ada nama)")+" - "+x.email;
var bu=tombol("Ubah nama",true);
bu.onclick=async function(){
var n=prompt("Nama karyawan:",x.nama||"");
if(n===null){return;}
n=n.trim();
if(!n){msg("Nama tidak boleh kosong.");return;}
var u=await db.from("staff").update({nama:n}).eq("id",x.id);
if(u.error){msg("Gagal ubah nama: "+u.error.message);return;}
msg("Nama karyawan diubah.",true);
await muatStaf();
};
var bh=tombol("Hapus",false);
bh.onclick=async function(){
if(!confirm("Hapus akses "+(x.nama||x.email)+"?")){return;}
var u=await db.from("staff").delete().eq("id",x.id);
if(u.error){msg("Gagal hapus karyawan: "+u.error.message);return;}
msg("Akses karyawan dihapus.",true);
await muatStaf();
};
q.appendChild(t);q.appendChild(bu);q.appendChild(bh);d.appendChild(q);
});
}
$("stB").onclick=async function(){
var n=$("stN").value.trim();
var e=$("stE").value.trim().toLowerCase();
if(!n){msg("Isi nama karyawan.");return;}
if(!e||e.indexOf("@")<1){msg("Isi email karyawan dengan benar.");return;}
var r=await db.from("staff").insert({business_id:BID,email:e,nama:n});
if(r.error){
if(r.error.code==="23505"){msg("Email ini sudah terdaftar sebagai karyawan.");}
else{msg("Gagal tambah karyawan: "+r.error.message);}
return;
}
$("stN").value="";$("stE").value="";
msg("Karyawan ditambahkan. Minta dia mendaftar dengan email itu.",true);
await muatStaf();
};
var KATA=["Tetap ramah pada setiap pelanggan ya, ","Senyum itu murah tapi berharga, ","Pelan-pelan dan teliti, pasti lancar, ","Terima kasih sudah bekerja sungguh-sungguh, ","Fokus dan ramah, pelanggan pasti senang, "];
async function sapa(){
var r=await db.rpc("nama_karyawan");
if(r.error||!r.data){return;}
var nama=r.data;
$("dO").textContent="Selamat bekerja, "+nama;
var cat=document.createElement("div");
cat.style.cssText="font-size:13px;color:#78350f;margin:-8px 0 12px";
$("dO").parentNode.insertBefore(cat,$("dO").nextSibling);
function ganti(){
var i=Math.floor(Date.now()/300000)%KATA.length;
cat.textContent=KATA[i]+nama+".";
}
ganti();
setInterval(ganti,30000);
}
var t=setInterval(function(){if(BID){clearInterval(t);muatStaf();sapa();}},500);
})();
