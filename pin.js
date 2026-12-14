(function(){
function $(i){return document.getElementById(i);}
var buka=false;
var ov=document.createElement("div");
ov.style.cssText="position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,.5);display:none;align-items:center;justify-content:center;z-index:11;padding:24px";
ov.innerHTML='<div style="background:#fff;border-radius:12px;padding:24px;max-width:360px;width:100%;text-align:center"><div id="pnT" style="font-size:18px;line-height:1.5"></div><input id="pnI" type="password" inputmode="numeric" maxlength="6" style="margin-top:12px;text-align:center"><button id="pnOk" type="button">OK</button><button class="abu" id="pnBatal" type="button">Batal</button></div>';
document.body.appendChild(ov);
function minta(teks){
return new Promise(function(res){
$("pnT").textContent=teks;
$("pnI").value="";
ov.style.display="flex";
$("pnOk").onclick=function(){var v=$("pnI").value;ov.style.display="none";res(v);};
$("pnBatal").onclick=function(){ov.style.display="none";res(null);};
});
}
$("nP").onclick=async function(){
if(buka){hal("p");return;}
var ada=await db.rpc("pin_sudah_ada");
if(ada.error){msg("PIN belum terbaca: "+ada.error.message);return;}
if(!ada.data){
var a=await minta("Buat PIN pemilik (6 angka). Jangan 111111 dan jangan mudah ditebak.");
if(a===null){return;}
if(!/^[0-9]{6}$/.test(a)||a==="111111"){msg("PIN harus 6 angka dan bukan 111111.");return;}
var b=await minta("Ketik sekali lagi PIN yang sama.");
if(b!==a){msg("PIN tidak sama. Coba lagi.");return;}
var r=await db.rpc("atur_pin",{pin_baru:a});
if(r.error||!r.data){msg("PIN gagal disimpan.");return;}
buka=true;
msg("PIN tersimpan. Ingat baik-baik.",true);
hal("p");
return;
}
var c=await minta("Masukkan PIN pemilik.");
if(c===null){return;}
var k=await db.rpc("cek_pin",{pin_coba:c});
if(k.error||!k.data){msg("PIN salah.");return;}
buka=true;
$("pesan").style.display="none";
hal("p");
};
$("nK").onclick=function(){buka=false;hal("k");};
$("bK").addEventListener("click",function(){buka=false;});
})();
