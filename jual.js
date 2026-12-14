(function(){
var KER={},PR=[],dipulih=false;
function $(i){return document.getElementById(i);}
var box=document.createElement("div");
box.innerHTML='<h3>Jual</h3><div id="jsBarang">Buka kasir dulu.</div><h3>Keranjang</h3><div id="jsKer">Kosong.</div><div id="jsTotal" style="font-size:20px;font-weight:bold;margin-top:12px">Total: Rp 0</div><label>Uang dari pembeli (angka)</label><input id="jsUang" type="number" inputmode="numeric"><button id="jsBayar" type="button">SIMPAN PENJUALAN</button>';
$("slotKasir").appendChild(box);
function simpan(){
try{localStorage.setItem("kada_ker_"+BID,JSON.stringify(KER));}catch(e){}
}
function pulihkan(){
if(dipulih){return;}
dipulih=true;
try{
var s=localStorage.getItem("kada_ker_"+BID);
if(!s){return;}
var o=JSON.parse(s),ada=false;
PR.forEach(function(x){
var n=parseInt(o[x.id]);
if(n>0){
var m=Math.min(n,x.stock_quantity);
if(m>0){KER[x.id]=m;ada=true;}
}
});
if(ada){gambarKer();ingat("Keranjang sebelumnya sudah dipulihkan.");}
}catch(e){}
}
function total(){
var t=0;
PR.forEach(function(x){if(KER[x.id]){t+=KER[x.id]*x.selling_price;}});
return t;
}
function gambarKer(){
var d=$("jsKer");d.textContent="";
var ada=false;
PR.forEach(function(x){
var n=KER[x.id];if(!n){return;}
ada=true;
var q=document.createElement("div");q.className="item";
q.textContent=x.item_name+" x "+n+" = Rp "+(n*x.selling_price)+" ";
var b=document.createElement("button");b.type="button";b.className="abu";b.style.width="auto";b.style.margin="0 0 0 8px";b.style.padding="6px 12px";b.textContent="-";
b.onclick=function(){KER[x.id]--;if(KER[x.id]<=0){delete KER[x.id];}gambarKer();};
q.appendChild(b);d.appendChild(q);
});
if(!ada){d.textContent="Kosong.";}
$("jsTotal").textContent="Total: Rp "+total();
simpan();
}
async function muatBarang(){
var r=await db.from("products").select("id,item_name,selling_price,stock_quantity,unit_name,min_stock").eq("business_id",BID).eq("is_active",true).order("created_at",{ascending:false});
if(r.error){msg("Barang belum terbaca: "+r.error.message);return;}
PR=r.data;
var d=$("jsBarang");d.textContent="";
if(!PR.length){d.textContent="Belum ada produk.";return;}
PR.forEach(function(x){
var sat=x.unit_name||"pcs";
var tipis=x.stock_quantity<=x.min_stock;
var q=document.createElement("div");q.className="item";
q.textContent=x.item_name+" - Rp "+x.selling_price+" (stok "+x.stock_quantity+" "+sat+")"+(tipis?" - HAMPIR HABIS":"")+" ";
if(tipis){q.style.color="#991b1b";q.style.fontWeight="bold";}
var b=document.createElement("button");b.type="button";b.style.width="auto";b.style.margin="0 0 0 8px";b.style.padding="6px 12px";b.textContent="+";
if(x.stock_quantity<=0){b.disabled=true;b.className="abu";b.textContent="Habis";}
b.onclick=function(){
if((KER[x.id]||0)>=x.stock_quantity){ingat("Stok "+x.item_name+" tidak cukup. Kabari pemilik ya.");return;}
KER[x.id]=(KER[x.id]||0)+1;gambarKer();
ingat(kataHari(["Sudah sebut ulang pesanannya ke pembeli?","Coba cek lagi pesanannya ya, biar tidak keliru.","Ulangi pesanan ke pembeli, supaya sama-sama yakin.","Pelan-pelan saja, pastikan pesanannya sudah benar."]));
};
q.appendChild(b);d.appendChild(q);
});
pulihkan();
}
$("jsBayar").onclick=async function(){
if(!window.SID){msg("Buka kasir dulu.");return;}
var tot=total();
if(tot<=0){msg("Keranjang masih kosong.");return;}
var uang=parseInt($("jsUang").value);
if(isNaN(uang)||uang<tot){msg("Isi uang dari pembeli, minimal sama dengan total Rp "+tot+".");return;}
await tanya("Sebutkan ulang pesanan ke pembeli, lalu sebutkan jumlah uang dari pembeli: Rp "+uang+".","Sudah disebutkan");
var kembali=uang-tot;
await tanya("Cek uangnya dulu ya. Total Rp "+tot+", uang pembeli Rp "+uang+". Uang kembaliannya Rp "+kembali+".","Uang sudah dicek");
var baris=[],ringkas=[];
PR.forEach(function(x){
var n=KER[x.id];if(!n){return;}
baris.push({product_id:x.id,item_name_snapshot:x.item_name,unit_name_snapshot:x.unit_name||"pcs",quantity:n,unit_price:x.selling_price,line_total:n*x.selling_price});
ringkas.push({nama:x.item_name,qty:n,harga:x.selling_price,sat:x.unit_name||"pcs"});
});
var nomor="S"+Date.now();
var u=await db.auth.getUser();
var s=await db.from("sales").insert({business_id:BID,register_session_id:window.SID,cashier_user_id:u.data.user.id,receipt_number:nomor,status:"completed",subtotal:tot,total_amount:tot}).select("id").single();
if(s.error){msg("Gagal simpan penjualan: "+s.error.message);return;}
baris.forEach(function(b){b.sale_id=s.data.id;});
var i=await db.from("sale_items").insert(baris);
if(i.error){msg("Penjualan tersimpan, tapi isinya gagal: "+i.error.message);return;}
KER={};$("jsUang").value="";gambarKer();
msg("Penjualan tersimpan. Total Rp "+tot+", kembalian Rp "+kembali,true);
if(window.struk){window.struk({nomor:nomor,item:ringkas,total:tot,uang:uang,kembali:kembal
