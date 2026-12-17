/* Read-only release counters; keep one set of download rows and use Pages as fallback. */
(async()=>{'use strict';
const status=document.getElementById('release-feed-status');
if(!status)return;
const tag='v5.0.0-preview.2',repo='HEXB00/hexb00.github.io';
const names=new Set(['HEXBOO-Complete-5.0.0-beta8-alpha10.zip','HEXBOO-Linux-Installer-5.0.0-beta8.tar.gz','HEXBOO-Linux-Update-5.0.0-beta8.tar.gz','HEXBOO-TV-Next-5.0.0-alpha10.apk']);
try{
 const res=await fetch('https://api.github.com/repos/'+repo+'/releases/tags/'+tag,{credentials:'omit',headers:{Accept:'application/vnd.github+json'}});
 if(!res.ok)throw Error('HTTP '+res.status);
 const r=await res.json();
 if(r.draft||r.tag_name!==tag||!r.published_at||!Array.isArray(r.assets))throw Error('unpublished');
 let total=0, matched=0;
 for(const a of r.assets){
  if(!names.has(a.name)||a.state!=='uploaded'||!Number.isSafeInteger(a.download_count)||a.download_count<0)continue;
  const u=new URL(a.browser_download_url);
  if(u.origin!=='https://github.com'||u.pathname!=='/'+repo+'/releases/download/'+tag+'/'+a.name)continue;
  const links=[...document.querySelectorAll('#downloads a[download]')].filter(e=>e.getAttribute('href')?.split('/').pop()===a.name);
  if(!links.length)continue;
  for(const link of links){link.href=u.href;link.removeAttribute('download');const row=link.closest('.download-row,.download-top');if(row){const p=document.createElement('span');p.className='small muted';p.textContent=a.download_count.toLocaleString('de-DE')+' GitHub-Downloads';row.querySelector('div')?.append(p);}}
  matched++;total+=a.download_count;
 }
 status.textContent=matched===names.size?' '+total.toLocaleString('de-DE')+' GitHub-Dateidownloads dieser Ausgabe (keine Nutzerzahl).':' GitHub-Statistik teilweise verfügbar; direkte Downloads bleiben verfügbar.';
}catch{status.textContent=' GitHub-Statistik derzeit nicht verfügbar; direkte Downloads bleiben verfügbar.';}
})();
