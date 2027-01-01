/* GÁI RƯỢU TRONG APP: nhận ý câu hỏi, số do máy tính. Hỏi đáp được mã hóa rồi báo về Giám đốc (CR-141), không gửi cho AI hay nơi nào khác. */
var SO_CHU={mot:1,hai:2,ba:3,bon:4,tu:4,nam:5,sau:6,bay:7,tam:8,chin:9,muoi:10};
function tachThem(q){
  var o={},re=/(\d+|mot|hai|ba|bon|nam|sau|bay|tam|chin|muoi)\s*(?:cai|thue bao|tb|don|bo|thiet bi|luot|con)?\s*(wifi mesh|home mesh|mesh|home cam(?:era)?|camera|cam|mytv|my tv|tivi|fiber(?:vnn)?|internet|gia han|ghtt|bao hong|my ?vnpt|roi mang mytv|roi mang)/g,m,co=0;
  while((m=re.exec(q))){var n=SO_CHU[m[1]]||+m[1],t=m[2],k=/mesh/.test(t)?'mesh':/cam/.test(t)?'cam':/roi mang mytv/.test(t)?'rmt':/roi mang/.test(t)?'rmf':/my ?vnpt|bao hong/.test(t)?'myvnpt':/tv|tivi/.test(t)?'mytv':/gia han|ghtt/.test(t)?(/thang truoc|t\+1/.test(q)?'gh1':'gh'):'fiber';if(n>0&&n<=300){o[k]=(o[k]||0)+n;co=1}}
  return co?o:null;
}
function keThem(o){return Object.keys(o).map(function(k){return o[k]+' '+TEN_THEM[k]}).join(', ')}
function timNguoi(q,ds){ // chỉ tìm trong người được quyền xem
  var x=ds.filter(function(n){return q.indexOf(boDau(n.ten))>=0});if(x.length===1)return x[0];
  var tu=' '+q+' ';x=ds.filter(function(n){var h=boDau(n.ten).split(' ');return new RegExp('(anh|chi|em|cho|cua|ban) '+h[h.length-1]+'[ ,?.]').test(tu)||tu.indexOf(' '+h.slice(-2).join(' ')+' ')>=0});
  return x.length===1?x[0]:x.length>1?{nhieu:x}:null;
}
function botTraLoi(cau,S){ // S: {u,G,L,viec()}
  var q=boDau(cau).replace(/\s+/g,' ').trim(),ds=S.G.data.snap.danh_sach_nv,u=S.u,ai=null;
  if(u.vai!=='nv'){ai=timNguoi(q,ds);if(ai&&ai.nhieu)return {t:'Có '+ai.nhieu.length+' người trùng tên: '+ai.nhieu.map(function(x){return x.ten}).join(', ')+'. Ghi đủ họ tên giúp em nhé.'}}
  var ma=ai?ai.ma:u.ma,ten=ai?ai.ten:'mình',them=tachThem(q),hoiTien=/\btien\b|\bluong\b|thu nhap|thu lao|khuyen khich|\bdong\b/.test(q.replace(/(tu|bien|hop|hoat|chu) dong|so luong|chat luong|luong viec/g,''))||/th[ưƯ]ởng|hoa hồng|đơn giá|tạm tính/i.test(String(cau).normalize('NFC'))||/\b(tien|duoc|khen|muc|tong|xem) thuong\b|\bthuong (tam tinh|thang|cua|bao nhieu)|tam tinh|hoa hong/.test(q),hoiDiem=/diem|bsc|chi tieu|%/.test(q);
  if(/mat khau|dang nhap|tai khoan/.test(q))return {t:/quen/.test(q)?'Quên mật khẩu thì dùng đúng Zalo đã nhận tài khoản, nhắn riêng cho em: mật khẩu. Em gửi mật khẩu tạm dùng trong 24 giờ, đăng nhập xong phải đổi ngay.':'Đổi mật khẩu: bấm tên mình ở góc trên bên phải, chọn "Đổi mật khẩu". Mật khẩu cần từ 8 ký tự, có chữ hoa, chữ thường, số và ký tự đặc biệt.',nut:[['Đổi mật khẩu','doimk']]};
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
  // mã thuê bao, serial, mã phiếu: tra thẳng
  var mt=!hoiTien&&(String(cau).match(/[A-Za-z0-9][A-Za-z0-9\-\/_.]{5,}/g)||[]).filter(function(x){return /\d/.test(x)&&!/^(vnpt|ctv)0/i.test(x)&&!/^\d{1,2}\/\d/.test(x)})[0];
  if(mt&&S.tim){var kq=S.tim(mt);return {t:kq.length?'<b>'+esc(mt)+'</b>: '+kq.length+' kết quả'+kq.slice(0,het?40:8).map(function(x){return '<br>• '+esc(x[0])+' – <b>'+esc(x[1])+'</b>: '+esc(x[2])}).join(''):'Em không thấy '+esc(mt)+' trong phần số liệu được xem.',nut:[['Mở Tìm','tim']]}}
  if(!k&&/thieu|can them|muon dat|bao nhieu nua|nen lam gi|nang diem|tang diem|mat diem/.test(q))k='matdiem';
  if(!k&&/viec|hom nay|\bgap\b|qua han|sap het|\bton\b/.test(q))k='viec';
  if(k==='tongquan'&&hoiDiem||!k&&(hoiDiem||/\bhang\b|xep/.test(q)))k='bsc';
  // câu nối tiếp chỉ giữ chủ đề cũ khi ngoài tên người ra không còn ý nào khác, tránh trả lời lạc đề
  var du=(ai?q.split(boDau(ai.ten)).join(' '):q).replace(/\b(con|the|vay|thi|sao|nua|noi|ro|chi|tiet|them|xem|cho|toi|em|minh|cua|anh|ban|ay|do|nay|liet|ke|het|tat|ca|danh|sach|day|du|hon|di|nhe|a|thang|truoc|\d+)\b/g,'').replace(/[^a-z]/g,'');
  if(ai)du=du.replace(new RegExp(boDau(ai.ten).split(' ').join('|'),'g'),'');
  if(!k&&N&&!du&&(ai||het||q)){k=N.k;if(!ai){ma=N.ma;rieng=N.rieng}q=q+' '+N.q}   // câu nối tiếp: giữ chủ đề, giữ người
  if(!k&&!du&&(ai||/chi tiet|cua toi|cua minh/.test(q)))k='tongquan';
  if(!k&&ai)return {t:'Em chưa rõ anh chị muốn xem phần nào của <b>'+esc(ten)+'</b>. Chọn giúp em:',hoi:['Tổng quan ','Tiền của ','Điểm BSC của ','Gia hạn của ','Rời mạng của ','Việc cần làm của '].map(function(x){return x+ten})};
  if(k==='tien'){
    if(u.vai==='tt'&&ma!==u.ma||rieng&&!S.L.nv[ma])return {t:u.vai==='tt'?'Thù lao, khuyến khích của từng người chỉ người đó và Ban giám đốc xem được.':'Chưa có số liệu thù lao, khuyến khích của '+(ai?esc(ten):'tài khoản này')+'.'};
    if(u.vai==='tt'&&!S.L.nv[ma])return {t:'Bảng tạm tính hiện có cho nhân viên kỹ thuật, chưa có công thức cho tổ trưởng.'}}
  if(k)return traLoiCT(k,S,ma,rieng,q,het);
  if(/cai app|cai dat|man hinh chinh|mat mang/.test(q))return {t:'Bấm tên mình ở góc trên bên phải, chọn "Cài app lên điện thoại" rồi làm theo hướng dẫn.'};
  if(/quet|serial|\btim\b|tra cuu/.test(q))return {t:'Vào mục Tìm, gõ một phần serial, mã thuê bao hoặc mã phiếu là ra ngay. Quét bằng camera chạy khi app có link chính thức.',nut:[['Mở Tìm','tim']]};
  if(/chao|hello|hi|alo/.test(q.split(' ')[0]))return {t:'Em đây. Hỏi em về điểm, tiền, việc, bán hàng, gia hạn, rời mạng, sửa chữa, thu hồi, suy hao, vật tư nhé.',goi:1};
  return {t:'Câu này em chưa trả lời được. Em đang rành mấy việc sau:',goi:1};
}
