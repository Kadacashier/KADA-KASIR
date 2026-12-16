(function(){
function $(i){return document.getElementById(i);}
function n(v){var x=parseFloat(String(v).replace(",","."));return isNaN(x)?0:x;}
function rp(v){return "Rp "+Number(v).toLocaleString("id-ID");}
var sc=document.createElement("script");sc.src="ttd.js";document.body.appendChild(sc);
var ov=document.createElement("div");
ov.style.cssText="position:fixed;top:0;left:0;right:0;bottom:0;background:#fff;display:none;z-index:13;overflow:auto;padding:16px";
ov.innerHTML='<div style="max-width:420px;margin:0 auto"><h3>Closing kasir</h3><div id="clIsi"></div><button id="clOk" type="button">SIMPAN CLOSING</button><button class="abu" id="clBatal" type="button">BATAL</button></div>';
document.body.appendChild(ov);
var rows=[];
function judul(p,t){var h=document.createElement("h4");h.textContent=t;p.appendChild(h);}
function field(p,t,id){var l=document.createElement("label");l.textContent=t;var i=document.createElement("input");i.id=id;i.type="text";i.setAttribute("inputmode","decimal");p.appendChild(l);p.appendChild(i);}
function baris(p,t,w,b){var q=document.createElement("div");q.className="item";q.textContent=t;if(w){q.style.color=w;}if(b){q.style.fontWeight="bold";}p.appendChild(q);}
async function buka(){
var p=await db.from("products").select("id,item_name,stock_quantity,unit_name").eq("business_id",BID).eq("is_active",true).order("item_name");
if(p.error){msg("Produk belum terbaca: "+p.error.message);return;}
rows=p.data;
var d=$("clIsi");d.textContent="";
judul(d,"1. Tambahan pusat (kosongkan kalau tidak ada)");
rows.forEach(function(x,k){field(d,x.item_name+" ("+(x.unit_name||"pcs")+")","clA"+k);});
judul(d,"2. Hitung stok fisik (isi 0 kalau habis)");
rows.forEach(function(x,k){field(d,x.item_name+" ("+(x.unit_name||"pcs")+")","clS"+k);});
judul(d,"3. Pembayaran lain dan belanja (Rp, kosongkan kalau tidak ada)");
field(d,"QRIS","clQ");field(d,"Transfer / Debit","clT");field(d,"GrabFood","clG");field(d,"GoFood","clF");field(d,"Belanja","clB");
judul(d,"4. Hitung uang di laci");
field(d,"Total uang kasir","clU");
$("clOk").textContent="SIMPAN CLOSING";$("clOk").onclick=simpan;$("clBatal").style.display="";
ov.style.display="block";
}
async function simpan(){
var sid=window.SID;
for(var k=0;k<rows.length;k++){if($("clS"+k).value.trim()===""){alert("Isi stok fisik "+rows[k].item_name+" (isi 0 kalau habis).");return;}}
if($("clU").value.trim()===""){alert("Isi total uang kasir.");return;}
var tt=window.ttdAmbil?window.ttdAmbil():{k:null,s:null,nama:""};
if(!tt.k){alert("Kasir belum tanda tangan.");return;}
if(!tt.nama){alert("Isi nama staf pemeriksa.");return;}
if(!tt.s){alert("Staf pemeriksa belum tanda tangan.");return;}
if(!confirm("Simpan closing dan tutup kasir?")){return;}
$("clOk").disabled=true;
var s=await db.from("sales").select("id,total_amount").eq("register_session_id",sid).eq("status","completed");
if(s.error){alert("Gagal: "+s.error.message);$("clOk").disabled=false;return;}
var tot=0,ids=[],sold={};
s.data.forEach(function(x){tot+=Number(x.total_amount);ids.push(x.id);});
if(ids.length){
var it=await db.from("sale_items").select("product_id,quantity").in("sale_id",ids);
if(it.error){alert("Gagal: "+it.error.message);$("clOk").disabled=false;return;}
it.data.forEach(function(x){sold[x.product_id]=(sold[x.product_id]||0)+Number(x.quantity);});
}
var rs=await db.from("register_sessions").select("opening_cash").eq("id",sid).single();
var modal=rs.data?Number(rs.data.opening_cash):0;
var qr=n($("clQ").value),tf=n($("clT").value),gr=n($("clG").value),gf=n($("clF").value),bl=n($("clB").value),un=n($("clU").value);
var omset2=tot+gr+gf;
var tunai=tot-qr-tf;
var dariTunai=Math.min(bl,Math.max(tunai,0));
var dariRek=bl-dariTunai;
var sisa=Math.max(tunai,0)-dariTunai;
var pend=un-modal;
var sel=pend-sisa;
var nm=await db.rpc("nama_karyawan");
var kasir=nm.data;
if(!kasir){var us=await db.auth.getUser();kasir=(us.data.user.user_metadata||{}).owner_name||"Pemilik";}
var r=await db.from("closing_reports").insert({business_id:BID,register_session_id:sid,cashier_name:kasir,total_sales:tot,qris:qr,grabfood:gr,gofood:gf,transfer:tf,belanja:bl,cash_counted:un,sig_kasir:tt.k,sig_staf:tt.s,staf_nama:tt.nama}).select("id").single();
if(r.error){alert("Gagal simpan laporan: "+r.error.message);$("clOk").disabled=false;return;}
var items=rows.map(function(x,k){var ad=n($("clA"+k).value),ph=n($("clS"+k).value),sd=sold[x.id]||0,ex=Number(x.stock_quantity)+ad;return {report_id:r.data.id,product_id:x.id,item_name:x.item_name,opening:Number(x.stock_quantity)+sd,added:ad,sold:sd,expected:ex,physical:ph,diff:ph-ex};});
var ii=await db.from("closing_items").insert(items);
if(ii.error){alert("Gagal simpan rincian: "+ii.error.message);$("clOk").disabled=false;return;}
var gagal=0;
for(var j=0;j<items.length;j++){
var st=await db.rpc("set_stok",{pid:items[j].product_id,qty:items[j].physical});
if(st.error||!st.data){gagal++;}
}
var c=await db.from("register_sessions").update({status:"closed",closed_at:new Date().toISOString()}).eq("id",sid);
if(c.error){alert("Laporan tersimpan, tapi kasir gagal ditutup: "+c.error.message);}
var d=$("clIsi");d.textContent="";
judul(d,"Hasil closing - kasir: "+kasir);
baris(d,"Modal kasir: "+rp(modal));
baris(d,"Total omset: "+rp(tot),null,true);
baris(d,"Total omset + Grab + GoFood: "+rp(omset2));
baris(d,"Pendapatan tunai: "+rp(tunai));
baris(d,"Belanja: "+rp(bl)+" (tunai "+rp(dariTunai)+", QRIS/Transfer "+rp(dariRek)+")");
baris(d,"Sisa tunai: "+rp(sisa),null,true);
baris(d,"Total uang kasir: "+rp(un));
baris(d,"Total pendapatan kasir: "+rp(pend));
baris(d,"Selisih uang: "+(sel>0?"+":"")+rp(sel),sel<0?"#991b1b":(sel>0?"#166534":null),true);
judul(d,"Selisih stok");
items.forEach(function(x){
var w=x.diff<0?"#991b1b":(x.diff>0?"#166534":null);
baris(d,x.item_name+": sistem "+x.expected+" (tambahan "+x.added+"), fisik "+x.physical+", selisih "+(x.diff>0?"+":"")+x.diff,w,x.diff!==0);
});
baris(d,gagal?("Stok gagal disesuaikan untuk "+gagal+" barang."):"Stok di aplikasi sudah disesuaikan dengan stok fisik.",gagal?"#991b1b":"#166534",true);
$("clBatal").style.display="none";
$("clOk").textContent="SELESAI";$("clOk").disabled=false;
$("clOk").onclick=function(){location.reload();};
}
$("ksBtnTutup").onclick=function(){if(window.SID){buka();}};
$("clBatal").onclick=function(){ov.style.display="none";};
})();
