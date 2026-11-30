(function(){
  // mobile menu
  var b=document.querySelector('.menu'),n=document.getElementById('nav');
  if(b&&n){
    b.addEventListener('click',function(){
      var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o?'true':'false');
    });
  }
  // publication filters
  var chips=document.querySelectorAll('.chip[data-f]');
  if(chips.length){
    var pubs=document.querySelectorAll('.pub'),yrs=document.querySelectorAll('.yr');
    chips.forEach(function(c){
      c.addEventListener('click',function(){
        chips.forEach(function(x){x.setAttribute('aria-pressed',x===c?'true':'false')});
        var f=c.getAttribute('data-f');
        pubs.forEach(function(p){p.hidden=!(f==='all'||p.getAttribute('data-a').indexOf(f)>-1)});
        yrs.forEach(function(y){
          var any=false,e=y.nextElementSibling;
          while(e&&e.classList.contains('pub')){if(!e.hidden)any=true;e=e.nextElementSibling}
          y.hidden=!any;
        });
      });
    });
  }
})();
