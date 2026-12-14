(function(){
function $(i){return document.getElementById(i);}
var kunci=null,simpanan={},siap=false;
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
var nama=Object.keys(simpanan);
if(!nama.length){return true;}
var baris=$("jsBarang").querySelectorAll(".item");
if(!baris.length){return false;}
var ada=false;
nama.forEach(function(n){
baris.forEach(function(q){
var t=q.firstChild?q.firstChild.textContent:"";
if(t.indexOf(n+" - Rp")===0){
var b=q.querySelector("button");
if(b&&!b.disabled){
for(var i=0;i<simpanan[n];i++){b.click();}
ada=true;
}
}
});
});
if(ada){ingat("Keranjang sebelumnya sudah dipulihkan.");}
return true;
}
function mulai(){
kunci="kada_ker_"+BID;
try{simpanan=JSON.parse(localStorage.getItem(kunci)||"{}");}catch(e){simpanan={};}
var coba=0;
var p=setInterval(function(){
coba++;
if(pulihkan()||coba>20){clearInterval(p);siap=true;}
},500);
setInterval(function(){if(siap){tulis(ambilKeranjang());}},1500);
}
var t=setInterval(function(){if(BID){clearInterval(t);mulai();}},500);
})();
