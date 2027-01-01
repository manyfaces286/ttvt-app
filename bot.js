/* GÁI RƯỢU TRONG APP: nhận ý câu hỏi, số do máy tính. Hỏi đáp được mã hóa rồi báo về Giám đốc (CR-141), không gửi cho AI hay nơi nào khác. */
var SO_CHU={mot:1,hai:2,ba:3,bon:4,tu:4,nam:5,sau:6,bay:7,tam:8,chin:9,muoi:10};
function tachThem(q,q0){
  var o={},re=/(\d+|mot|hai|ba|bon|nam|sau|bay|tam|chin|muoi)\s*(?:cai|thue bao|tb|don|bo|thiet bi|luot|con)?\s*(wifi mesh|home mesh|mesh|home cam(?:era)?|camera|cam|mytv|my tv|tivi|fiber(?:vnn)?|internet|gia han|ghtt|bao hong|my ?vnpt|roi mang mytv|roi mang)/g,m,co=0;
  while((m=re.exec(q))){var n=SO_CHU[m[1]]||+m[1],t=m[2],k=/mesh/.test(t)?'mesh':/cam/.test(t)?'cam':/roi mang mytv/.test(t)?'rmt':/roi mang/.test(t)?'rmf':/my ?vnpt|bao hong/.test(t)?'myvnpt':/tv|tivi/.test(t)?'mytv':/gia han|ghtt/.test(t)?(/thang truoc|t\s?\+\s?1/.test(q0||q)?'gh1':'gh'):'fiber';if(n>0&&n<=300){o[k]=(o[k]||0)+n;co=1}}
  return co?o:null;
}
function keThem(o){return Object.keys(o).map(function(k){return o[k]+' '+TEN_THEM[k]}).join(', ')}
function timNguoi(q,ds){ // chỉ tìm trong người được quyền xem
  var x=ds.filter(function(n){return q.indexOf(boDau(n.ten))>=0});if(x.length===1)return x[0];
  var tu=' '+q+' ';x=ds.filter(function(n){var h=boDau(n.ten).split(' ');return new RegExp('(anh|chi|em|cho|cua|ban) '+h[h.length-1]+'[ ,?.]').test(tu)||tu.indexOf(' '+h.slice(-2).join(' ')+' ')>=0});
  return x.length===1?x[0]:x.length>1?{nhieu:x}:null;
}
/* CR-142: đọc thời gian trong câu. T12, Th12, T.12, T12/2026, 12/2026, tháng mười hai đều là tháng 12. Trả {q: câu đã chuẩn hóa, ky:'202612'|'', hoi: lý do phải hỏi lại}. */
var SO_THANG={gieng:1,mot:1,hai:2,ba:3,bon:4,tu:4,nam:5,sau:6,bay:7,tam:8,chin:9,muoi:10,'muoi mot':11,'muoi hai':12,chap:12};
function thangLui(k,n){var d=new Date(+k.slice(0,4),+k.slice(4)-1-n,1);return d.getFullYear()+('0'+(d.getMonth()+1)).slice(-2)}
function docThang(q,nay,cau){
  var ds=[],hoi='',them=function(t,n){t=+t;n=n?+n:0;if(n&&n<100)n+=2000;if(t<1||t>12){hoi='không có tháng '+t;return}var k=(n||+nay.slice(0,4)-(t>+nay.slice(4)?1:0))+('0'+t).slice(-2);if(ds.indexOf(k)<0)ds.push(k)};
  var goc=String(cau).normalize('NFC').toLowerCase(),khongDau=boDau(goc)===goc;
  if(/tháng sau/.test(goc)||khongDau&&/thang sau\b/.test(q)){hoi='em chưa có số của tháng sau';q=q.replace(/thang sau\b/g,' ')}
  else if(khongDau||/tháng\s+(mười|giêng|chạp|một|hai|ba|bốn|tư|năm|sáu|bảy|tám|chín)(?=[\s,.?!]|$)/.test(goc))q=q.replace(/\bthang (muoi mot|muoi hai|gieng|chap|mot|hai|ba|bon|tu|nam|sau|bay|tam|chin|muoi)\b(?! (?:nay|truoc|tinh|long|\d))/g,function(x,c){return 'thang '+SO_THANG[c]});
  q=q.replace(/\bt\s?\+\s?1\b/g,'het han thang truoc gh1').replace(/\b(?:thang|thg|th|t)[\s.]{0,2}(\d{1,2})(?!\d)(?:\s?[\/.\-]\s?(\d{4}|\d{2})(?!\d)|\s?nam (\d{4}))?/g,function(x,t,n,m){them(t,n||m);return ' '})
   .replace(/(^|[^\d\/])(\d{1,2})[\/\-](20\d\d)(?!\d)/g,function(x,a,t,n){them(t,n);return a+' '});
  if(ds.length)q=q.replace(/(\s(?:va|voi|,|den|so voi)\s+)(\d{1,2})(?=\s|$)(?! (?:mesh|cam|fiber|mytv|gia han|thue bao|tb|cai))/g,function(x,a,t){if(+t>=1&&+t<=12)them(t);return a});
  if(/thang (truoc nua|kia)|\b(2|hai) thang truoc/.test(q)){ds.push(thangLui(nay,2));q=q.replace(/(2|hai) thang truoc|thang (truoc nua|kia)/g,' ')}
  else if(/thang (truoc|roi|vua roi|vua qua|qua)\b/.test(q)&&!/gh1/.test(q)){ds.push(thangLui(nay,1));q=q.replace(/thang (truoc|roi|vua roi|vua qua|qua)\b/g,' ')}
  else if(/thang (nay|hien tai)/.test(q)){ds.push(nay);q=q.replace(/thang (nay|hien tai)/g,' ')}
  ds=ds.filter(function(x,i){return ds.indexOf(x)===i});
  if(!hoi){if(ds.length>1)hoi='câu hỏi có nhiều tháng';else if(/\bquy (\d|mot|hai|ba|bon|nay|truoc|i|iv|iii|ii)\b/.test(q))hoi='em chưa có số gộp theo quý';else if(/\bnam (\d{4}|nay|ngoai|truoc)\b|ca nam/.test(q)&&!ds.length)hoi='em chưa có số gộp theo năm';else if(/\btuan (nay|truoc|qua|\d)/.test(q))hoi='em chưa có số gộp theo tuần';
    else if(/\b(ngay \d{1,2}|hom qua|hom kia)\b|(^| )\d{1,2}\/\d{1,2}( |$)/.test(q))hoi='em chưa tra được theo từng ngày'}
  return {q:q.replace(/ gh1/g,'').replace(/\s+/g,' ').trim(),ky:ds.length===1?ds[0]:'',ds:ds,hoi:hoi}}
