(()=>{
 const notice=document.querySelector('.cookie-notice');
 if(!notice)return;
 const key='kt-cookie-notice-1';
 try{if(localStorage.getItem(key)==='accepted')return}catch{}
 notice.hidden=false;
 notice.querySelector('button').onclick=()=>{
  try{localStorage.setItem(key,'accepted')}catch{}
  notice.hidden=true;
 };
})();
