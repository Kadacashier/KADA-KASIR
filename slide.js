(function(){
function $(i){return document.getElementById(i);}
var t=setInterval(function(){
if($("ksBtnTutup")&&$("jsBayar")&&$("jsBarang")&&$("slotKasir")){clearInterval(t);buat();}
},300);
function buat(){
var kb=$("ksBtnTutup").parentNode,jb=$("jsBarang").parentNode;
var wrap=document.createElement("div");
var bar=document.createElement("div");
bar.style.cssText="display:flex;gap:6px;margin-bottom:10px";
var row=document.createElement("div");
row.style.cssText="display:flex;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none";
var sl=[],bt=[];
["Buka","Menu","Bayar","Tutup"].forEach(function(n,k){
var s=document.createElement("div");
s.style.cssText="min-width:100%;box-sizing:border-box;scroll-snap-align:start;max-height:70vh;overflow-y:auto;padding:2px";
row.appendChild(s);sl.push(s);
var b=document.createElement("button");
b.type="button";b.className="abu";b.textContent=n;
b.style.cssText="flex:1;margin:0;padding:10px 2px;font-size:14px";
b.onclick=function(){go(k,true);};
bar.appendChild(b);bt.push(b);
});
function go(k,halus){row.scrollTo({left:k*row.clientWidth,behavior:halus?"smooth":"auto"});}
row.addEventListener("scroll",function(){
var k=Math.round(row.scrollLeft/Math.max(row.clientWidth,1));
bt.forEach(function(b,i){b.style.background=i===k?"#b45309":"#e5e7eb";b.style.color=i===k?"#fff":"#111";});
});
var head=document.createElement("div");
head.style.cssText="text-align:center;padding:12px 0";
var nm=document.createElement("div");
nm.style.cssText="font-size:20px;font-weight:bold";
nm.textContent="Kasir: ...";
var bd=document.createElement("div");
bd.style.cssText="display:inline-block;margin-top:8px;padding:6px 24px;border-radius:20px;font-weight:bold;color:#fff;background:#9ca3af";
bd.textContent="OFF";
head.appendChild(nm);head.appendChild(bd);
var st=$("ksStatus");
st.style.display="none";
sl[0].appendChild(head);
Array.prototype.slice.call(kb.children).forEach(function(c){
if(c!==$("ksBtnTutup")&&c.tagName!=="H3"&&c!==st){sl[0].appendChild(c);}
});
var ht=document.createElement("h3");ht.textContent="Tutup kasir";
sl[3].appendChild(ht);
sl[3].appendChild($("ksBtnTutup"));
Array.prototype.slice.call(jb.children).forEach(function(c,i){
if(i<2){sl[1].appendChild(c);}else{sl[2].appendChild(c);}
});
wrap.appendChild(bar);wrap.appendChild(row);
$("slotKasir").appendChild(wrap);
var dulu=null;
function cekStatus(){
var on=st.textContent.indexOf("sedang BUKA")>=0;
bd.textContent=on?"ON":"OFF";
bd.style.background=on?"#16a34a":"#9ca3af";
if(dulu!==on){
if(on){go(1,true);}else if(dulu!==null){go(0,true);}
dulu=on;
}
}
new MutationObserver(cekStatus).observe(st,{childList:true,characterData:true,subtree:true});
cekStatus();
bt[0].style.background="#b45309";bt[0].style.color="#fff";
(async function(){
var r=await db.rpc("nama_karyawan");
var n=r.data;
if(!n){var u=await db.auth.getUser();n=(u.data&&u.data.user&&u.data.user.user_metadata||{}).owner_name||"Pemilik";}
nm.textContent="Kasir: "+n;
})();
}
})();