var TEN_CD={tien:'Thù lao',bsc:'Điểm BSC',matdiem:'Chỉ tiêu mất điểm',viec:'Việc cần làm',tongquan:'Tổng quan',ban:'Bán hàng',giahan:'Gia hạn',roimang:'Rời mạng',suachua:'Sửa chữa',lapdat:'Lắp đặt',hoclai:'Hỏng lại',hailong:'Độ hài lòng',suyhao:'Suy hao',thuhoi:'Thu hồi',cauhinh:'Cấu hình tự động',hddt:'Hợp đồng điện tử',kho:'Kho vật tư',ccdc:'Tài sản, CCDC',myvnpt:'My VNPT',doanhthu:'Doanh thu',xuhuong:'Xu hướng'};
/* Chữ em hiểu được khi hỏi số liệu. Còn chữ ngoài danh sách thì hỏi lại, không đoán. */
var CHU_BIET={};'a ai anh ay ban bang bao bat bay ben bi bien biet bn bo bot bsc ca cac cam camera can cao cap cau chay check chi chia cho chot chua chung chuyen co con cong cu cua cung cuoc cuoi da dang danh dat dau day dc den di dia dich diem dien dinh do doanh doi don dong du dung duoc duoi em fiber fibervnn gan gap ghtt gi gia giai giam giao gio giua giup goi gom gui hai han hang hao hay hd hddt het hien hinh ho hoa hoac hoach hoan hoi hom hon hong hop huong insight internet it k ke kem ket kh khac khach khao khich kho khoan khoi khong khuyen kiem ko kpi ky la lai lam lao lap le len lich liet lieu loai loi lon long luc luon luong luot ly ma mang mat may mesh minh mo moi muc muon my mytv nang nao nay nen ngay nghiem nghiep nghin nguoi nha nhan nhap nhat nhau nhe nhiem nhieu nho nhu nhung noi ntn nua o ok ont phai phan phat phia phieu phuc ptm qua quan quang quy ra rang rieng ro roi sach sai sanh sao sap sat sau sla so su sua suy tai tam tang tap tat tb ten thai thang thanh thay the them theo thi thich thiet thieu thong thu thuat thuc thue thuong ti tien tiet tieu tin tinh tivi to toan toi ton tong tot tra tram trang tren trien trieu trong tru trung truoc truong tu tung tuyen tv ty va vang vat vay ve vi viec vien vnpt vnptt voi vu vua vuot wifi xau xem xep xgspon xin xong xu xuong xuyen'.split(' ').forEach(function(x){CHU_BIET[x]=1});
function chuLa(q,ai){var s=' '+q.replace(/[^a-z0-9 ]/g,' ')+' ';if(ai){var h=boDau(ai.ten);s=s.split(h).join(' ');h.split(' ').forEach(function(x){s=s.split(' '+x+' ').join(' ')})}return s.split(/\s+/).filter(function(x){return x.length>1&&!/^\d+$/.test(x)&&!CHU_BIET[x]})}
function botTraLoi(cau,S){ // S: {u,G,L,viec()}
  var q=boDau(cau).replace(/\s+/g,' ').trim(),ds=S.G.data.snap.danh_sach_nv,u=S.u,ai=null;
  if(u.vai!=='nv'){ai=timNguoi(q,ds);if(ai&&ai.nhieu)return {t:'Có '+ai.nhieu.length+' người trùng tên: '+ai.nhieu.map(function(x){return x.ten}).join(', ')+'. Ghi đủ họ tên giúp em nhé.'}}
  var nay=String(S.G.data.snap.meta.ky),th=docThang(q,nay,cau),q0=q;q=th.q;
  var ma=ai?ai.ma:u.ma,ten=ai?ai.ten:'mình',them=tachThem(q,q0),hoiTien=/\btien\b|\bluong\b|thu nhap|thu lao|khuyen khich|\bdong\b/.test(q.replace(/(tu|bien|hop|hoat|chu) dong|so luong|chat luong|luong viec/g,''))||/th[ưƯ]ởng|hoa hồng|đơn giá|tạm tính/i.test(String(cau).normalize('NFC'))||/\b(tien|duoc|khen|muc|tong|xem) thuong\b|\bthuong (tam tinh|thang|cua|bao nhieu)|tam tinh|hoa hong/.test(q)||boDau(cau)===String(cau).normalize('NFC').toLowerCase()&&/\bthuong\b(?! xuyen)/.test(q.replace(/binh thuong/g,'')),hoiDiem=/diem|bsc|chi tieu|%/.test(q);
  if(/mat khau|dang nhap|tai khoan/.test(q))return {t:/quen/.test(q)?'Quên mật khẩu thì dùng đúng Zalo đã nhận tài khoản, nhắn riêng cho em: mật khẩu. Em gửi mật khẩu tạm dùng trong 24 giờ, đăng nhập xong phải đổi ngay.':'Đổi mật khẩu: bấm tên mình ở góc trên bên phải, chọn "Đổi mật khẩu". Mật khẩu cần từ 8 ký tự, có chữ hoa, chữ thường, số và ký tự đặc biệt.',nut:[['Đổi mật khẩu','doimk']]};
  var tc=botTraCuu(cau,q0,S,them,ai);if(tc)return tc;   // CR-145: giá gói cước, chính sách thù lao
  if(!them&&/khuyen mai|khuyen mi|chinh sach|nhan loc|qua tang|tang qua|tang tien|duoc tang|goi cuoc|goi moi|hat de|an tam|tron ven|eco|vip/.test(q)){var cc=csCon(),r1=/hat de/.test(q)?/hat de/:/vip/.test(q)?/vip max/:/eco|tron ven|an tam|canh tranh/.test(q)?/canh tranh/:null,l1=/khuyen m|nhan loc|qua|tang/.test(q)?'km':/goi/.test(q)?'goi':'',lc=cc.filter(function(x){return r1?r1.test(boDau(x.ten)):!l1||x.loai===l1});
    return {t:lc.length?lc.map(function(x){return '<b>'+esc(x.ten)+'</b> ('+hanCS(x)+')'+x.bang.map(function(y){return '<br>• '+esc(y[0])+': '+esc(y[1])}).join('')+(x.loai==='km'?'<br>'+esc(x.luu_y[0]):'')}).join('<br><br>'):'Hiện chưa có chương trình khuyến mại nào còn hạn.',nut:[['Xem đủ điều kiện','cs']]}}
  if(them){
    if(!S.G.data.snap.ca_nhan[ma])return {t:u.vai==='nv'?'Tài khoản này chưa có bảng điểm cá nhân để thử tính.':'Anh chị ghi rõ tên người cần tính giúp em, ví dụ "'+ds[0].ten+' thêm 3 Mesh thì tiền lên bao nhiêu".'};
    var out=[],nut=[];
    if(!hoiTien||hoiDiem){var r=thuDiem(S.G,ma,them);
      out.push('<b>'+esc(ai?ten:u.ten)+': thêm '+esc(keThem(them))+'</b><br>Điểm BSC '+pt(r.cu)+' → <b>'+pt(r.moi)+'</b> ('+(r.moi>=r.cu?'+':'')+so1((r.moi-r.cu)*100,2)+' điểm %).');
      r.ds.forEach(function(d){out.push(esc(d.ten)+': '+(d.ma==='C3.11'?pt(d.cu,1)+' → '+pt(d.moi,1):so1(d.cu)+' → '+so1(d.moi)+' / giao '+so1(d.giao))+(d.qdMoi>=1.3?', đã chạm trần 130%':'')+'.')});nut.push(['Chỉnh số trong Thử tính','thu'])}
    if(hoiTien||!hoiDiem){
      if(!S.L.nv[ma])out.push(u.vai==='tt'&&ai?'Thù lao, khuyến khích của từng người chỉ người đó và Ban giám đốc xem được.':'Chưa có số liệu thù lao, khuyến khích của '+esc(ten)+'.');
      else{var k={ttn:/tra mot lan|ttn|tra thang/.test(q),lap:/tu lap|ca lap|kem lap/.test(q)},m=thuTien(S.L,ma,them,k);
        if(m.ds.length){out.push((hoiDiem?'':'<b>'+esc(ai?ten:u.ten)+': thêm '+esc(keThem(them))+'</b><br>')+'Thù lao, khuyến khích tạm tính tăng <b>'+so0(m.them)+'đ</b>:'+m.ds.map(function(x){return '<br>• '+esc(x[0])+': '+so0(x[1])+'đ'}).join(''));
          if(them.mesh||them.cam){var kh=thuTien(S.L,ma,them,{ttn:!k.ttn,lap:k.lap});out.push('Nếu khách '+(k.ttn?'lấy kèm gói':'trả một lần (TTN)')+' thì thêm '+so0(kh.them)+'đ.')}
          if(!k.lap)out.push('Chưa gồm tiền công lắp. Hỏi thêm "tự lắp" để em cộng vào.');
          if(them.fiber)out.push('Lấy ví dụ gói '+esc(S.L.ts.pVD)+' '+so0(S.L.ts.pVDg)+'đ, trả trước 12 tháng.');nut.push(['Mở Thù lao, khuyến khích','tien'])}
        else out.push('Khoản này không làm thay đổi tiền trong bảng tạm tính.')}}
    return {t:out.join('<br>'),nut:nut};
  }
  var het=/liet ke|tat ca|danh sach|day du|xem het/.test(q),rieng=!!ai||u.vai==='nv',k=hoiTien?'tien':chuDe(q),N=BOT_NHO&&BOT_NHO.u===u.ma?BOT_NHO:null;
  if(!hoiTien){var cc=botCCDC(cau,q0,S,ai,het,hoiDiem,N);if(cc)return cc}   // CR-143: tài sản, CCDC trong HPAS
  // mã thuê bao, serial, mã phiếu: tra thẳng
  var mt=!hoiTien&&(String(cau).match(/[A-Za-z0-9][A-Za-z0-9\-\/_.]{5,}/g)||[]).filter(function(x){return /\d/.test(x)&&!/^(vnpt|ctv)0/i.test(x)&&!/^\d{1,2}\/\d/.test(x)&&!/^th?g?\.?\d{1,2}[\/.\-]\d{2,4}\.?$/i.test(x)})[0];
  if(mt&&S.tim){var kq=S.tim(mt);return {t:kq.length?'<b>'+esc(mt)+'</b>: '+kq.length+' kết quả'+kq.slice(0,het?40:8).map(function(x){return '<br>• '+esc(x[0])+' – <b>'+esc(x[1])+'</b>: '+esc(x[2])}).join(''):'Em không thấy '+esc(mt)+' trong phần số liệu được xem.',nut:[['Mở Tìm','tim']]}}
  if(!k&&/thieu|can them|muon dat|bao nhieu nua|nen lam gi|nang diem|tang diem|mat diem/.test(q))k='matdiem';
  if(!k&&/viec|hom nay|\bgap\b|qua han|sap het|\bton\b/.test(q))k='viec';
  if(k==='tongquan'&&hoiDiem||!k&&(hoiDiem||/\bhang\b|xep/.test(q)))k='bsc';
  // câu nối tiếp chỉ giữ chủ đề cũ khi ngoài tên người ra không còn ý nào khác, tránh trả lời lạc đề
  var moi=!!k;
  var du=(ai?q.split(boDau(ai.ten)).join(' '):q).replace(/\b(con|the|vay|thi|sao|nua|noi|ro|chi|tiet|them|xem|cho|toi|em|minh|cua|anh|ban|ay|do|nay|liet|ke|het|tat|ca|danh|sach|day|du|hon|di|nhe|a|thang|truoc|\d+)\b/g,'').replace(/[^a-z]/g,'');
  if(ai)du=du.replace(new RegExp(boDau(ai.ten).split(' ').join('|'),'g'),'');
  if(!k&&N&&!du&&(ai||het||q||th.ds.length||th.hoi)){k=N.k;if(!ai){ma=N.ma;rieng=N.rieng}q=q+' '+N.q;if(!th.ds.length&&!th.hoi)th.ky=N.ky||''}   // câu nối tiếp: giữ chủ đề, giữ người
  if(!k&&!du&&(ai||/chi tiet|cua toi|cua minh/.test(q)))k='tongquan';
  if(!k&&ai)return {t:'Em chưa rõ anh chị muốn xem phần nào của <b>'+esc(ten)+'</b>. Chọn giúp em:',hoi:['Tổng quan ','Tiền của ','Điểm BSC của ','Gia hạn của ','Rời mạng của ','Việc cần làm của '].map(function(x){return x+ten})};
  if(!k&&!du&&th.ds.length)return {t:'Anh chị muốn xem phần nào của <b>'+kyTen(th.ds[0])+'</b>'+(ai?' của <b>'+esc(ten)+'</b>':'')+'?',hoi:['tien','bsc','ban','giahan','roimang'].map(function(c){return TEN_CD[c]+' tháng '+(+th.ds[0].slice(4))+'/'+th.ds[0].slice(0,4)+(ai?' của '+ten:'')})};
  if(k==='tien'){
    if(u.vai==='tt'&&ma!==u.ma||rieng&&!S.L.nv[ma])return {t:u.vai==='tt'?'Thù lao, khuyến khích của từng người chỉ người đó và Ban giám đốc xem được.':'Chưa có số liệu thù lao, khuyến khích của '+(ai?esc(ten):'tài khoản này')+'.'};
    if(u.vai==='tt'&&!S.L.nv[ma])return {t:'Bảng tạm tính hiện có cho nhân viên kỹ thuật, chưa có công thức cho tổ trưởng.'}}
  if(k){
    var ai2=ai||(rieng&&ma!==u.ma?ds.filter(function(n){return n.ma===ma})[0]:null),cua=ai2?' của '+ai2.ten:u.vai==='nv'?' của tôi':'',cauChuan=function(c,t){return (TEN_CD[c]||c)+(t?' tháng '+(+t.slice(4))+(t.slice(0,4)!==thangLui(nay,0).slice(0,4)&&t!==thangLui(nay,(12+ +nay.slice(4)- +t.slice(4))%12)?'/'+t.slice(0,4):''):'')+cua};
    if(th.hoi){var cn=th.ds.length>1?th.ds.slice(0,4):[nay,thangLui(nay,1)];return {t:'Em cần anh chị xác nhận: '+th.hoi+'. Anh chị muốn xem <b>'+esc((TEN_CD[k]||k).toLowerCase())+'</b> tháng nào?',hoi:cn.map(function(t){return cauChuan(k,t)})}}
    var to=!ai2&&u.vai==='ld'&&/\b(?:to|tn|kttn|thuy nguyen) ?([12])\b/.exec(q0);if(to&&moi)return {t:'Em chưa tách được riêng Tổ '+to[1]+' trong phần hỏi đáp. Anh chị xem toàn Trung tâm, hoặc mở Insight để xem theo tổ. Em trả lời toàn Trung tâm nhé?',hoi:[cauChuan(k,th.ky)]};
    var cung=moi&&!hoiTien&&!hoiDiem&&/ va |,|\/| cung /.test(' '+q+' ')?CHU_DE.filter(function(c){return c[0]!=='ban'&&c[0]!=='tongquan'&&c[1].test(q)}).map(function(c){return c[0]}):[];
    if(cung.length>1)return {t:'Câu này có '+cung.length+' phần. Anh chị muốn xem phần nào trước?',hoi:cung.slice(0,5).map(function(c){return cauChuan(c,th.ky)})};
    var la=chuLa(q0.replace(/\bt\s?\+\s?1\b/g,' ').replace(/\b(thg|th|t)[\s.]{0,2}\d{1,2}\b/g,' ').replace(/thang (muoi mot|muoi hai|gieng|chap|mot|hai|ba|bon|tu|nam|sau|bay|tam|chin|muoi|qua|kia)|\bnam \d{4}/g,' '),ai2);
    if(moi&&la.length)return {t:'Em chưa rõ chữ <b>'+esc(la.slice(0,4).join(' '))+'</b> trong câu. Ý anh chị là <b>'+esc(cauChuan(k,th.ky))+'</b> phải không? Đúng thì bấm bên dưới, chưa đúng thì anh chị hỏi lại giúp em.',hoi:[cauChuan(k,th.ky)]};
    var r=traLoiCT(k,S,ma,rieng,q,het,th.ky);
    if(k==='tien'&&!th.ky&&new Date().getDate()<=5&&(S.LG||S.L).cu&&Object.keys((S.LG||S.L).cu).length)r.hoi=[cauChuan('tien',thangLui(nay,1))];
    return r}
  if(/cai app|cai dat|man hinh chinh|mat mang/.test(q))return {t:'Bấm tên mình ở góc trên bên phải, chọn "Cài app lên điện thoại" rồi làm theo hướng dẫn.'};
  if(/quet|serial|\btim\b|tra cuu/.test(q))return {t:'Vào mục Tìm, gõ một phần serial, mã thuê bao hoặc mã phiếu là ra ngay. Quét bằng camera chạy khi app có link chính thức.',nut:[['Mở Tìm','tim']]};
  if(/chao|hello|hi|alo/.test(q.split(' ')[0]))return {t:'Em đây. Hỏi em về điểm, tiền, việc, bán hàng, gia hạn, rời mạng, sửa chữa, thu hồi, suy hao, vật tư, tài sản CCDC, gói cước, chính sách thù lao nhé.',goi:1};
  return {t:'Câu này em chưa trả lời được. Em đang rành mấy việc sau:',goi:1};
}
