(function(){
function $(i){return document.getElementById(i);}
var ada={k:false,s:false},cv={};
function pad(p,judul,kode){
var l=document.createElement("label");l.textContent=judul;p.appendChild(l);
var c=document.createElement("canvas");
c.width=320;c.height=130;
c.style.cssText="width:100%;border:1px solid #999;border-radius:8px;touch-action:none;background:#fff;display:block";
p.appendChild(c);
cv[kode]=c;
var g=c.getContext("2d");
g.lineWidth=2.5;g.lineCap="round";g.lineJoin="round";g.strokeStyle="#000";
var gambar=false;
function xy(e){
var t=(e.touches&&e.touches[0])?e.touches[0]:e;
var r=c.getBoundingClientRect();
return {x:(t.clientX-r.left)*c.width/r.width,y:(t.clientY-r.top)*c.height/r.height};
}
function mulai(e){
gambar=true;
var a=xy(e);
g.beginPath();g.moveTo(a.x,a.y);g.lineTo(a.x+0.1,a.y+0.1);g.stroke();
ada[kode]=true;
e.preventDefault();
}
function gerak(e){
if(!gambar){return;}
var a=xy(e);
g.lineTo(a.x,a.y);g.stroke();
e.preventDefault();
}
function selesai(e){gambar=false;}
c.addEventListener("touchstart",mulai,{passive:false});
c.addEventListener("touchmove",gerak,{passive:false});
c.addEventListener("touchend",selesai);
c.addEventListener("touchcancel",selesai);
c.addEventListener("mousedown",mulai);
c.addEventListener("mousemove",gerak);
window.addEventListener("mouseup",selesai);
var b=document.createElement("button");
b.type="button";b.className="abu";b.textContent="HAPUS TANDA TANGAN";
b.style.cssText="width:auto;margin:6px 0 0 0;padding:6px 14px";
b.onclick=function(){g.clearRect(0,0,c.width,c.height);ada[kode]=false;};
p.appendChild(b);
}
function tambah(d){
var box=document.createElement("div");
box.id="ttdBox";
var h=document.createElement("h4");h.textContent="5. Tanda tangan";box.appendChild(h);
pad(box,"Tanda tangan kasir","k");
var l=document.createElement("label");l.textContent="Nama staf pemeriksa";box.appendChild(l);
var i=document.createElement("input");i.id="ttdNama";i.type="text";box.appendChild(i);
pad(box,"Tanda tangan staf pemeriksa","s");
d.appendChild(box);
}
window.ttdAmbil=function(){
return {
k:ada.k?cv.k.toDataURL("image/png"):null,
s:ada.s?cv.s.toDataURL("image/png"):null,
nama:$("ttdNama")?$("ttdNama").value.trim():""
};
};
new MutationObserver(function(){
var d=$("clIsi");
if(d&&$("clU")&&!$("ttdBox")){ada={k:false,s:false};tambah(d);}
}).observe(document.body,{childList:true,subtree:true});
})();
