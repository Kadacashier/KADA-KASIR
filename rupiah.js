(function(){
var D=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value");
var IDS=["jsUang","pH","ksUang","clQ","clT","clG","clF","clB","clU"];
function fmt(s){
s=String(s).replace(/\D/g,"");
return s.replace(/\B(?=(\d{3})+(?!\d))/g,".");
}
function pasang(el){
if(el.dataset.rp){return;}
el.dataset.rp="1";
el.type="text";
el.setAttribute("inputmode","numeric");
Object.defineProperty(el,"value",{
get:function(){return D.get.call(el).replace(/\D/g,"");},
set:function(v){D.set.call(el,fmt(v));},
configurable:true
});
el.addEventListener("input",function(){D.set.call(el,fmt(D.get.call(el)));});
}
function ubah(){
var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null);
var n,arr=[];
while((n=w.nextNode())){
var p=n.parentNode?n.parentNode.nodeName:"";
if(p==="SCRIPT"||p==="STYLE"){continue;}
if(/Rp\s?\d{4,}/.test(n.nodeValue)){arr.push(n);}
}
arr.forEach(function(x){
x.nodeValue=x.nodeValue.replace(/Rp(\s?)(\d{4,})/g,function(m,s,d){return "Rp"+s+fmt(d);});
});
}
var tm=null;
function kerja(){
IDS.forEach(function(id){
var el=document.getElementById(id);
if(el){pasang(el);}
});
ubah();
}
new MutationObserver(function(){
clearTimeout(tm);
tm=setTimeout(kerja,50);
}).observe(document.body,{childList:true,subtree:true,characterData:true});
kerja();
})();
