(function(){
  var box=document.getElementById('sim'),cv=document.getElementById('cv');
  if(!box||!cv)return;
  var ctx=cv.getContext('2d');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var INK='#212529',RED='#C8102E',RED2='#E0455B';
  var W,H,dpr,COLS=9,ROWS=5,bw,bh,ox,gy,sc;
  var slots,drones,rover,hold,fade;
  function size(){
    dpr=window.devicePixelRatio||1;W=box.clientWidth;H=box.clientHeight;
    cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    bw=Math.min(W*.085,56);bh=bw*.46;ox=(W-COLS*bw)/2;gy=H*.82;sc=Math.max(.55,Math.min(1,W/520));
  }
  function sx(c){return ox+c*bw}
  function sy(r){return gy-(r+1)*bh}
  function reset(){
    slots=[];for(var r=0;r<ROWS;r++)for(var c=0;c<COLS;c++)slots.push({r:r,c:c,built:false,taken:false,pop:0});
    drones=[.14,.5,.86].map(function(h,i){return{x:W*h,y:H*.12,vx:0,vy:0,a:0,home:{x:W*h,y:H*.14},slot:null,state:'idle',t:0,ph:i*2}});
    rover={x:W*.12,dir:1};hold=0;fade=0;
  }
  function free(k){
    for(var i=0;i<slots.length;i++){var s=slots[i];
      if(s.built||s.taken||Math.floor(s.c/3)!==k)continue;
      if(s.r>0&&!slots[(s.r-1)*COLS+s.c].built)continue;
      return s}
    return null}
  function drawDrone(d,t){
    ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.a);ctx.scale(sc,sc);
    ctx.strokeStyle=INK;ctx.lineWidth=2.5;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(-15,-12);ctx.lineTo(15,12);ctx.moveTo(15,-12);ctx.lineTo(-15,12);ctx.stroke();
    ctx.fillStyle=INK;ctx.beginPath();ctx.arc(0,0,6,0,6.283);ctx.fill();
    ctx.fillStyle=RED;ctx.beginPath();ctx.arc(0,-2.5,2.4,0,6.283);ctx.fill();
    [[-15,-12],[15,-12],[-15,12],[15,12]].forEach(function(p,i){
      ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(t*(i%2?1:-1)*.9);
      ctx.strokeStyle=RED;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-9,0);ctx.lineTo(9,0);ctx.stroke();ctx.restore()});
    if(d.state==='carry'||d.state==='drop'){ctx.fillStyle=RED;ctx.fillRect(-bw/2/sc,14,bw/sc*.92,bh/sc*.9)}
    ctx.restore();
  }
  function drawRover(){
    ctx.save();ctx.translate(rover.x,gy+4);ctx.scale(sc,sc);
    var g=ctx.createLinearGradient(0,-10,0,-120);g.addColorStop(0,'rgba(200,16,46,.28)');g.addColorStop(1,'rgba(200,16,46,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(-46,-120);ctx.lineTo(46,-120);ctx.closePath();ctx.fill();
    ctx.fillStyle=INK;ctx.fillRect(-20,-14,40,12);
    ctx.fillStyle=RED;ctx.fillRect(-6,-22,12,8);
    ctx.fillStyle=INK;ctx.beginPath();ctx.arc(0,-24,3,0,6.283);ctx.fill();
    [[-13,0],[13,0]].forEach(function(p){ctx.fillStyle=INK;ctx.beginPath();ctx.arc(p[0],p[1]-1,6,0,6.283);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p[0],p[1]-1,2,0,6.283);ctx.fill()});
    ctx.restore();
  }
  var last=0;
  function step(dt,ts){
    ctx.clearRect(0,0,W,H);
    ctx.strokeStyle=INK;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,gy+.5);ctx.lineTo(W,gy+.5);ctx.stroke();
    ctx.strokeStyle='rgba(33,37,41,.18)';ctx.lineWidth=1;
    slots.forEach(function(s){if(!s.built)ctx.strokeRect(sx(s.c)+1,sy(s.r)+1,bw-2,bh-2)});
    var a=fade>0?Math.max(0,1-fade):1;
    slots.forEach(function(s){
      if(!s.built)return;
      s.pop=Math.min(1,s.pop+dt*5);
      ctx.globalAlpha=a;
      ctx.fillStyle=(s.r+s.c)%2?RED:RED2;
      ctx.fillRect(sx(s.c)+1,sy(s.r)+1,bw-2,bh-2);
      if(s.pop<1){ctx.fillStyle='rgba(33,37,41,'+(1-s.pop)*.7+')';ctx.fillRect(sx(s.c)+1,sy(s.r)+1,bw-2,bh-2)}
      ctx.globalAlpha=1;
    });
    rover.x+=rover.dir*dt*W*.07;
    if(rover.x>W*.9)rover.dir=-1;else if(rover.x<W*.1)rover.dir=1;
    drawRover();
    var done=slots.every(function(s){return s.built});
    drones.forEach(function(d,k){
      var tx,ty;
      if(d.state==='idle'){
        if(!done&&fade===0){var s=free(k);if(s){s.taken=true;d.slot=s;d.state='carry'}}
        tx=d.home.x+Math.sin(ts/900+d.ph)*8;ty=d.home.y+Math.cos(ts/700+d.ph)*5;
      }else if(d.state==='carry'){
        tx=sx(d.slot.c)+bw/2;ty=sy(d.slot.r)-bh-6;
        if(Math.hypot(d.x-tx,d.y-ty)<7){d.state='drop';d.t=0}
      }else{
        tx=sx(d.slot.c)+bw/2;ty=sy(d.slot.r)-bh-6;d.t+=dt;
        if(d.t>.3){d.slot.built=true;d.slot.pop=0;d.state='idle';d.slot=null}
      }
      d.vx+=((tx-d.x)*12-d.vx*5.2)*dt;d.vy+=((ty-d.y)*12-d.vy*5.2)*dt;
      d.x+=d.vx*dt;d.y+=d.vy*dt;
      d.a+=(Math.max(-.45,Math.min(.45,d.vx/520))-d.a)*.15;
      drawDrone(d,ts/1000*40);
    });
    if(done){hold+=dt;if(hold>2.2){fade+=dt*1.2;if(fade>=1)reset()}}
  }
  function frame(ts){var dt=Math.min(.05,(ts-last)/1000||0);last=ts;step(dt,ts);requestAnimationFrame(frame)}
  function staticDraw(){
    slots.forEach(function(s){s.built=true;s.pop=1});
    drones.forEach(function(d){d.x=d.home.x;d.y=d.home.y});
    rover.x=W*.5;step(0,0);
  }
  size();reset();
  window.addEventListener('resize',function(){size();reset();if(reduce)staticDraw()});
  box.addEventListener('pointerdown',function(){reset();if(reduce)staticDraw()});
  if(reduce)staticDraw();else requestAnimationFrame(frame);
})();
