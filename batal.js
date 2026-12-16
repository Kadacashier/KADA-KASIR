(function(){
function $(i){return document.getElementById(i);}
var sibuk=false;
function minta(){
return new Promise(function(res){
var ov=$("pnI").parentNode.parentNode;
$("pnT").textContent="Masukkan PIN pemilik untuk mengurangi barang.";
$("pnI").value="";
ov.style.display="flex";
$("pnOk").onclick=function(){var v=$("pnI").value;ov.style.display="none";res(v);};
$("pnBatal").onclick=function(){ov.style.display="none";res(null);};
});
}
document.addEventListener("click",async function(e){
var b=e.target.closest?e.target.closest("#jsKer button"):null;
if(!b){return;}
e.stopPropagation();
e.preventDefault();
if(sibuk){return;}
sibuk=true;
try{
var q=b.parentNode;
var t=q.firstChild?q.firstChild.textContent:"";
var m=t.match(/^(.*) x \d+/);
var nama=m?m[1]:"barang";
var pin=await minta();
if(pin===null){return;}
var k=await db.rpc("cek_pin_usaha",{bid:BID,pin_coba:pin});
if(k.error||!k.data){msg("PIN salah. Barang tidak dikurangi.");return;}
var nm=await db.rpc("nama_karyawan");
var siapa=nm.data;
if(!siapa){var u=await db.auth.getUser();siapa=(u.data.user.user_metadata||{}).owner_name||"Pemilik";}
await db.from("cancel_log").insert({business_id:BID,nama:siapa,item_name:nama});
if(b.onclick){b.onclick.call(b);}
}finally{
sibuk=false;
}
},true);
})();
