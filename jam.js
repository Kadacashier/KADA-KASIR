(function(){
function $(i){return document.getElementById(i);}
var box=null;
function jam(s){
var w=new Date(s);
return w.toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"});
}
async function muat(){
var h=$("hLap");
if(!h||!BID){return;}
if(!box){
box=document.createElement("div");
box.innerHTML="<h3>Buka dan tutup kasir</h3><div id='jmDaftar'>Memuat...</div>";
h.appendChild(box);
}
var d=$("jmDaftar");
var s=await db.from("register_sessions").select("id,opened_at,closed_at,status").eq("business_id",BID).order("opened_at",{ascending:false}).limit(15);
if(s.error){d.textContent="Belum terbaca: "+s.error.message;return;}
var c=await db.from("closing_reports").select("register_session_id,cashier_name").eq("business_id",BID);
var nama={};
if(!c.error){c.data.forEach(function(x){nama[x.register_session_id]=x.cashier_name;});}
d.textContent="";
if(!s.data.length){d.textContent="Belum ada data.";return;}
s.data.forEach(function(x){
var q=document.createElement("div");q.className="item";
var tgl=new Date(x.opened_at).toLocaleDateString("id-ID");
var tutup=x.closed_at?("tutup "+jam(x.closed_at)):"masih BUKA";
q.textContent=tgl+" - buka "+jam(x.opened_at)+", "+tutup+" - kasir: "+(nama[x.id]||"-");
d.appendChild(q);
});
}
var t=setInterval(function(){
if(BID&&$("hLap")&&$("nL")){
clearInterval(t);
muat();
$("nL").addEventListener("click",function(){setTimeout(muat,1500);});
}
},500);
})();
