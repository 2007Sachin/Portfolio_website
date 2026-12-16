document.querySelectorAll('[data-optional-link]').forEach(async a=>{
  try{
    const r=await fetch(a.href,{method:'HEAD'});
    if(r.ok&&!((r.headers.get('content-type')||'').includes('text/html')))a.hidden=false;
  }catch{}
});
const trailer=document.querySelector('[data-story-trailer]');
if(trailer){
  const video=trailer.querySelector('video');
  const fallback=trailer.querySelector('[data-trailer-fallback]');
  (async()=>{try{
    const src=video.querySelector('source').dataset.src;
    const status=await fetch(src,{method:'HEAD'});
    if(!status.ok||!((status.headers.get('content-type')||'').includes('video/')))return;
    const poster=await fetch(video.dataset.poster,{method:'HEAD'});
    if(poster.ok)video.poster=video.dataset.poster;
    const captions=video.querySelector('track'),track=await fetch(captions.dataset.src,{method:'HEAD'});
    if(track.ok)captions.src=captions.dataset.src;
    video.querySelector('source').src=src;
    video.addEventListener('error',()=>{video.hidden=true;fallback.hidden=false;});
    video.hidden=false;fallback.hidden=true;video.load();
  }catch{}})();
}
