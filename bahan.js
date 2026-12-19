(function(){
function $(i){return document.getElementById(i);}
function angka(v){return parseFloat(String(v).replace(",","."));}
var box=null;
function field(p,t,id,cat){
var l=document.createElement("label");l.textContent=t;
var i=document.createElement("input");i.id=id;i.type="text";
p.appendChild(l);p.appendChild(i);
if(cat){var s=document.createElement("div");s.style.cssText="font-size:12px;color:#6b7280;margin-top:3px";s.textContent=cat;p.appendChild(s);}
return i;
}
function tombol(teks,abu){
var b=document.createElement("button");
b.type="button";b.textContent=teks;
if(abu){b.className="abu";}
b.style.cssText="width:auto;margin:8px 8px 0 0;padding:6px 14px";
return b;
}
async function muat(){
var d=$("bhDaftar");
var r=await db.from("bahan_baku").select("id,nama,satuan,stok").eq("business_id",BID).eq("aktif",true).order("nama");
if(r.error){d.textContent="Belum terbaca: "+r.error.message;return;}
d.textContent="";
if(!r.data.length){d.textContent="Belum ada bahan baku.";return;}
r.data.forEach(function(x){
var q=document.createElement("div");q.className="item";
var t=document.createElement("div");
t.textContent=x.nama+" - stok "+Number(x.stok)+" "+x.satuan;
var bu=tombol("Ubah stok",true);
bu.onclick=async function(){
var s=prompt("Stok "+x.nama+" (boleh pecahan, contoh 0,5):",Number(x.stok));
if(s===null){return;}
s=angka(s);
if(isNaN(s)||s<0){msg("Isi angka dengan benar.");return;}
var u=await db.from("bahan_baku").update({stok:s}).eq("id",x.id);
if(u.error){msg("Gagal ubah: "+u.error.message);return;}
msg("Stok diubah.",true);muat();
};
var bh=tombol("Hapus",false);
bh.onclick=async function(){
if(!confirm("Hapus bahan "+x.nama+"?")){return;}
var u=await db.from("bahan_baku").update({aktif:false}).eq("id",x.id);
if(u.error){msg("Gagal hapus: "+u.error.message);return;}
msg("Bahan dihapus.",true);muat();
};
q.appendChild(t);q.appendChild(bu);q.appendChild(bh);d.appendChild(q);
});
}
async function tambah(){
var nm=$("bhNama").value.trim(),sat=$("bhSat").value.trim(),st=angka($("bhStok").value);
if(!nm||!sat){msg("Isi nama bahan dan satuan.");return;}
if(isNaN(st)){st=0;}
$("bhTambah").disabled=true;
var r=await db.from("bahan_baku").insert({business_id:BID,nama:nm,satuan:sat,stok:st});
$("bhTambah").disabled=false;
if(r.error){msg("Gagal simpan: "+r.error.message);return;}
$("bhNama").value="";$("bhSat").value="";$("bhStok").value="";
msg("Bahan baku tersimpan.",true);muat();
}
function buat(){
box=document.createElement("div");
box.style.cssText="margin-top:24px;padding-top:12px;border-top:2px solid #e5e7eb";
var h=document.createElement("h3");h.textContent="Bahan baku";box.appendChild(h);
field(box,"Nama bahan","bhNama","Contoh: Bebek, Beras, Gula.");
field(box,"Satuan","bhSat","Contoh: ekor, kg, pcs, pack.");
field(box,"Stok awal","bhStok","Isi sekali saja. Boleh pecahan, contoh 0,5.");
var bt=document.createElement("button");bt.type="button";bt.id="bhTambah";bt.textContent="TAMBAH BAHAN";
bt.onclick=tambah;box.appendChild(bt);
var dh=document.createElement("h4");dh.textContent="Daftar bahan baku";box.appendChild(dh);
var dd=document.createElement("div");dd.id="bhDaftar";box.appendChild(dd);
$("hP").appendChild(box);
muat();
}
var t=setInterval(function(){if(BID&&$("hP")&&$("nP")){clearInterval(t);if($("nP").style.display!=="none"){buat();}}},600);
})();
