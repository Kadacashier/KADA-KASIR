(function(){
function $(i){return document.getElementById(i);}
function angka(v){return parseFloat(String(v).replace(",","."));}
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
var r=await db.from("products").select("id,item_name,selling_price,stock_quantity,unit_name,min_stock,category_name").eq("business_id",BID).eq("is_active",true).order("created_at",{ascending:false});
if(r.error){msg("Produk belum terbaca: "+r.error.message);return;}
d.textContent="";
if(!r.data.length){d.textContent="Belum ada produk.";return;}
r.data.forEach(function(x){
var sat=x.unit_name||"pcs";
var kat=x.category_name||"Lainnya";
var q=document.createElement("div");q.className="item";
var t=document.createElement("div");
var tipis=Number(x.stock_quantity)<=Number(x.min_stock);
t.textContent="["+kat+"] "+x.item_name+" - Rp "+x.selling_price+" - stok "+Number(x.stock_quantity)+" "+sat+" (batas "+x.min_stock+")"+(tipis?" - STOK HAMPIR HABIS":"");
if(tipis){t.style.color="#991b1b";t.style.fontWeight="bold";}
var bu=tombol("Ubah",true);
bu.onclick=async function(){
var n=prompt("Nama menu:",x.item_name);if(n===null){return;}
var k=prompt("Kategori (contoh: Bebek, Ayam, Minuman, Pelengkap):",x.category_name||"");if(k===null){return;}
var h=prompt("Harga jual (angka):",x.selling_price);if(h===null){return;}
var s=prompt("Stok awal (boleh pecahan, contoh 0,5):",Number(x.stock_quantity));if(s===null){return;}
var st=prompt("Satuan (pcs, gram, pack, gelas, botol):",sat);if(st===null){return;}
var m=prompt("Batas minimum stok (angka):",x.min_stock);if(m===null){return;}
n=n.trim();k=k.trim();st=st.trim();h=parseInt(h);s=angka(s);m=angka(m);
if(!n||!st||isNaN(h)||isNaN(s)||isNaN(m)){msg("Isi semua dengan benar.");return;}
var u=await db.from("products").update({item_name:n,category_name:k||null,selling_price:h,stock_quantity:s,unit_name:st,min_stock:m}).eq("id",x.id);
if(u.error){msg("Gagal ubah produk: "+u.error.message);return;}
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
q.appendChild(t);q.appendChild(bu);q.appendChild(bh);d.appendChild(q);
});
};
})();
