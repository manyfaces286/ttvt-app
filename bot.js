/* GÁI RƯỢU TRONG APP: nhận ý câu hỏi, số do máy tính. Không gửi câu hỏi hay số liệu ra ngoài. */
var SO_CHU={mot:1,hai:2,ba:3,bon:4,tu:4,nam:5,sau:6,bay:7,tam:8,chin:9,muoi:10};
function tachThem(q){
  var o={},re=/(\d+|mot|hai|ba|bon|nam|sau|bay|tam|chin|muoi)\s*(?:cai|thue bao|tb|don|bo|thiet bi|luot|con)?\s*(wifi mesh|home mesh|mesh|home cam(?:era)?|camera|cam|mytv|my tv|tivi|fiber(?:vnn)?|internet|gia han|ghtt|bao hong|my ?vnpt|roi mang mytv|roi mang)/g,m,co=0;
  while((m=re.exec(q))){var n=SO_CHU[m[1]]||+m[1],t=m[2],k=/mesh/.test(t)?'mesh':/cam/.test(t)?'cam':/roi mang mytv/.test(t)?'rmt':/roi mang/.test(t)?'rmf':/my ?vnpt|bao hong/.test(t)?'myvnpt':/tv|tivi/.test(t)?'mytv':/gia han|ghtt/.test(t)?(/thang sau|t\+1/.test(q)?'gh1':'gh'):'fiber';if(n>0&&n<=300){o[k]=(o[k]||0)+n;co=1}}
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
  var ma=ai?ai.ma:u.ma,ten=ai?ai.ten:'mình',them=tachThem(q),hoiTien=/tien|luong|thu nhap|thu lao|khuyen khich|dong/.test(q)&&!/hop dong/.test(q),hoiDiem=/diem|bsc|chi tieu|%/.test(q);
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
  if(/viec|hom nay|gap|qua han|sap het|ton/.test(q)&&!/ton kho|vat tu/.test(q)){var v=S.viec(ma,!!ai||u.vai==='nv'),qh=v.filter(function(x){return x.cap===3}).length;
    if(!v.length)return {t:(ai?esc(ten):'Mình')+' không có việc nào trong danh sách cần xử lý. Sạch bong!'};
    return {t:(ai?esc(ten)+' có ':'Có ')+'<b>'+v.length+' việc</b>, '+qh+' việc mức đỏ. Gấp nhất:'+v.slice(0,4).map(function(x){return '<br>• '+esc(x.ten)+' – '+esc(x.acc)+': '+esc(x.gio)}).join(''),nut:[['Xem tất cả','nay']]}}
  if(/thieu|can them|muon dat|bao nhieu nua|nen lam gi|nang diem|tang diem/.test(q)||/mat diem/.test(q)){var c=S.G.data.snap.ca_nhan[ma];if(!c)return {t:'Chưa có bảng điểm cá nhân.'};
    var g=c.dong.filter(function(d){return d.loai==='ct'&&typeof d.kq==='number'&&d.qd&&d.qd<1}).map(function(d){return {ten:d.ten.trim(),mat:d.kq/d.qd*(1-d.qd),d:d}}).sort(function(a,b){return b.mat-a.mat}).slice(0,4);
    if(!g.length)return {t:'Mọi chỉ tiêu có điểm đều đạt từ 100% trở lên.'};
    return {t:(ai?esc(ten)+' đang':'Đang')+' mất điểm nhiều nhất ở:'+g.map(function(x){var d=x.d,cl=/^C2\.|C1\.4/.test(d.ma)&&d.giao>d.th?', còn thiếu '+so1(d.giao-d.th):'';return '<br>• '+esc(x.ten)+': mất '+so1(x.mat*100,2)+' điểm %'+cl}).join(''),nut:[['Thử tính','thu']]}}
  if(hoiTien){var n=S.L.nv[ma];if(!n)return {t:u.vai==='tt'&&ai?'Thù lao, khuyến khích của từng người chỉ người đó và Ban giám đốc xem được.':u.vai==='nv'?'Chưa có số liệu thù lao, khuyến khích của tài khoản này.':'Anh chị ghi rõ tên người cần xem giúp em.'};
    return {t:(ai?esc(ten)+': t':'T')+'ạm tính '+(S.L.chot?'tháng '+S.L.thang.slice(5)+' (đã chốt)':'tháng '+(S.L.thang||'').slice(5)+' đến nay')+' <b>'+so0(n.tong)+'đ</b>, chưa gồm lương nền và phần theo điểm BSC.'+(tongSau(n)?' Khoản xét ở tháng sau: '+so0(tongSau(n))+'đ, chưa cộng.':'')+'<br>'+esc(n.de_xuat).replace(/\n/g,'<br>'),nut:[['Xem chi tiết','tien']]}}
  if(hoiDiem||/hang|xep/.test(q)){var x=S.G.data.snap.ca_nhan[ma];if(x){var t=thuDiem(S.G,ma,{}),h=S.G.data.snap.xep_hang.dong.filter(function(y){return y.ma===ma})[0];return {t:(ai?esc(ten)+': đ':'Đ')+'iểm BSC <b>'+pt(t.cu)+'</b>'+(h?', hạng '+h.hang+'/23 toàn Trung tâm, hạng '+h.hang_to+' trong tổ':'')+'.',nut:[['Xem BSC','bsc']]}}
    var b=S.G.data.snap.bsc_to.dong.filter(function(d){return d.loai==='tong'})[0];if(b){var tn=['Trung tâm','KTTN1','KTTN2'];return {t:b.kq.map(function(v,i){return v[2]!==''?tn[i]+': <b>'+pt(v[2])+'</b>':''}).filter(Boolean).join('<br>'),nut:[['Xem BSC','bsc']]}}return {t:'Tài khoản này chưa có điểm.'}}
  if(/cai app|cai dat|man hinh chinh|mat mang/.test(q))return {t:'Bấm tên mình ở góc trên bên phải, chọn "Cài app lên điện thoại" rồi làm theo hướng dẫn.'};
  if(/quet|serial|tim|tra cuu/.test(q))return {t:'Vào mục Tìm, gõ một phần serial, mã thuê bao hoặc mã phiếu là ra ngay. Quét bằng camera chạy khi app có link chính thức.',nut:[['Mở Tìm','tim']]};
  if(/chao|hello|hi|alo/.test(q.split(' ')[0]))return {t:'Em đây. Muốn hỏi điểm, tiền hay việc hôm nay?',goi:1};
  return {t:'Câu này em chưa trả lời được. Em đang rành mấy việc sau:',goi:1};
}
