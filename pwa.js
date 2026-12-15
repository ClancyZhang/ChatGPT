// This file and the installation dialog are omitted from the single-file download.
(() => {
  const web = location.protocol === 'https:' || location.protocol === 'http:';
  if(!web) return;
  let promptEvent, registration;
  let installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  let state = 'loading', refreshing = false;
  const status = {
    loading: ['正在准备离线星图…','Saving the sky map…'],
    ready: ['星图与图鉴文字已可离线使用','Map and atlas text available offline'],
    failed: ['离线缓存未就绪。请联网刷新，或下载单文件版。','Cache unavailable. Reload online or download the HTML file.'],
    unsupported: ['此浏览器无法缓存应用，可下载单文件版。','App caching is unavailable. Download the HTML file instead.']
  };
  function paint(){
    $('offlineState').textContent=tr(...status[state]);
    $('offlineState').dataset.state=state;
    $('installApp').hidden=installed || !promptEvent;
    $('installHelp').hidden=!!promptEvent && !installed;
    $('installHelp').textContent=installed?tr('已在独立应用中打开。','Running as a standalone app.'):
      tr('安卓 Chrome 浏览器可在 ⋮ 菜单中选「添加到主屏幕」。iPhone 请用 Safari 打开，点「分享」后选「添加到主屏幕」。',
         'In Chrome on Android, open ⋮ and choose Add to Home screen. In Safari on iPhone, tap Share, then Add to Home Screen.');
    $('updateApp').hidden=!registration?.waiting || !navigator.serviceWorker.controller;
    $('appBtn').classList.toggle('hasUpdate',!$('updateApp').hidden);
  }
  function verify(worker){
    if(!worker)return;
    const channel=new MessageChannel();
    const timeout=setTimeout(()=>{state='failed';paint()},6000);
    channel.port1.onmessage=e=>{
      clearTimeout(timeout);
      state=e.data?'ready':'failed';
      paint();
      channel.port1.close();
    };
    worker.postMessage('check',[channel.port2]);
  }
  $('appBtn').hidden=false;
  $('appBtn').onclick=()=>{
    paint();
    openDialog('appDialog');
    verify(registration?.active);
    if(registration && navigator.onLine)registration.update().catch(()=>{});
  };
  window.addEventListener('beforeinstallprompt',e=>{
    e.preventDefault();promptEvent=e;paint();
  });
  $('installApp').onclick=async()=>{
    if(!promptEvent)return;
    const pending=promptEvent;
    promptEvent=null;
    try{await pending.prompt()}catch{/* Show the browser menu alternative. */}
    paint();
  };
  window.addEventListener('appinstalled',()=>{installed=true;promptEvent=null;paint()});
  if(!('serviceWorker' in navigator)||!window.isSecureContext){state='unsupported';paint();return}
  $('updateApp').onclick=()=>{
    if(!registration?.waiting)return;
    if(!document.getElementById('culture').hidden&&!confirm(tr('刷新会清除未保存的本次输入，确认更新？','Unsaved inputs will be lost. Update now?')))return;
    refreshing=true;
    registration.waiting.postMessage('activate');
  };
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(refreshing){location.reload();return}
    verify(navigator.serviceWorker.controller);
  });
  navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>{
    registration=reg;
    const watch=()=>{
      const worker=reg.installing;
      worker?.addEventListener('statechange',()=>{
        if(worker.state==='redundant' && !reg.active)state='failed';
        paint();
      });
    };
    watch();reg.addEventListener('updatefound',watch);
    paint();
    return navigator.serviceWorker.ready;
  }).then(reg=>verify(reg.active)).catch(()=>{state='failed';paint()});
})();
