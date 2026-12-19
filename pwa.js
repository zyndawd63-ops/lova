(() => {
  "use strict";
  const status=document.createElement("div");
  status.id="lova-connectivity-status";
  status.setAttribute("role","status");
  status.setAttribute("aria-live","polite");
  status.style.cssText="position:fixed;z-index:1000;inset:auto 12px 12px 12px;max-width:520px;margin:auto;padding:10px 14px;border:1px solid #d9dfc8;border-radius:12px;background:#f7f6ef;color:#465333;font:12px/1.7 system-ui,sans-serif;box-shadow:0 6px 24px #00000012;display:flex;align-items:center;justify-content:center;gap:10px;text-align:center";
  const message=document.createElement("span");
  const install=document.createElement("button");
  install.type="button";install.textContent="تثبيت تطبيق LOVA";
  install.style.cssText="border:0;border-radius:8px;padding:8px 12px;background:#596b3d;color:#fff;font:inherit;font-weight:700;cursor:pointer;white-space:nowrap";
  status.append(message,install);document.body.append(status);
  let installPrompt=null;
  const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!window.MSStream;
  const update=()=>{
    message.textContent=navigator.onLine
      ?"تتطلب LOVA اتصالاً نشطاً بالإنترنت. تُحفظ مشاريعك محلياً على جهازك."
      :"لا يوجد وضع عمل دون اتصال. أعد الاتصال بالإنترنت لمتابعة استخدام LOVA.";
  };
  window.addEventListener("online",update);
  window.addEventListener("offline",update);
  update();
  window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();installPrompt=event;install.hidden=false;});
  window.addEventListener("appinstalled",()=>{installPrompt=null;install.hidden=true;message.textContent="تم تثبيت تطبيق LOVA. يلزم اتصال بالإنترنت لاستخدام المنصة.";});
  install.addEventListener("click",async()=>{
    if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;return;}
    if(isIOS)message.textContent="لتثبيت LOVA على iPhone: اضغط مشاركة في Safari ثم اختر «إضافة إلى الشاشة الرئيسية».";
    else message.textContent="افتح قائمة المتصفح ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».";
  });
  install.hidden=!isIOS;
  if("serviceWorker" in navigator){
    window.addEventListener("load",async()=>{
      try{
        const registrations=await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map(registration=>registration.unregister()));
      }catch(error){console.warn("LOVA service worker cleanup failed:",error);}
      try{
        const keys=await caches.keys();
        await Promise.all(keys.filter(key=>key.startsWith("lova-")).map(key=>caches.delete(key)));
      }catch(error){console.warn("LOVA cache cleanup failed:",error);}
    },{once:true});
  }
})();
