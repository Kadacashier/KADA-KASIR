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
var r=await db.from("products").select("id,item_name,selling_price,stock_quantity").eq("business_id",BID).eq("is_active",true).order("created_at",{ascending:false});
if(r.error){msg("Produk belum terbaca: "+r.error.message);return;}
d.textContent="";
if(!r.data.length){d.textContent="Belum ada produk.";return;}
r.data.forEach(function(x){
var q=document.createElement("div");q.className="item";
var t=document.createElement("div");
t.textContent=x.item_name+" - Rp "+x.selling_price+" - stok "+x.stock_quantity;
var bu=tombol("Ubah",true);
bu.onclick=async function(){
var n=prompt("Nama barang:",x.item_name);if(n===null){return;}
var h=prompt("Harga jual (angka):",x.selling_price);if(h===null){return;}
var s=prompt("Stok (angka):",x.stock_quantity);if(s===null){return;}
n=n.trim();h=parseInt(h);s=parseInt(s);
if(!n||isNaN(h)||isNaN(s)){msg("Isi nama, harga, dan stok dengan benar.");return;}
var u=await db.from("products").update({item_name:n,selling_price:h,stock_quantity:s}).eq("id",x.id);
if(u.error){msg("Gagal ubah produk: "+u.error.message);return;}
msg("Produk diubah. Muat ulang halaman supaya daftar di Kasir ikut berubah.",true);
await window.muat();
};
var bh=tombol("Hapus",false);
bh.onclick=async function(){
if(!confirm("Hapus "+x.item_name+"?")){return;}
var u=await db.from("products").update({is_active:false}).eq("id",x.id);
if(u.error){msg("Gagal hapus produk: "+u.error.message);return;}
msg("Produk dihapus. Muat ulang halaman supaya daftar di Kasir ikut berubah.",true);
await window.muat();
};
q.appendChild(t);q.appendChild(bu);q.appendChild(bh);d.appendChild(q);
});
};
})();
