/* THỬ TÍNH: mọi con số do máy tính theo đúng công thức của Master Insight và file tạm tính lương, không qua AI. */
var CT_THEM={fiber:'C2.1.2',mytv:'C2.1.3',mesh:'C2.1.4.1',cam:'C2.1.4.2',myvnpt:'C1.4.3',rmf:'C3.12',rmt:'C3.13'};
var TEN_THEM={fiber:'Fiber',mytv:'MyTV',mesh:'Mesh',cam:'Camera',myvnpt:'báo hỏng qua My VNPT',gh:'gia hạn tập tháng này',gh1:'gia hạn tập tháng trước',rmf:'Fiber rời mạng',rmt:'MyTV rời mạng'};
function quyDoi(ma,giao,th){
  if(ma==='C3.12'||ma==='C3.13')return th<=0?1.3:Math.min(1.3,giao/th);
  var tl=th/giao;if(ma.indexOf('C2.')===0)return tl<1?0.5+0.5*tl:Math.min(1.3,tl);return Math.min(1.3,tl);
}
function thuDiem(G,ma,them){
  var c=G.data.snap.ca_nhan[ma];if(!c)return null;var tong=0,ds=[],cs=G.data.snap.chi_so,j=cs.don_vi.indexOf(ma);
  var gt=function(k){var d=cs.dong.filter(function(x){return x.ma===k})[0];return d&&j>=0?d.gt[j]:null};
  c.dong.forEach(function(d){
    if(d.loai==='tong'){tong=d.kq;return}if(d.loai!=='ct'||typeof d.kq!=='number')return;
    var w=d.qd?d.kq/d.qd:0,moi=null,th=d.th;
    Object.keys(CT_THEM).forEach(function(k){if(CT_THEM[k]===d.ma&&them[k]&&typeof d.giao==='number'&&d.giao>0){th=(+d.th||0)+them[k];moi=quyDoi(d.ma,d.giao,th)}});
    if(d.ma==='C3.11'&&(them.gh||them.gh1)){var a=gt('GH_T_PT'),b=gt('GH_T_TC'),e=gt('GH_T1_PT'),f=gt('GH_T1_TC');
      if(a&&e){th=0.7*Math.min(1,(b+(them.gh||0))/a)+0.3*Math.min(1,(f+(them.gh1||0))/e);moi=Math.min(1.3,th/d.giao)}}
    if(moi!==null)ds.push({ma:d.ma,ten:d.ten.trim(),giao:d.giao,cu:d.th,moi:th,qdCu:d.qd,qdMoi:moi,cong:w*(moi-d.qd),het:moi>=1.3&&d.qd>=1.3});
  });
  return {cu:tong,moi:tong+ds.reduce(function(a,x){return a+x.cong},0),ds:ds};
}
function hangGH(g,ts,t,t1){
  var a=g.canT?t/g.canT:0,b=g.canT1?t1/g.canT1:0,nho=g.quy_mo<120;
  if(!(g.quy_mo>=10))return ['Không xét',0];
  if(a>=ts.pX1&&b>=ts.pX2)return ['Xuất sắc',nho?ts.pTX1:ts.pTX2];if(a>=ts.pD1&&b>=ts.pD2)return ['Đạt',nho?ts.pTD1:ts.pTD2];return ['Chưa đạt',0];
}
function thuTien(L,ma,them,o){ // o: {gia, thang, ttn, lap}
  var n=L.nv[ma];if(!n)return null;var t=L.ts,ds=[],E=+n.bac_tb||0;o=Object.assign({},o);o.gia=o.gia||t.pVDg;o.thang=o.thang||12;   // chưa chọn gói thì lấy gói ví dụ
  var f=them.fiber||0;if(f){
    var M=o.gia/(1+t.pVAT),q=Math.min(M,t.pTran)*t.pTyLe,r=M*o.thang*(o.thang>=12?t.pTT12:o.thang>=3?t.pTT3:0),k=0,bac=0;
    for(var i=1;i<=f;i++){var p=E+i,hs=p>=t.pB3?t.pK3:p>=t.pB2?t.pK2:p>=t.pB1?t.pK1:0;bac=hs;k+=M<t.pTran?M*hs:(M-t.pTran)*t.pVuot}
    ds.push([f+' Fiber: lương cước tháng',q*f]);if(r)ds.push(['Trả trước '+o.thang+' tháng',r*f]);if(k)ds.push(['Khuyến khích sản lượng'+(bac?' (lên bậc +'+Math.round(bac*100)+'%)':''),k]);if(o.lap)ds.push(['Tự lắp '+f+' Fiber đúng hạn',f*t.pL0]);
  }
  [['mytv','MyTV',t.pL1||45000],['mesh','Mesh',t.pL2||75000],['cam','Camera trong nhà',t.pL3||75000]].forEach(function(x){var c=them[x[0]]||0;if(!c)return;var d=o.ttn&&x[0]!=='mytv'?t.pTTN:t.pDV;
    ds.push([c+' '+x[1]+(o.ttn&&x[0]!=='mytv'?' trả một lần':' kèm gói')+' × '+so0(d)+'đ',c*d]);if(o.lap)ds.push(['Tự lắp '+c+' '+x[1]+' đúng hạn',c*x[2]])});
  var g=n.gh;if((them.gh||them.gh1)&&g&&g.canT){
    if(them.gh)ds.push(['Tạo đơn '+them.gh+' gia hạn Fiber từ 12 tháng',them.gh*t.pG12]);
    var c=hangGH(g,t,g.daT,g.daT1),m=hangGH(g,t,g.daT+(them.gh||0),g.daT1+(them.gh1||0));if(m[1]!==c[1])ds.push(['Thưởng gia hạn hạng '+m[0],m[1]-c[1]]);}
  return {cu:n.tong,them:ds.reduce(function(a,x){return a+x[1]},0),ds:ds};
}
