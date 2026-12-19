(function(){
function $(i){return document.getElementById(i);}
function tombol(teks,abu){
var b=document.createElement("button");
b.type="button";
b.textContent=teks;
if(abu){b.className="abu";}
b.style.width="auto";
b.style.margin="8px 8px 0 0";
b.style.padding="6px 14px";
return b;
}
window.muat=async function(){
var d=$("daftar");
var r=await db.from("products").select("id,item_name,selling_price,category_name,tampil").eq("business_id",BID).eq("is_active",true).order("created_at",{ascending:false});
if(r.error){msg("Produk belum terbaca: "+r.error.message);return;}
d.textContent="";
if(!r.data.length){d.textContent="Belum ada produk.";return;}
r.data.forEach(function(x){
var kat=x.category_name||"Lainnya";
var q=document.createElement("div");q.className="item";
var t=document.createElement("div");
t.textContent="["+kat+"] "+x.item_name+" - Rp "+x.selling_price;
var lb=document.createElement("label");
lb.style.cssText="display:flex;align-items:center;gap:8px;margin:8px 0 0 0;font-weight:normal";
var c=document.createElement("input");
c.type="checkbox";c.checked=x.tampil!==false;
c.style.cssText="width:22px;height:22px;margin:0";
var s=document.createElement("span");s.textContent="Tampilkan di kasir";
lb.appendChild(c);lb.appendChild(s);
c.onchange=async function(){
var u=await db.from("products").update({tampil:c.checked}).eq("id",x.id);
if(u.error){msg("Gagal menyimpan: "+u.error.message);c.checked=!c.checked;return;}
msg(c.checked?"Menu ditampilkan di kasir.":"Menu disembunyikan dari kasir.",true);
};
var bu=tombol("Ubah",true);
bu.onclick=async function(){
var n=prompt("Nama menu:",x.item_name);if(n===null){return;}
var h=prompt("Harga jual (angka):",x.selling_price);if(h===null){return;}
n=n.trim();h=parseInt(String(h).replace(/\D/g,""));
if(!n||isNaN(h)){msg("Isi nama dan harga dengan benar.");return;}
var u=await db.from("products").update({item_name:n,selling_price:h}).eq("id",x.id);
if(u.error){msg("Gagal ubah menu: "+u.error.message);return;}
msg("Menu diubah. Muat ulang halaman supaya daftar di Kasir ikut berubah.",true);
await window.muat();
};
var bh=tombol("Hapus",false);
bh.onclick=async function(){
if(!confirm("Hapus "+x.item_name+"?")){return;}
var u=await db.from("products").update({is_active:false}).eq("id",x.id);
if(u.error){msg("Gagal hapus produk: "+u.error.message);return;}
msg("Menu dihapus. Muat ulang halaman supaya daftar di Kasir ikut berubah.",true);
await window.muat();
};
q.appendChild(t);q.appendChild(lb);q.appendChild(bu);q.appendChild(bh);d.appendChild(q);
});
};
})();
