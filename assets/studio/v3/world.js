/* WebDone Co. | Orthographic globe, Natural Earth land mask.
   Render the surface independently of controls, labels and orbital paths.
   One colour buffer per size, one lookup table for antialiased dot stamps. */
(()=>{
'use strict';
const land=atob('////////9///P////3/wn////+B/8///P+j/2P///wf+P+T///8fkP8H+P///3+A/3+A/////z8A4PkH4P////8PABj8B+D/////fwAAAAAB4P//////BwAAABwA5P9/////AwAAAGAAAAD+7///PwAAAAAgAAAA4D/+/38AAAAAAAAAAADAH/z/HwAAAAAAAAAAAAAwAH7TAwIAAAAAAAAAAAAAAAAAAAAAAAAAAIABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwABAAAAAAAAAAAAAAAAAAAAAAAAgAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAgAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB4AAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAeAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAPgAAAAAAAAAAAAAAAAAAAAAAGAAAAAAAAAAA+AEAAAAAAAAAAAAAAAAAAAACAAMAAAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAADgAcAAAAAAAAAAD4AwAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAP4DAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAA+D8AAAAAAAAAAAAAAAAAAAAAPwCAAQAAAAAAAAAA/B8AAAAAAAAAAAAAAAAAAAAAfgAAAQAAAAAAAAAA8D8AAAAAAAAAAAAAAAAAAAAA8A8ACAAAAAAAAAAAAPjvAAAAAAAADAAAAAAAAABwAPwfAAAAAAAAAAAAAADw/wEAAAAAAPgDAAAAAAAAgB/w/wAAAAAAAAAAAAAAAP5/AAAAAAAA/gEAAAAAAADAf/7/AAAAAAAAAAAAAAAA/n8AAAAAAAD+AwAAAAAAAMD///8DAAAAAAAAAAAAAADw/w8AAAAAAPB/AAAAAAAAAPj//38AAAAAAAAAAAAAAAD8/wMAAAAAAPw/AAAAAAAAAPz//38AAAAAAAAAAAAAAADw/w8AAAAAAPj/AAAAAAAAAPD///8BAAAAAAAAAAAAAACA//8AAAAAAID/DwAAAAAAAAD+//9/AAAAAAAAAAAAAAAAgP//AAAAAACA/3/gAAAAAAAA/P///wAAAAAAAAAAAAAAAAD//w8AAAAAAP7/gQMAAAAAAOD///8BAAAAAAAAAAAAAAAA8P//AwAAAADA/z/wAAAAAAAA+P//PwAAAAAAAAAAAAAAAAD4//8BAAAAAPj/D3gAAAAAAADw//8fAAAAAAAAAAAAAAAAAPD//wcAAAAA4P8/4AEAAAAAAAD+/z8AAAAAAAAAAAAAAAAA4P//PwAAAACA//8BDwAAAAAAAOD//wEABAAAAAAAAAAAAAAA/P//DwAAAADw///hAwAAAAAAAPj/OQAAAAAAAAAAAAAAAADA////AwAAAAD4///hAQAAAAAAAOB/HACAAAAAAAAAAAAAAADg////BwAAAADg//8PBgAAAAAAAID7cAAAAAAAAAAAAAAAAACA////HwAAAACA//8fEAAAAAAAAADAgwAAAAAAAAAAAAAAAAAA+P///wMAAAAA8P//AwAAAAAAAAAA+CAAAAAAAAAAAAAAAAAAgP////8AAAAAAP7/fwAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAOD///9/AAAAAAD//z8AAAAAAAAAAAQAgAACAAAAAAAAAAAAAAD4////fwAAAACA//8PAAAAAAAAAJgIADMAAAAAAAAAAAAAAAAA+P////8AAAAAAP//PwAAAAAAAMAHAIBvQAAAAAAAAAAAAAAAAPD/////AQAAAAD//38AAAAAAADgAgAA/gAAAAAAAAAAAAAAAADA/////w8AAAAA+P//AQAAAAAAgAEQAPhDAAAAAAAAAAAAAAAAAP////8PAAAAAOD//w8AAAAAAAAOgAPwDwYAAAAAAAAAAAAAAADg////CwAAAAAA////AQAAAAAA8OoZ4B4AAAAAAAAAAAAAAAAAgP///z8AAAAAAPj//z8AAAAAAKCDj4k2AAAAAAAAAAAAAAAAAAjw////AAAAAACA////AwAAAAAAOPgBZgEAAAAAAAAAAAAAAAAAAP///wEAAAAAAPj//38AAAAAAPDAnycAAAAAAAAAEAAAAAAAAADA//8/AAAAAACA////HwAAAAAALPADAAAAAAAAAAAAAAAAAAAAAPz//wAAAAAAAPj///8DAAAAADAJHgAAAAAAAAAAAAAAAAAAAACA//8PAAAAAADA////fwAAAACAHcABAAAAAAAAAAAAAAAAAAAAAP7/PwAAAAD8wf////8DAAAAAGMAHgAAAAAAAAAAAAAAAAAAAADw/w8AAAAA+P//////HwAAgACAASAIAAAAAAAAAAAAAAAAAAAA5P8fAAAAAPj//////38AAIABgAAANAAAAAAAAAAAAAAAAAAAACb3DwAAAAD4////////AABgAYAhAAAAAAAAAAAAAAAAAAAAAAAB+woAAAAA/P//////fwAAcABAGAAEAAAAAAAAAAAAAAAAAADAABsAAAAAgP///////zAAADgAID4ABwAAAAAAAAAAAAAAAAAAPAAAAAAAAPD//////y8AAIAHAPQHAAAAAAAAAAAAAAAAAAAA4AcAAAAAAAD+//////8PAAB8AOA/AAQAAAAAAAAAAAAAAAAA4A8AAAAAAAD8///////8AQDwAID/AAIAAAAAAAAAAAAAAAAA2AcAAAAAAADw///////xBwDwA6D/AAQAAAAAAAAAAAAAAAAA/wMAAAAAAAD4/////3/8DwD8A/gfAAEAAAAAAAAAAAAAAAD44wBwAAAAAAD+/////8f/A4D/gP8ZAAAAAAAAAABAAAAAAOAPBsIBAAAAAPj/////H/8fAP4H/kcAAAAAAAAAAAAAAAAAAD84MAAAAAAA8P////8//38A/R/+HwAAAAAAAAAAAAAAAACAD4AmAAAAAAD4/////8//P+D/v///AAAAAAAAAAAAAAAAAPADAAAAAAAAAP7//////P8D/v///z8CAAAAAAAAAAAAAADkHwAAAAAAAAD4//////k/Af7/////BQAAAAAAAAAAAAAA9D8AAgAAAAAA8P/////8D/3//////wAAAAAAAAAAAAAAQP4DYAAAAAAAAP/////vf/z//////w8AAAAAAAAAAAAAAPofAAEAAAAAAPD///////z//////z8AAAAAAAAAAAAAgP8/wAAAAAAAAPj/////n////////wcAAAAAAAAAAAAAyP//DwAAAAAAgP//5///////////PwAAAAAAAAAAAADw//8fAAAAAAAA///hgP////////8fCAAAAAAAAAAAAPz//x8AAAAAAID/DwDg/////////4EDAAAAAAAAAADw////AAAAAAAA/B8AwP////////8BDwAAAAAAAAAA+P///wEAAAAAAPYPIOj///////8/mB8AAAAAAAAAwP///x8AAAAAADh8Amz/+///////MTgAAAAAAAAAgP///x8AAABAAH6AMf9/+P////9fDAgAAAAAAAAA/v///wEAAAAA+IGQ/f/x/////38IEAAAAAAAAAD8////AwAAAAD4QXj9//z/////vwcEAAAAAAAAwP///z8AAAAAwB8wv+fD//////8PAAAAAAAAAID///9/AAAAAOAfzA/w+P//////DwYAAAAAAAD4////BwAAAADgk3/g8///////fxgAAAAAAAD4////vwEAAADw/z//+P//////HwAAAAAAAID/////BwAAAOD///Pj//////8/AAAAAAAAwP///38AAAAA+P///////////xMAAAAAAID+//+/MQAAAPj///////////8FAAAAAADQ////TwIAAAD+//////////8vAAAAAADw///f/wEAAMD+//////////8FAAACAID+///9PwAAQOf//////////w8MAAAAgP//f/8PAAD4/P////////9/YAAAAgD////9DwAAsAD8////////A3AAgADg//+HfwAAAIfg////////D/AAABTQ//+APwAAgMHh////////AQ4AIMD//wF/AAAAoOH///////8AAQA++P8/4AUAAAA+////////hwQAfv//H3AAAgDA9////////8cD+P///8AADgDA5/////////8B/P//HxLwAAC8/////////wf8//9fHDxgAN77//////+/+f//Pxx84ADu/P//////P/7//4/nDwD43///////h/9/6jX8AIB//f3///8H/741OfwDgA9Q////b/AAnj74AwAG4P3/fyAAwNOH/wAAiPf/PgAAyCPwDwCAyP8DAAAgLPAfAEDgTwQAAP7hHwBA4AcBAOAK/wEABA4AAFDkPxAAEAAAgO4fCAABAADWHwIgAADA/QBAAADwBwAAAAABAAAAAAAAAAAAAAAA'), n=land.length*8;
const xyz=new Float32Array(n*3),tones=new Uint8Array(n);
const colours=[0x27334d,0x3b4966,0xce4e21,0xec6525,0xff792e,0xff9b45,0xffd285];
const tilt=.32,st=Math.sin(tilt),ct=Math.cos(tilt);
let count=0;
for(let k=0;k<150;k++){
  const lat=(k-74.5)*Math.PI/150,r=Math.cos(lat),cols=Math.round(300*r);
  for(let j=0;j<cols;j++){
    const lon=((j+(k%2)*.5)/cols-.5)*2*Math.PI;
    const isLand=land.charCodeAt(count>>3)>>(count&7)&1;
    const shade=Math.abs(Math.sin(count*429.35)*39768)%1;
    xyz[count*3]=r*Math.sin(lon);
    xyz[count*3+1]=Math.sin(lat);
    xyz[count*3+2]=r*Math.cos(lon);
    tones[count++]=isLand?2+Math.floor(2.7*shade):+(shade>.66);
  }
}
let pixels,image,ctx,surface,size,radius,stamps,timer,elapsed=0,previous=0,interval=56;
const littleEndian=new Uint8Array(new Uint32Array([1]).buffer)[0]===1;
function brush(colour,rad,sx,sy){
  const stride=Math.ceil(rad+1),points=[];
  const rgb=littleEndian?(colour&255)<<16|colour&65280|colour>>16:colour<<8;
  for(let j=-stride;j<=stride;j++)for(let i=-stride;i<=stride;i++){
    const alpha=rad+.5-Math.hypot(i-sx,j-sy);
    if(alpha>.03){
      const a=Math.min(255,Math.round(255*alpha));
      points.push(i+j*size,rgb|(littleEndian?a<<24:a));
    }
  }
  return new Int32Array(points);
}
function setup(width){
  size=width;
  surface.width=surface.height=size;
  radius=(size-10)*.5;
  image=ctx.createImageData(size,size);
  pixels=new Uint32Array(image.data.buffer);
  stamps=[];
  for(let c=0;c<colours.length;c++)for(let z=0;z<4;z++){
    const rad=(c<2?1.04:2.08)*(.55+z*.15)*radius/289;
    for(let y=0;y<4;y++)for(let x=0;x<4;x++)
      stamps.push(brush(colours[c],rad,x/4,y/4));
  }
}
function project(){
  const angle=-.31-1.46*Math.sin(elapsed*.000043),sa=Math.sin(angle),ca=Math.cos(angle);
  const mult=4*radius,mid=2*size;
  pixels.fill(0);
  for(let i=0,j=0;i<count;i++,j+=3){
    const X=xyz[j],Y=xyz[j+1],Z=xyz[j+2];
    const z=Z*ca-X*sa,d=z*ct+Y*st;
    if(d<.025)continue;
    const v=z*st-Y*ct;
    const x=(mid+mult*(X*ca+Z*sa))|0,y=(mid+mult*v)|0;
    const tone=tones[i];
    const c=tone<2?tone:Math.min(6,tone+Math.floor(1.65*(1-d)+Math.max(0,-v)*1.25));
    const brushId=c*64+((Math.sqrt(d)*3.96)|0)*16+(y&3)*4+(x&3);
    const buf=stamps[brushId],pos=(x>>2)+(y>>2)*size;
    for(let p=0;p<buf.length;p+=2) pixels[pos+buf[p]]=buf[p+1];
  }
  ctx.putImageData(image,0,0);
}
function tick(){
  const now=performance.now();
  elapsed+=Math.min(150,now-previous);
  previous=now;
  project();
  // Interval includes drawing time. Back off on slow hardware without changing rotation speed.
  const cost=performance.now()-now;
  timer=setTimeout(tick,Math.max(interval-cost,7*cost));
}
function message({data}){
  clearTimeout(timer);
  if(data.canvas){surface=data.canvas;ctx=surface.getContext('2d',{alpha:true})}
  if(data.size!==size){setup(data.size);project()}
  if(data.run){previous=performance.now();interval=data.delay;timer=setTimeout(tick,interval)}
}
if(typeof document==='undefined')self.onmessage=message;
else {
  // Older browsers can draw the same map once without a persistent animation loop.
  const canvas=document.getElementById('earth');
  if(canvas)message({data:{canvas,size:540,run:false}});
}
})();
