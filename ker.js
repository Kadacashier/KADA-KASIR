(function(){
function $(i){return document.getElementById(i);}
var kunci=null;
function baca(){
var o={};
try{o=JSON.parse(localStorage.getItem(kunci)||"{}");}catch(e){}
return o;
}
function tulis(o){
try{localStorage.setItem(kunci,JSON.stringify(o));}catch(e){}
}
function ambilKeranjang(){
var o={};
var d=$("jsKer");
if(!d){return o;}
d.querySelectorAll(".item").forEach(function(q){
var t=q.firstChild?q.firstChild.textContent:"";
var m=t.match(/^(.*) x (\d+) = Rp/);
if(m){o[m[1]]=parseInt(m[2]);}
});
return o;
}
function pulihkan(){
var o=baca();
var nama=Object.keys(o);
if(!nama.length){return;}
var tombol=$("jsBarang").querySelectorAll(".item");
var ada=false;
nama.forEach(function(n){
tombol.forEach(function(q){
var t=q.firstChild?q.firstChild.textContent:"";
if(t.indexOf(n+" - Rp")===0){
var b=q.querySelector("button");
if(b&&!b.disabled){
for(var i=0;i<o[n];i++){b.click();}
ada=true;
}
}
});
});
if(ada){ingat("Keranjang sebelumnya sudah dipulihkan.");}
}
function mulai(){
kunci="kada_ker_"+BID;
setTimeout(pulihkan,2500);
setInterval(function(){tulis(ambilKeranjang());},1500);
}
var t=setInterval(function(){if(BID){clearInterval(t);mulai();}},500);
})();
