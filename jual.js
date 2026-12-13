(function(){
var KER={},PR=[];
function $(i){return document.getElementById(i);}
var box=document.createElement("div");
box.innerHTML='<h3>Jual</h3><div id="jsBarang">Buka kasir dulu.</div><h3>Keranjang</h3><div id="jsKer">Kosong.</div><div id="jsTotal" style="font-size:20px;font-weight:bold;margin-top:12px">Total: Rp 0</div><button id="jsBayar" type="button">SIMPAN PENJUALAN</button>';
var dash=$("dash");
dash.insertBefore(box,$("bK"));
function gambarKer(){
var d=$("jsKer");d.textContent="";
var tot=0,ada=false;
PR.forEach(function(x){
var n=KER[x.id];if(!n){return;}
ada=true;tot+=n*x.selling_price;
var q=document.createElement("div");q.className="item";
q.textContent=x.item_name+" x "+n+" = Rp "+(n*x.selling_price)+" ";
var b=document.createElement("button");b.type="button";b.className="abu";b.style.width="auto";b.style.margin="0 0 0 8px";b.style.padding="6px 12px";b.textContent="-";
b.onclick=function(){KER[x.id]--;if(KER[x.id]<=0){delete KER[x.id];}gambarKer();};
q.appendChild(b);d.appendChild(q);
});
if(!ada){d.textContent="Kosong.";}
$("jsTotal").textContent="Total: Rp "+tot;
}
async function muatBarang(){
var r=await db.from("products").select("id,item_name,selling_price,stock_quantity").eq("business_id",BID).eq("is_active",true).order("created_at",{ascending:false});
if(r.error){msg("Barang belum terbaca: "+r.error.message);return;}
PR=r.data;
var d=$("jsBarang");d.textContent="";
if(!PR.length){d.textContent="Belum ada produk.";return;}
PR.forEach(function(x){
var q=document.createElement("div");q.className="item";
q.textContent=x.item_name+" - Rp "+x.selling_price+" ";
var b=document.createElement("button");b.type="button";b.style.width="auto";b.style.margin="0 0 0 8px";b.style.padding="6px 12px";b.textContent="+";
b.onclick=function(){KER[x.id]=(KER[x.id]||0)+1;gambarKer();};
q.appendChild(b);d.appendChild(q);
});
}
$("jsBayar").onclick=async function(){
if(!window.SID){msg("Buka kasir dulu.");return;}
var baris=[],tot=0;
PR.forEach(function(x){
var n=KER[x.id];if(!n){return;}
var lt=n*x.selling_price;tot+=lt;
baris.push({product_id:x.id,item_name_snapshot:x.item_name,unit_name_snapshot:"pcs",quantity:n,unit_price:x.selling_price,line_total:lt});
});
if(!baris.length){msg("Keranjang masih kosong.");return;}
var u=await db.auth.getUser();
var s=await db.from("sales").insert({business_id:BID,register_session_id:window.SID,cashier_user_id:u.data.user.id,receipt_number:"S"+Date.now(),status:"completed",subtotal:tot,total_amount:tot}).select("id").single();
if(s.error){msg("Gagal simpan penjualan: "+s.error.message);return;}
baris.forEach(function(b){b.sale_id=s.data.id;});
var i=await db.from("sale_items").insert(baris);
if(i.error){msg("Penjualan tersimpan, tapi isinya gagal: "+i.error.message);return;}
KER={};gambarKer();
msg("Penjualan tersimpan. Total Rp "+tot,true);
};
var t=setInterval(function(){if(window.BID||typeof BID!=="undefined"&&BID){clearInterval(t);muatBarang();}},500);
})();
