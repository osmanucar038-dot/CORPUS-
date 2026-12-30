// Telefon özellikleri: hatırlatma bildirimi, dosya paylaşma, Android geri tuşu. Tarayıcıda devreye girmez.
import{Capacitor}from"@capacitor/core";import{App}from"@capacitor/app";import{Filesystem,Directory,Encoding}from"@capacitor/filesystem";import{Share}from"@capacitor/share";import{LocalNotifications as N}from"@capacitor/local-notifications";
if(Capacitor.isNativePlatform()){
  const no=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)%2000000000+1};
  const sil=async()=>{const{notifications:L}=await N.getPending();if(L.length)await N.cancel({notifications:L.map(x=>({id:x.id}))})};
  let sira=Promise.resolve();
  const yerel={
    async bildirimIzni(){try{if((await N.checkPermissions()).display!=="granted")await N.requestPermissions()}catch(e){}},
    bildirimSil:sil,
    bildirimKur(L){return sira=sira.catch(()=>{}).then(async()=>{await sil();const s=Date.now(),B=L.filter(r=>!r.done&&r.at&&Date.parse(r.at)>s).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)).slice(0,50);
      if(B.length&&(await N.checkPermissions()).display==="granted")await N.schedule({notifications:B.map(r=>({id:no(r.id||r.text+r.at),title:"CORPUS Solo",body:r.text,schedule:{at:new Date(r.at),allowWhileIdle:true}}))})})},
    async dosya(f){const ad=f.name.replace(/[^\w.-]/g,"_"),{uri}=await Filesystem.writeFile({path:ad,data:await f.text(),directory:Directory.Cache,encoding:Encoding.UTF8});try{await Share.share({files:[uri],dialogTitle:f.name})}catch(e){if(/cancel/i.test(e?.message||""))return false;throw e}return true}
  };
  window.soloYerel=yerel;
  App.addListener("backButton",()=>{if(!window.solo?.geri?.())App.exitApp()});
}
