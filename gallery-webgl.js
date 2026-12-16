/* Genuine WebGL geometry and 3-D perspective projection for the portfolio gallery. */
(() => {
  "use strict";
  function createPortfolioScene(canvas) {
    let gl;
    try { gl=canvas.getContext("webgl",{alpha:false,antialias:true,powerPreference:"low-power"}); } catch { return null; }
    if(!gl) return null;
    function shader(type,source){
      const s=gl.createShader(type);
      gl.shaderSource(s,source);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);return null;}
      return s;
    }
    const vs=shader(gl.VERTEX_SHADER,`
      attribute vec3 aWorld;
      attribute vec3 aColor;
      uniform vec4 uCamera;
      varying vec3 vColor;
      varying float vDepth;
      void main(){
        vec3 p=aWorld-vec3(uCamera.x,0.0,uCamera.y);
        float z=max(0.1,-p.z);
        float f=1.8;
        gl_Position=vec4(p.x*f/uCamera.z,p.y*f,(z-0.08)*0.998,z);
        vColor=aColor;
        vDepth=z;
      }`);
    const fs=shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec3 vColor;
      varying float vDepth;
      void main(){
        float shade=clamp(1.17-vDepth*0.053,0.22,1.0);
        gl_FragColor=vec4(mix(vec3(0.022,0.045,0.032),vColor,shade),1.0);
      }`);
    if(!vs||!fs)return null;
    const p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))return null;
    const a=gl.getAttribLocation(p,"aWorld"), c=gl.getAttribLocation(p,"aColor"), cam=gl.getUniformLocation(p,"uCamera");
    const b=gl.createBuffer();gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,b);
    gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(c,3,gl.FLOAT,false,24,12);
    gl.enableVertexAttribArray(a);gl.enableVertexAttribArray(c);gl.enable(gl.DEPTH_TEST);
    function station(index){return [index*2.2,0,-Math.cos(index*0.85)*0.45];}
    function camera(position){return [position*2.2,4.1-Math.cos(position*0.85)*0.45];}
    function project(x,y,z,position){
      const [cx,cz]=camera(position), d=cz-z;
      const aspect=canvas.clientWidth/(canvas.clientHeight||1);
      return {x:50+50*(x-cx)*1.8/(d*aspect),y:50-50*y*1.8/d,d};
    }
    function resize(){
      const dpr=Math.min(1.8,window.devicePixelRatio||1);
      const w=Math.max(1,Math.round(canvas.clientWidth*dpr)),h=Math.max(1,Math.round(canvas.clientHeight*dpr));
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      gl.viewport(0,0,w,h);
    }
    const grid=[.12,.29,.19], rail=[.26,.52,.32], selected=[.66,.96,.50], dim=[.19,.39,.25];
    function draw(position,index){
      if(gl.isContextLost())return;
      resize();
      const data=[];
      function line(a,b,col){data.push(...a,...col,...b,...col);}
      function rect(x,y,z,w,h,col){
        const a=[x-w/2,y-h/2,z],b=[x+w/2,y-h/2,z],c=[x+w/2,y+h/2,z],d=[x-w/2,y+h/2,z];
        line(a,b,col);line(b,c,col);line(c,d,col);line(d,a,col);
      }
      const [cx,cz]=camera(position);
      for(let n=-16;n<=16;n++) {
        const x=Math.round(cx/0.5)*0.5+n*.5;
        line([x,-1.38,-10],[x,-1.38,cz-.18],grid);
      }
      for(let z=-10;z<cz-.2;z+=.55){line([cx-15,-1.38,z],[cx+15,-1.38,z],grid);}
      for(const z of [-.45,.45])line([-.95,-1.26,z],[16.35,-1.26,z],rail);
      for(let i=0;i<8;i++){
        const [x,y,z]=station(i), col=i===index?selected:dim;
        const corner=[[-.94,-1.02],[.94,-1.02],[.94,.97],[-.94,.97]];
        rect(x,y-.025,z,1.88,1.99,col);
        rect(x,y-.025,z-.36,1.88,1.99,col);
        corner.forEach(([dx,dy])=>line([x+dx,y+dy,z],[x+dx,y+dy,z-.36],col));
        line([x,-1.05,z],[x,-1.30,z],col);
        for(let k=0;k<32;k++){
          const t=k*Math.PI/16,n=(k+1)*Math.PI/16;
          line([x+.99*Math.cos(t),-1.29,z+.69*Math.sin(t)],[x+.99*Math.cos(n),-1.29,z+.69*Math.sin(n)],col);
        }
      }
      gl.clearColor(.027,.064,.041,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(cam,cx,cz,canvas.width/canvas.height,0);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.LINES,0,data.length/6);
    }
    return {project,station,draw,resize,destroy(){gl.deleteBuffer(b);gl.deleteProgram(p);gl.deleteShader(vs);gl.deleteShader(fs);}};
  }
  window.createPortfolioScene=createPortfolioScene;
})();
