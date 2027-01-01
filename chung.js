/* CR-144: mỗi lần nâng cấp tăng số ở đây và số K trong sw.js (1.21 đi với ttvt-21), ghi lại ngày. */
var PB={so:'1.23',ngay:'01/01/2027'};function dongPB(){return '<p class="mo nho pb" style="text-align:center;margin:14px 0 0">Phiên bản '+PB.so+' · '+PB.ngay+'</p>'}
function boDau(s){return String(s==null?'':s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d')}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function so0(x){return Math.round(+x||0).toLocaleString('vi-VN')}
function so1(x,n){return (Math.round((+x||0)*Math.pow(10,n==null?1:n))/Math.pow(10,n==null?1:n)).toLocaleString('vi-VN',{maximumFractionDigits:n==null?1:n})}
function pt(x,n){return so1((+x||0)*100,n==null?2:n)+'%'}
function ngayJS(s){var m=/^(\d\d)\/(\d\d)\/(\d{4})(?: (\d\d):(\d\d))?/.exec(s||'');return m?new Date(+m[3],m[2]-1,+m[1],+(m[4]||0),+(m[5]||0)):null}
function sha256(s){function r(n,x){return x>>>n|x<<32-n}var K=[],H=[],i,j,p=0,n=2;for(;p<64;n++){for(j=2;j*j<=n&&n%j;j++);if(j*j>n){if(p<8)H[p]=(Math.pow(n,.5)%1*4294967296)|0;K[p++]=(Math.pow(n,1/3)%1*4294967296)|0}}
var b=Array.from(new TextEncoder().encode(s)),l=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(i=7;i>=0;i--)b.push(i>3?0:(l>>>(i*8))&255);
for(i=0;i<b.length;i+=64){var w=[],a=H.slice();for(j=0;j<64;j++){w[j]=j<16?(b[i+j*4]<<24|b[i+j*4+1]<<16|b[i+j*4+2]<<8|b[i+j*4+3]):(w[j-16]+(r(7,w[j-15])^r(18,w[j-15])^w[j-15]>>>3)+w[j-7]+(r(17,w[j-2])^r(19,w[j-2])^w[j-2]>>>10))|0;
var t=(a[7]+(r(6,a[4])^r(11,a[4])^r(25,a[4]))+(a[4]&a[5]^~a[4]&a[6])+K[j]+w[j])|0,u=((r(2,a[0])^r(13,a[0])^r(22,a[0]))+(a[0]&a[1]^a[0]&a[2]^a[1]&a[2]))|0;a=[(t+u)|0,a[0],a[1],a[2],(a[3]+t)|0,a[4],a[5],a[6]]}
for(j=0;j<8;j++)H[j]=(H[j]+a[j])|0}return H.map(function(x){return (x>>>0).toString(16).padStart(8,'0')}).join('')}
function tongSau(n){return (n.sau||[]).reduce(function(a,x){return a+x[1]},0)}
function homNay(){return new Date(Date.now()+7*36e5).toISOString().slice(0,10)}
function csCon(){return MC.cs().muc.filter(function(x){return !x.den||x.den>=homNay()})}
function ngayVN(d){return d.slice(8)+'/'+d.slice(5,7)+'/'+d.slice(0,4)}
function hanCS(x){return x.tu>homNay()?'Bắt đầu '+ngayVN(x.tu)+(x.den?', đến '+ngayVN(x.den):''):'Đang áp dụng'+(x.den?' đến '+ngayVN(x.den):' từ '+ngayVN(x.tu))}
/* Trang Insight chỉ gửi các chỉ số trang đó dùng. Chỉ số nào thiếu mà đếm được từ danh sách phiếu thì đếm lại, cùng cách với file Master. */
function buChiSo(G){var cs=G.data.snap.chi_so,D=G.data.dh,L=G.lazy||{},ky=String(G.data.snap.meta.ky),co={};cs.dong.forEach(function(d){co[d.ma]=1});
  var R=function(b){return !b||!b.dong?[]:b.dong.map(function(r){var o={};b.cot.forEach(function(x,i){o[x]=r[i]});return o})},tt={};G.data.snap.danh_sach_nv.forEach(function(n){if(/tổ trưởng/i.test(n.vai))tt[n.ma]=n.to});
  var them=function(ma,ds,f){if(co[ma])return;var a=ds.filter(f);cs.dong.push({ma:ma,ten:'',dvt:'',gt:cs.don_vi.map(function(v){return a.filter(function(x){return v==='TTVT'||x.to===(tt[v]||v)||x.ma_nv===v}).length})})};
  var rm=R(D.rm),gh=R(L.gh),xl=R(L.xl),hl=R(D.hl_lai);
  [['FIBER','FIBER'],['MYTV','MYTV'],['MESH','MESH'],['CAM','CAM']].forEach(function(p){them('RM_'+p[0],rm,function(x){return x.bien_dong==='Rời mạng'&&x.nhom_dv===p[1]&&!x.loai_tru});them('KP_'+p[0],rm,function(x){return x.bien_dong!=='Rời mạng'&&x.nhom_dv===p[1]&&!x.loai_tru})});
  if(gh.length){them('GH_T_PT',gh,function(x){return String(x.ky)===ky});them('GH_T_TC',gh,function(x){return String(x.ky)===ky&&x.tc===1});them('GH_T1_PT',gh,function(x){return String(x.ky)!==ky});them('GH_T1_TC',gh,function(x){return String(x.ky)!==ky&&x.tc===1})}
  if(xl.length)them('XL_TONG',xl,function(x){return x.tinh_sla===1});them('HL_F_LAI',hl,function(x){return x.loai_hinh==='Fiber'});them('HL_M_LAI',hl,function(x){return x.loai_hinh==='MyTV'});return G}
/* Phần tương ứng trên trang Insight: [tên hiện trên nút, đường đi trong menu] */
var MUC_INS={ban:['Phát triển mới','Điều hành, thẻ "Phát triển mới theo kênh"'],roimang:['Rời mạng','Điều hành, thẻ "Thuê bao rời mạng"'],giahan:['Gia hạn','Điều hành, thẻ "Gia hạn"'],lapdat:['Lắp đặt','Điều hành, thẻ "Phiếu lắp đặt"'],suachua:['Sửa chữa','Điều hành, thẻ "Phiếu xử lý"'],hoclai:['Hỏng lại','Điều hành, thẻ "Phiếu hỏng lại"'],hailong:['Hài lòng','Điều hành, thẻ "Khách hàng không hài lòng"'],suyhao:['Suy hao','Điều hành, thẻ "Suy hao"'],thuhoi:['Thu hồi','Điều hành, thẻ "Thu hồi thiết bị"'],cauhinh:['Cấu hình tự động','Điều hành, thẻ "Cấu hình tự động"'],hddt:['Hợp đồng điện tử','Điều hành, thẻ "HĐ CTV phát triển – HĐ điện tử"'],
  kho:['Tồn kho','Tồn kho vật tư'],viec:['Trọng tâm hôm nay','Trọng tâm hôm nay'],tongquan:['Tổng quan','Tổng quan'],bsc:['Chi tiết BSC','Chi tiết BSC'],matdiem:['Chi tiết BSC','Chi tiết BSC'],myvnpt:['Chi tiết BSC','Chi tiết BSC'],doanhthu:['Chi tiết BSC','Chi tiết BSC']};
