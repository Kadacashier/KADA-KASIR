(function(){
function $(i){return document.getElementById(i);}
function rp(v){return "Rp "+Number(v).toLocaleString("id-ID");}
var kind="pokok",box=null;
function field(p,t,id,tipe,cat){
var l=document.createElement("label");l.textContent=t;
var i=document.createElement("input");i.id=id;i.type=tipe||"text";
p.appendChild(l);p.appendChild(i);
if(cat){var s=document.createElement("div");s.style.cssText="font-size:12px;color:#6b7280;margin-top:3px";s.textContent=cat;p.appendChild(s);}
return i;
}
function gambarJenis(){
$("bjPokok").className=kind==="pokok"?"":"abu";
$("bjPasar").className=kind==="pasar"?"":"abu";
$("bjHargaWrap").style.display=kind==="pasar"?"":"none";
}
async function muatDaftar(){
var d=$("bjDaftar");
if(!window.SID){d.textContent="Buka kasir dulu.";return;}
var r=await db.from("expenses").select("id,kind,category,item_name,unit_name,qty,price,total").eq("register_session_id",window.SID).order("created_at",{ascending:false});
if(r.error){d.textContent="Belum terbaca: "+r.error.message;return;}
d.textContent="";
if(!r.data.length){d.textContent="Belum ada belanja.";return;}
r.data.forEach(function(x){
var q=document.createElement("div");q.className="item";
var t=document.createElement("div");
var h=x.kind==="pasar"?(" - "+rp(x.total||0)):"";
t.textContent=(x.kind==="pasar"?"[Pasar] ":"[Pokok] ")+(x.category?x.category+": ":"")+x.item_name+" - "+Number(x.qty)+" "+(x.unit_name||"")+h;
var b=document.createElement("button");
b.type="button";b.className="abu";b.textContent="Hapus";
b.style.cssText="width:auto;margin:6px 0 0 0;padding:6px 14px";
b.onclick=async function(){
if(!confirm("Hapus "+x.item_name+"?")){return;}
var u=await db.from("expenses").delete().eq("id",x.id);
if(u.error){msg("Hanya pemilik yang bisa menghapus. Minta pemilik jika ada salah ketik.");return;}
muatDaftar();
};
q.appendChild(t);q.appendChild(b);d.appendChild(q);
});
}
async function tambah(){
if(!window.SID){msg("Buka kasir dulu.");return;}
var cat=$("bjKat").value.trim(),nm=$("bjNama").value.trim(),sat=$("bjSat").value.trim();
var qty=parseFloat(String($("bjQty").value).replace(",","."));
if(!nm||!sat||isNaN(qty)||qty<=0){msg("Isi nama barang, satuan, dan banyaknya.");return;}
var harga=null,total=null;
if(kind==="pasar"){
harga=parseFloat($("bjHarga").value);
if(isNaN(harga)||harga<0){msg("Belanja pasar wajib diisi harga.");return;}
total=harga*qty;
}
var nk=await db.rpc("nama_karyawan");
var kasir=nk.data;
if(!kasir){var u=await db.auth.getUser();kasir=(u.data.user.user_metadata||{}).owner_name||"Pemilik";}
$("bjTambah").disabled=true;
var r=await db.from("expenses").insert({business_id:BID,register_session_id:window.SID,kind:kind,category:cat||null,item_name:nm,unit_name:sat,qty:qty,price:harga,total:total,cashier_name:kasir});
$("bjTambah").disabled=false;
if(r.error){msg("Gagal simpan: "+r.error.message);return;}
$("bjNama").value="";$("bjQty").value="";$("bjHarga").value="";
msg("Tersimpan.",true);
muatDaftar();
}
function buat(){
var tutup=$("ksBtnTutup");
box=document.createElement("div");
var h=document.createElement("h3");h.textContent="Belanja dan tambahan bahan";box.appendChild(h);
var bar=document.createElement("div");bar.style.cssText="display:flex;gap:6px";
var b1=document.createElement("button");b1.type="button";b1.id="bjPokok";b1.textContent="Bahan pokok";b1.style.margin="0";
var b2=document.createElement("button");b2.type="button";b2.id="bjPasar";b2.textContent="Belanja pasar";b2.style.margin="0";
b1.onclick=function(){kind="pokok";gambarJenis();};
b2.onclick=function(){kind="pasar";gambarJenis();};
bar.appendChild(b1);bar.appendChild(b2);box.appendChild(bar);
var n=document.createElement("div");n.style.cssText="font-size:12px;color:#6b7280;margin-top:4px";
n.textContent="Bahan pokok: tambahan dari pusat, tanpa harga. Belanja pasar: barang yang dibeli pakai uang, wajib isi harga.";
box.appendChild(n);
field(box,"Kategori","bjKat","text","Contoh: Bebek, Bumbu, Kebersihan.");
field(box,"Nama barang","bjNama","text");
field(box,"Jenis satuan","bjSat","text","Contoh: ekor, kg, pcs, liter.");
var q=field(box,"Banyaknya","bjQty","text","Boleh pecahan, contoh 0,5.");
q.setAttribute("inputmode","decimal");
var hw=document.createElement("div");hw.id="bjHargaWrap";
var hi=field(hw,"Harga satuan (Rp)","bjHarga","text","Harga per satuan. Total dihitung otomatis.");
hi.setAttribute("inputmode","numeric");
box.appendChild(hw);
var bt=document.createElement("button");bt.type="button";bt.id="bjTambah";bt.textContent="TAMBAH";
bt.onclick=tambah;box.appendChild(bt);
var dh=document.createElement("h4");dh.textContent="Daftar hari ini";box.appendChild(dh);
var dd=document.createElement("div");dd.id="bjDaftar";box.appendChild(dd);
tutup.parentNode.insertBefore(box,tutup);
gambarJenis();
muatDaftar();
setInterval(muatDaftar,15000);
}
var t=setInterval(function(){if(BID&&$("ksBtnTutup")){clearInterval(t);buat();}},500);
})();
