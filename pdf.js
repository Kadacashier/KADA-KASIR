(function(){
function $(i){return document.getElementById(i);}
function rp(v){return "Rp "+Number(v).toLocaleString("id-ID");}
function tgl(s){return new Date(s).toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"});}
var ov=document.createElement("div");
ov.style.cssText="position:fixed;top:0;left:0;right:0;bottom:0;background:#fff;display:none;z-index:14;overflow:auto;padding:12px";
ov.innerHTML='<div id="plIsi" style="font-size:12px"></div><button id="plCetak" type="button">CETAK / SIMPAN PDF</button><button class="abu" id="plTutup" type="button">TUTUP</button>';
document.body.appendChild(ov);
var st=document.createElement("style");
st.textContent="@page{size:A4;margin:8mm}@media print{body *{visibility:hidden}#plIsi,#plIsi *{visibility:visible}#plIsi{position:absolute;left:0;top:0;width:700px;font-size:10px!important}#plIsi td,#plIsi th{padding:2px 3px!important}}#plIsi table{width:100%;border-collapse:collapse;margin:8px 0}#plIsi td,#plIsi th{border:1px solid #444;padding:3px 4px;text-align:right}#plIsi td:first-child,#plIsi th:first-child{text-align:left}#plIsi th{background:#1f4e3d;color:#fff}";
document.head.appendChild(st);
function tabel(p,rows,head){
var t=document.createElement("table");
rows.forEach(function(r,k){
var tr=document.createElement("tr");
r.forEach(function(c){
var td=document.createElement(k===0&&head?"th":"td");
td.textContent=c;tr.appendChild(td);
});
t.appendChild(tr);
});
p.appendChild(t);
}
function teks(p,t,tebal){
var d=document.createElement("div");
d.textContent=t;
if(tebal){d.style.fontWeight="bold";d.style.fontSize="15px";}
p.appendChild(d);
}
function sel(tr,judul,gbr,nama){
var td=document.createElement("td");
td.style.cssText="height:90px;vertical-align:bottom;text-align:center";
var a=document.createElement("div");a.textContent=judul;td.appendChild(a);
if(gbr){var im=document.createElement("img");im.src=gbr;im.style.cssText="max-width:100%;height:60px";td.appendChild(im);}
var b=document.createElement("div");b.textContent=nama||"";td.appendChild(b);
tr.appendChild(td);
}
async function tampil(r){
var m=await db.from("register_sessions").select("opening_cash").eq("id",r.register_session_id).limit(1);
var modal=m.data&&m.data.length?Number(m.data[0].opening_cash):0;
var it=await db.from("closing_items").select("item_name,opening,added,sold,expected,physical,diff").eq("report_id",r.id).order("item_name");
if(it.error){msg("Rincian belum terbaca: "+it.error.message);return;}
var tot=Number(r.total_sales),qr=Number(r.qris),tf=Number(r.transfer),gr=Number(r.grabfood),gf=Number(r.gofood),bl=Number(r.belanja),un=Number(r.cash_counted);
var tunai=tot-qr-tf;
var dariT=Math.min(bl,Math.max(tunai,0));
var sisa=Math.max(tunai,0)-dariT;
var pend=un-modal;
var sl=pend-sisa;
var d=$("plIsi");d.textContent="";
teks(d,"LAPORAN HARIAN - "+($("dN").textContent||""),true);
teks(d,"Tanggal: "+tgl(r.closed_at)+"   Kasir: "+(r.cashier_name||"-"));
var b=[["Menu","Stok Awal","Tambahan","Total","Terjual","Sisa Fisik","Selisih"]];
it.data.forEach(function(x){
var df=Number(x.diff);
b.push([x.item_name,Number(x.opening),Number(x.added),Number(x.opening)+Number(x.added),Number(x.sold),Number(x.physical),(df>0?"+":"")+df]);
});
tabel(d,b,true);
tabel(d,[
["Modal kasir",rp(modal)],
["Total omset",rp(tot)],
["Total omset + Grab + GoFood",rp(tot+gr+gf)],
["QRIS",rp(qr)],["Transfer / Debit",rp(tf)],["GrabFood",rp(gr)],["GoFood",rp(gf)],
["Pendapatan tunai",rp(tunai)],
["Belanja",rp(bl)],
["Sisa tunai",rp(sisa)],
["Total uang kasir",rp(un)],
["Total pendapatan kasir",rp(pend)],
["Selisih uang",(sl>0?"+":"")+rp(sl)]
],false);
var tt=document.createElement("table");
var tr=document.createElement("tr");
sel(tr,"Kasir",r.sig_kasir,r.cashier_name);
sel(tr,"Staf pemeriksa",r.sig_staf,r.staf_nama);
tt.appendChild(tr);
d.appendChild(tt);
teks(d,"Kami menyatakan data di atas sesuai dengan stok dan uang fisik.");
ov.style.display="block";
}
$("plCetak").onclick=function(){
var d=$("plIsi");
d.style.width="700px";
d.style.fontSize="10px";
d.style.zoom="1";
var h=d.scrollHeight;
d.style.zoom=String(Math.min(1,1030/Math.max(h,1)));
var pulih=function(){d.style.width="";d.style.fontSize="12px";d.style.zoom="";};
window.addEventListener("afterprint",pulih,{once:true});
setTimeout(pulih,8000);
window.print();
};
$("plTutup").onclick=function(){ov.style.display="none";};
async function daftar(){
var h=$("hLap");
var box=document.createElement("div");
box.innerHTML="<h3>Laporan harian (PDF)</h3><div id='plDaftar'>Memuat...</div>";
h.appendChild(box);
var r=await db.from("closing_reports").select("*").eq("business_id",BID).order("closed_at",{ascending:false}).limit(10);
var d=$("plDaftar");d.textContent="";
if(r.error){d.textContent="Belum terbaca: "+r.error.message;return;}
if(!r.data.length){d.textContent="Belum ada closing.";return;}
r.data.forEach(function(x){
var q=document.createElement("div");q.className="item";
q.textContent=tgl(x.closed_at)+" - "+(x.cashier_name||"-")+" ";
var bt=document.createElement("button");
bt.type="button";bt.textContent="LIHAT";
bt.style.width="auto";bt.style.margin="6px 0 0 0";bt.style.padding="6px 14px";
bt.onclick=function(){tampil(x);};
q.appendChild(bt);d.appendChild(q);
});
}
var t=setInterval(function(){if(BID&&$("hLap")){clearInterval(t);daftar();}},500);
})();
