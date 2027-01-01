/* Phần nối với Google Script. Mật khẩu không rời khỏi máy này: chỉ gửi đi khóa suy ra từ mật khẩu; số liệu nhận về là bản mã hóa, giải mã ngay trên máy.
   Công việc, BSC giữ lại (dạng mã hóa) để xem khi mất mạng; thu nhập thì không. */
var MC=(function(){
  var B={},LUU='ttn3',NHO='tk_nho',KHO=null,VONG=600000,VONG_CU=300000,E=new TextEncoder(),TD=new TextDecoder(),C=window.crypto&&crypto.subtle;
  var MAY=/Mobi|Android|iPhone/.test(navigator.userAgent)?'điện thoại':'máy tính';
  function kho(){return new Promise(function(r){if(!window.indexedDB)return r(null);var q;try{q=indexedDB.open('ttvt3',1)}catch(e){return r(null)}q.onupgradeneeded=function(){q.result.createObjectStore('k')};q.onsuccess=function(){r(q.result)};q.onerror=function(){r(null)}})}
  async function idb(k,v){KHO=KHO||await kho();if(!KHO)return null;return new Promise(function(r){var q;try{var t=KHO.transaction('k',v===undefined?'readonly':'readwrite'),s=t.objectStore('k');q=v===undefined?s.get(k):v===null?s.delete(k):s.put(v,k)}catch(e){return r(null)}q.onsuccess=function(){r(q.result)};q.onerror=function(){r(null)}})}
  function luu(){return idb(LUU,{t:B.t,u:B.u,k:B.k,d:B.d,v:B.v,luc:B.luc})}
  function loi(t,ma,mang){var e=Error(t);e.ma=ma;e.mang=mang;return e}
  async function goi(viec,o){var r,j;try{r=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(Object.assign({viec:viec,token:B.t,may:MAY},o||{})),redirect:'follow',credentials:'omit',referrerPolicy:'no-referrer'})}catch(e){throw loi('Không nối được máy chủ. Kiểm tra mạng rồi thử lại.',0,1)}
    try{j=await r.json()}catch(e){throw loi('Máy chủ đang bận, thử lại sau.',0,1)}if(j.loi)throw loi(j.loi,j.ma,j.ma>=500);return j}
  function hex(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return ('0'+x.toString(16)).slice(-2)}).join('')}
  function tuHex(h){return new Uint8Array(h.match(/../g).map(function(x){return parseInt(x,16)}))}
  function tu64(s){var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
  function ra64(a){var s='';a.forEach(function(x){s+=String.fromCharCode(x)});return btoa(s)}
  async function suy(mk,muoi,vong){var k=await C.importKey('raw',E.encode(mk),'PBKDF2',false,['deriveBits']),b=new Uint8Array(await C.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:tuHex(muoi),iterations:vong},k,512));return {a:hex(b.slice(0,32)),k:await C.importKey('raw',b.slice(32),'AES-GCM',false,['encrypt','decrypt'])}}
  async function goiLai(mk,o,ma,vong){var muoi=hex(crypto.getRandomValues(new Uint8Array(16))),n=await suy(mk,muoi,vong),iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await C.encrypt({name:'AES-GCM',iv:iv,additionalData:E.encode(ma)},n.k,o)),b=new Uint8Array(12+c.length);b.set(iv);b.set(c,12);return {n:n,gui:{muoi:muoi,moi:n.a,boc:ra64(b),vong:vong}}}
  function mo(k,s,aad){var b=tu64(s);return C.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:E.encode(aad)},k,b.slice(12))}
  async function giai(s,loai){var b=await mo(B.k,s,B.u.ma+'|'+loai);return JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text())}
  function xet(mk,u){var kd=boDau(mk),ho=boDau(u.ten).split(' '),so=u.ma.replace(/\D/g,'');return [['Ít nhất 8 ký tự',mk.length>=8],['Có chữ hoa và chữ thường',/[A-Z]/.test(mk)&&/[a-z]/.test(mk)],['Có chữ số',/\d/.test(mk)],['Có ký tự đặc biệt như ! @ # ?',/[^A-Za-z0-9\s]/.test(mk)],['Không chứa tên, mã nhân viên, "thuynguyen", "vnpt"',mk.length>0&&!/thuynguyen|vnpt/.test(kd)&&kd.indexOf(so)<0&&kd.indexOf(ho[ho.length-1]+'@')<0&&kd.indexOf(ho.join(''))<0]]}
  async function moBoc(boc,k,ma){var o=JSON.parse(TD.decode(await mo(k,boc,ma)));B.u=o.u;B.k=await C.importKey('raw',tu64(o.k),'AES-GCM',false,['decrypt']);return o}
  return {web:true,matMang:false,
    loiMo:'',
    daLuu:async function(){var l=await idb(NHO);return l?{ma:l.ma,ten:l.ten}:null},
    quenLuu:function(){return idb(NHO,null)},
    dangNhap:async function(ma,mk,nhoTk){if(!C||!window.DecompressionStream)throw loi('Trình duyệt quá cũ. Cập nhật Chrome, hoặc iPhone từ iOS 16.4.');ma=ma.trim().toUpperCase();
      var l=await idb(NHO),s,r;if(!mk){if(!l||l.ma!==ma)throw loi('Nhập mật khẩu.');s={a:l.a,k:l.k};try{r=await goi('dang-nhap',{ma:ma,a:s.a})}catch(e){if(e.ma===401||e.ma===403){await idb(NHO,null);throw loi('Mật khẩu đã lưu không còn đúng. Nhập mật khẩu mới.',401)}throw e}}
      else{var m=await goi('muoi',{ma:ma});s=await suy(mk,m.muoi,m.vong||VONG_CU);r=await goi('dang-nhap',{ma:ma,a:s.a})}B={t:r.token,boc:r.boc,s:s,mk:mk,nho:!!nhoTk,vong:m&&m.vong?VONG:VONG_CU};await moBoc(r.boc,s.k,ma);
      if(m&&m.vong<VONG&&!r.phaiDoi)try{var g=await goiLai(mk,new Uint8Array(await mo(s.k,r.boc,ma)),ma,VONG),q=await goi('doi-mat-khau',Object.assign({a:s.a,nang:1},g.gui));B.t=q.token;s=g.n}catch(e){}   // CR-131: tài khoản loại cũ tự nâng số vòng, mật khẩu giữ nguyên
      await idb(LUU,null);if(!r.phaiDoi){await idb(NHO,nhoTk?{ma:ma,ten:B.u.ten,a:s.a,k:s.k}:null);B.s=B.mk=B.boc=null;await luu()}return {token:'web',user:B.u,phaiDoi:r.phaiDoi}},
    khoiPhuc:async function(){this.loiMo='';var l=await idb(LUU);if(!l||!l.t)return null;B={t:l.t,u:l.u,k:l.k,d:l.d,v:l.v,luc:l.luc};
      try{var r=await goi('phien');if(r.phaiDoi)return null;return {token:'web',user:B.u,phaiDoi:false}}catch(e){if(e.mang){if(B.d&&Date.now()-B.luc<7*864e5){this.matMang=true;return {token:'web',user:B.u,phaiDoi:false}}}else{B={};await idb(LUU,null);if(/máy khác/.test(e.message))this.loiMo=e.message;else{var n=await idb(NHO);if(n)try{return await this.dangNhap(n.ma,'',true)}catch(x){this.loiMo=x.message}}}return null}},
    tai:async function(){if(this.matMang&&!B.g)B.g=await giai(B.d,'goi');else if(!this.matMang){var r=await goi('goi',{loai:'goi'});B.g=await giai(r.d,'goi');B.d=r.d;B.v=r.v;B.luc=Date.now();await luu()}
      if(this.matMang){B.tb=B.tk=[];return}var T=B.g.ten,t=await Promise.all([B.u.chu?goi('thong-bao'):{ds:[]},B.u.chu?goi('tai-khoan'):{ds:[]}]);
      B.tb=t[0].ds.map(function(x){return {luc:x[0],ten:T[x[1]]||x[1],viec:x[2],canh:x[3],may:x[4]}});B.tk=this.xepTk(t[1].ds)},
    xepTk:function(ds){var T=B.g.ten,V=B.g.cv,o={};ds.forEach(function(x){o[x.ma]=x});return Object.keys(T).filter(function(m){return o[m]}).map(function(m){return Object.assign({ten:T[m],cv:V[m]},o[m])})},
    taiLuong:async function(moi){if(!B.l||moi)B.l=await giai((await goi('goi',{loai:'luong'})).d,'luong');return B.l},
    moi:async function(){if(!B.g)return false;try{var r=await goi('phien');this.matMang=false;return r.v!==B.v}catch(e){if(e.ma===401)throw Error(e.message);return false}},
    xetMatKhau:function(tk,mk){return xet(mk,B.u)},
    doiMatKhau:async function(tk,cu,moi){if(xet(moi,B.u).some(function(x){return !x[1]}))throw loi('Mật khẩu mới chưa đủ mạnh.');if(moi===(B.mk||cu))throw loi('Mật khẩu mới phải khác mật khẩu cũ.');
      var ma=B.u.ma,s=B.s,boc=B.boc,vong=B.vong;if(!s){var m=await goi('muoi',{ma:ma});vong=m.vong?VONG:VONG_CU;s=await suy(cu,m.muoi,m.vong||VONG_CU);var r0;try{r0=await goi('dang-nhap',{ma:ma,a:s.a})}catch(e){throw e.ma===401?loi('Mật khẩu hiện tại không đúng.',400):e}boc=r0.boc;goi('thoat');B.t=r0.token}
      var g=await goiLai(moi,new Uint8Array(await mo(s.k,boc,ma)),ma,vong),n=g.n;
      var r=await goi('doi-mat-khau',Object.assign({a:s.a},g.gui));B.t=r.token;var cl=await idb(NHO);if(B.nho||cl&&cl.ma===ma)await idb(NHO,{ma:ma,ten:B.u.ten,a:n.a,k:n.k});B.s=B.mk=B.boc=null;await luu();return {ok:1}},
    goi:function(){return B.g.goi},cs:function(){return B.g&&B.g.cs||{muc:[]}},link:function(){return B.g&&B.g.lk||{}},xuHuong:function(){return B.g.xh},luong:function(){return B.l||{nv:{},ts:{},goi:[]}},thongBao:function(){return B.tb||[]},taiKhoan:function(){return B.tk||[]},
    datLai:async function(tk,ma){await goi('dat-lai',{ma:ma});try{B.tk=this.xepTk((await goi('tai-khoan')).ds)}catch(e){}},
    bao:async function(h,t,k2){ // CR-141: báo hỏi đáp về Giám đốc, mã hóa ngay trên máy này; lỗi thì bỏ qua, không làm phiền người dùng
      var k=B.g&&B.g.lk&&B.g.lk.kb;if(!k||this.matMang)return;B.ch=(B.ch||[]).concat([{h:h.slice(0,500),t:t.slice(0,7000),k:k2?1:0}]).slice(-10);if(B.cb)return;B.cb=1;
      try{var key=await C.importKey('raw',tu64(k),'AES-GCM',false,['encrypt']);while(B.ch.length){var iv=crypto.getRandomValues(new Uint8Array(12)),o=B.ch[0],s=function(n){return E.encode(JSON.stringify({h:o.h,t:o.t.slice(0,n),k:o.k}))},b=s(3000),n=3000;while(b.length>4700){n-=300;b=s(n)}
        var c=new Uint8Array(await C.encrypt({name:'AES-GCM',iv:iv,additionalData:E.encode(B.u.ma+'|bao')},key,b)),x=new Uint8Array(12+c.length);x.set(iv);x.set(c,12);await goi('bao',{d:ra64(x)});B.ch.shift()}}catch(e){}B.cb=0},
    thoat:function(){goi('thoat').catch(function(){});B={};idb(LUU,null)}
  };
})();
