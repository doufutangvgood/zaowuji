const $=s=>document.querySelector(s)
const icons={
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
play:'M6 3l14 9-14 9Z',pause:'M8 5v14M16 5v14',
prev:'M21 12H3m7-7-7 7 7 7',next:'M3 12h18m-7-7 7 7-7 7',
layers:'m2 7 10-5 10 5-10 5Z M2 12l10 5 10-5M2 17l10 5 10-5',
stack:'M12 1v6M8 4l4 4 4-4M12 23v-6m-4 3 4-4 4 4M2 12h20',
gravity:'M12 2v9m-4-4 4 4 4-4M14.5 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M4 22h16',
float:'M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M5 8l-2 4 2 4M19 8l2 4-2 4M9 4l3-2 3 2M9 20l3 2 3-2',
reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',code:'M7 6l-6 6 6 6M17 6l6 6-6 6M15 3 9 21',close:'M5 5l14 14M19 5 5 19'}
function icon(b,k,title){b.querySelector('svg')?.remove();b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>');if(title)b.setAttribute('aria-label',title);b.title=b.getAttribute('aria-label')||b.textContent}
document.querySelectorAll('[data-i]').forEach(b=>icon(b,b.dataset.i))
const book=[
['塔影通州','通州文创','t1.webp',[
['自由拼装','','','还有，拆出来的斗拱，能不能做成不需要支撑的','我确定塔身分层方式，手工设计握桥与旋扣。Codex 用几何脚本生成檐口，修平斗栱垫带、补斜坡，再检查倒置切片。','网页使用 v38B 标准檐、v4 攒尖檐和 v3 塔刹。33 号内芯与 34 号旋扣取自最终打印包。网格已简化，开锁角度、吸力及爆炸距离为展示示意。'],
['八面围合','ring.gif','从一面檐口起步。将瓦垄、椽子和斗栱围绕塔心阵列八次，每次转过 45°。'],
['塔顶校准','t6.webp','每面瓦当从十六枚减至十枚，再按中段截面调整瓦垄。','这个，和之前做的檐层对不上','我对照中段指出差异，Codex 修改瓦当数量与截面，逐版对照。'],
['分件涂装','t9.webp','分开打印瓦面和斗栱。打磨后上色，红枋单独补色，最后逐层试装。','红枋和雕像太小了打印不出来，怎么办','检查切片时发现人物头顶缺少走线，改为贴壁浮雕后再逐层复核。'],
['取章落印','t2.webp','从握桥提起一层，蘸取印泥，在纸上留下一枚通州印记。左侧为试印实拍。']]],
['八景与镇水兽','通州文创','t11.webp',[
['镇水兽支架','t11.webp','兽身下藏入一只抽屉。向外拉开，底座便成为横屏手机支架。','抽屉抽出来可以作为横屏手机支架','我定义抽拉和支撑方式。Codex 先用方盒验证卡扣几何，再把滑轨嵌入兽身底座。','结构模型展示，未评估长期磨损。'],
['沿河读史','t10.webp','把通州八景排进风琴册，翻面留出集印的位置。','','我选定两面的内容与顺序，AI 辅助核对旧照、方志和水系图，再进行图案与印前排版探索。'],
['联展构想','t12.webp','展台概念效果图。以层叠印章为中心，串起册页、明信片和镇水兽。','','我将文创系列放入同一展示场景，使用辅助生成的效果图推敲陈列。此图不作为现场照片。']]],
['冬日三教','校园场景','site1.webp',[
['冬日三教','site1.webp','两次拍摄，十八个机位。从教学楼前的自行车区出发，重建广场，再把它变成可调节日照的三维沙盘。','需要保留后期修改参数的能力','我指定实测基准并补拍道路边界。Codex 用 Python 匹配立面特征点，估计机位，用同一张参数表更新平面图与模型。','场景为 Blender 渲染。南侧路宽与树位含估算值。'],
['机位复核','views.gif','第 3 机位的 31 个独立立面检查点，重投影均方根误差由 176 降至 40 像素。','先把第1、3张照片的机位和场地对齐，再逐张核对建筑、台阶和停车线的位置','Codex 先对齐固定立面，再用台阶边缘和停车线校正。该误差衡量图像对位。'],
['广场俯视','site3.webp','按手绘图校核平面尺寸，补入树池、台阶和南侧道路。','按5cm方案重做一份，以手绘图的标线为准','以 5 cm 为取整步长调整分段。建立参数表，保留手绘原值。'],
['车列纵深','site5.webp','将视点降到车把高度，观察车列前后的空间层次。','','我指定现状模型，Codex 通过 Blender 脚本布置摄影机、材质和光照，输出多组光追视图。']]],
['镜头支架','桌面工具','cam0.webp',[
['折叠镜头支架','cam0.webp','沿用旧外壳的孔距，重新设计机头与折叠支架。画面为 CAD 配色方案。','根据照片，对这个摄像头主板进行建模。之前建过一个外壳，可以使用那个作为尺寸参考。','我提供旧壳尺寸并选择分体方案。Codex 据此建立主板参考体、前盖与支架，输出 STEP 装配模型。'],
['三种连接方式','cam1.webp','选择中间的 B 方案。机头和支架分离，给独立安装留出空间。','先找一些可以适配的方案，如果可以的话。其次是外观方案。'],
['从桌面到夹持','cam5.webp','同一副支架可平放，也能夹在边缘。以 18.5 mm 孔距为基准核对机头、前盖和主板。','数据线的力有可能会把摄像头弄掉。','我指出线缆拉力风险，要求复核固定方式。夹持力与抗拉性能仍需实测。'],
['机头试装','cam6.webp','打印后装入主板，镜头与四角孔位匹配，装配顺畅。此处仅验证机头外壳。']]]]

const img=(n,label='',cls='')=>'<button class="media '+cls+'" aria-label="放大'+label+'"><img draggable="false" src="media/'+n+(n.includes('.')?'':'.webp')+'" alt="'+label+'">'+(label?'<span>'+label+'</span>':'')+'</button>'
const works=book.map(e=>e[0])
const group=(p,title,items)=>({p,title,items,i:0})
const item=(tab,h,desc,art,quote,why,note)=>({tab,h,desc,art,quote,why,note})
const row=(labels,imgs)=>'<div class="triplet">'+imgs.map((n,i)=>img(n,labels[i])).join('')+'</div>'
const film=(names,caption,wide=false)=>'<div class="reel '+(wide?'wide':'')+'"><div class="frames">'+names.map((n,j)=>'<img class="'+(j?'':'live')+'" src="media/'+n+'.webp" alt="'+caption+'" draggable="false">').join('')+'</div><div class="transport"><button class="playback" data-i="pause" aria-label="暂停关键帧"></button><div>'+names.map((n,j)=>'<button aria-label="第 '+(j+1)+' 帧" class="marker '+(j?'':'live')+'"></button>').join('')+'</div><span>'+caption+'</span></div></div>'
const stage=(pic,txt)=>'<div class="duet">'+pic+txt+'</div>'
const vid=(i,n)=>Array.from({length:n},(_,k)=>'v'+i+'-'+k)
const pg=(k,j,title)=>{let [h,f,t,q,why,note]=book[k][3][j];return item(title||h,h,t,img(f,h,'solo'),q,why,note)}
const fieldNote='照片为现场补拍，另一张为同机位模型。树木、车辆与行人只作位置参照。'
const planNote='三维场地中的设计试摆，未建成。道路边界及树木位置含估算。'
const sunNote='实时阴影仅供观察遮挡变化，未计算发电量。沙盘内可保存工程，刷新作品集前请先保存修改。'
const fieldPair=j=>'<div class="fieldduo">'+img('field'+j,'补拍实景　/　0'+j)+img('mesh'+j,'机位复核　/　0'+j)+'</div>'
const launch=(app,photo,title,mode='')=>'<button class="launch" data-app="'+app+'" data-mode="'+mode+'" aria-haspopup="dialog"><img src="media/'+photo+'.webp" draggable="false" alt=""><span>'+title+' <svg viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg></span></button>'
const splitSite=i=>'<div class="sweep ratio'+i+'"><img draggable="false" alt="场地现状模型" src="media/place'+i+'0.webp"><img draggable="false" class="after" alt="萌生光伏车棚试摆" src="media/place'+i+'1.webp"><span>现状</span><span>萌生方案</span><i></i><input type="range" min="0" max="100" value="44" aria-label="现状与萌生方案的分界位置"></div>'
const toc=[
 group(0,'自由拼装',[item('整塔','','',''),item('拆解檐层','','',''),item('分离塔刹','','','')]),
 group(0,'从 Tripo 到可装配的檐壳',[
 item('原型对照','从整块檐层到八角檐壳','Tripo 初模的中心板厚约 14.66 mm，几乎占满当时的叠装节距。保留密檐轮廓，把中心让给握桥与印章片。',
 '<div class="pair"><canvas id="compare" aria-label="同步查看单层原型与重建模型"></canvas><div><span>Tripo　·　原始单层</span><span>Codex　·　分件重建</span></div><div class="switch"><button id="spin">暂停旋转</button><button id="flat">俯视</button></div></div>',
 '', '我选择保留塔檐的比例与八角形制。Codex 从 Tripo 的单层 STL 取截面并测量厚度，用脚本重新构造瓦垄、椽子与斗栱。右侧显示重建的檐壳和斗栱，内芯单独装入。','两件原始网格均已轻量化，按相近画幅展示。原型的节距与后期版本不同，不能由画面推算实际比例。'),
 item('八面围合','先做一面，再围成一圈','把瓦垄、椽头和檐角放在同一扇区，每次绕塔心旋转 45°。到第八面，检查首尾两处转角。',film(Array.from({length:8},(_,j)=>'ring'+(j+1)),'单面阵列　/　八面围合',true),'','脚本将同一檐口围绕塔心阵列。修改单面参数后，另一轮生成即可复核八个转角。'),
 item('檐底试配','给握桥留出空间','先试配檐壳与斗栱，中心留给带指槽的内芯。握桥用于提起章片。',stage(img('p1','檐壳与斗栱试配'),img('p2','檐口侧视')),'从旋钮一侧放入，再盖上旋转旋钮压紧','早期用脚本探索旋扣，实物内芯改由我手工建模。图片为制作阶段的试装。')]),
 group(0,'斗栱与檐层迭代',[
 item('斗栱折线','从圆角到折棱','我对照照片指出底边有折线。Codex 将端部圆角改成斜平面，再把六处承托改成棱台。',row(['V11　截面拉伸','V12　端部圆角','V14　折棱与棱台'],['m0','m1','m2']),'③不是倒圆角，而是一条折线，底部实际上是倒直角梯形','我对照建筑照片指出底部轮廓差异。Codex 将圆角改成斜平面，再把六处承托分别改为棱台。','V14 回读的裸边数为零。背面进深仍含推定值。'),
 item('瓦列疏密','每面保留十道瓦','我选定中间方案。Codex 同步调整瓦当、方飞椽与圆椽头。下方数字为最短端瓦的水平投影。',row(['11 道　/　5.82 mm','10 道　/　6.99 mm','9 道　/　8.05 mm'],['m3','m4','m5']),'B可以，但是从下向上看，打印质量不太好','对照三种瓦列密度后选 B。随后从下方复核檐底，进入分件与支撑调整。'),
 item('塔顶校准','让塔顶瓦垄对齐中段','根据中段檐口调整塔顶，先将每面十六枚瓦当减至十枚，再按中段截面重建瓦沟。',
 '<div class="roofs">'+row(['V1　十六枚','V2　十枚','V3　校准截面'],['m6','m7','m8'])+row(['','',''],['m9','m10','m11'])+'</div>','这个，和之前做的檐层对不上','Codex 取四处截面对照中段。V3 瓦垄顶与瓦沟的高差偏差最大为 0.035 mm。','此处是模型截面对比。整塔演示采用后续 v4 檐壳。'),
 item('浅浮雕','切片里消失的头顶','人物立像太细，喷嘴没有走线空间。改为贴壁浅浮雕后，头部连续七层出现挤出路径。',stage(img('m12','细根立像'),img('m13','贴壁浮雕')),'红枋和雕像太小了打印不出来，怎么办','我提出保留人物轮廓，Codex 调整红枋根部与浮雕，按相同参数复切。','0.2 mm 喷嘴、0.08 mm 层高。此处结论来自切片。')]),
 group(0,'分件与涂装',[
 item('分色遮蔽','红枋单独上色','纸胶带沿八角檐口逐面贴合。留出红枋，瓦面和斗栱分开处理。',stage(film(vid(2,5),'檐口操作　/　实拍'),img('p8','红枋遮蔽')),'还有，拆出来的斗拱，能不能做成不需要支撑的','我要求分色打印和涂装。Codex 将红枋端头移到檐壳，修平斗栱垫带，并补短斜坡。四段斗栱可以倒置免支撑切片。','视频关键帧来自 12 月 5 日的檐口操作。'),
 item('打印与修整','先从支撑里取出檐壳','檐壳仍需树状支撑。斗栱独立成件，倒置打印，分开处理檐底和接合面。',stage(film(vid(1,4),'FDM 打印　/　实拍'),img('p4','檐壳与支撑')),'','我按打印方向拆开檐壳和斗栱，用切片预览检查细小构件。'),
 item('底色与补色','一层一层，分件上色','塔基铺底色，小件单独补色。檐瓦、红枋与斗栱分别完成，再组合试装。',row(['塔基底色','小件补色','檐瓦与红枋'],['p20','p12','p14']),'','分件方式使上色与装配可以分开验证，图中均为制作实拍。')]),
 group(0,'取章落印',[
 item('试盖','一层塔檐，一枚印记','捏住握桥提起章片，蘸取印泥，压印后再叠回塔身。',stage(img('p6','试盖实拍'),img('m15','古塔凌云 · 简略版凸面')),'印章不够软，盖章中间不够清晰，怎么办','我在试印时发现中心偏浅。Codex 提出先用软垫做对照，判断是否外缘先接触纸面。','软垫方案尚无复测结论。朱色表示印面几何凸起。'),
 item('两种印面','删去细线，让塔身显出来','从两份 STL 提取印面最低平面，比较图案密度与留白。',stage(img('m14','丰富版'),img('m15','简略版')),'','Codex 从两套网格提取接触轮廓，供我比较印面取舍。','两图为几何接触面，实际落墨效果还受压力与材料影响。'),
 item('展台实拍','从桌面试装到联展','章片、印泥和纸品放在同一张桌上，观众可以直接试盖。',stage(img('f7','桌面试装'),img('f0','联展现场')),'','从打印件到展台由我完成试装与布置，均采用实拍。')]),
 group(1,'沿河读史',[pg(1,1,'八景纸品'),item('联展实拍','一张纸上的通州','以手风琴式折页展开运河沿岸的八处景观。',img('f4','展台实拍','solo')),pg(1,2,'陈列构想')]),
 group(1,'镇水兽支架',[
 item('抽屉结构','兽身下的手机支架','把支架收进兽身底部。抽屉拉开，露出横屏手机的承托位置。',stage(img('m16','兽身与底座'),img('drawer','抽屉拉开')),...book[1][3][0].slice(3)),
 pg(1,0,'使用方式')]),
 group(1,'镇水兽喷涂',[
 item('喷漆实操','兽身与底座分开喷涂','两段喷笔实拍。先沿兽身起伏移动，再调整角度处理底座边缘。',stage(film(vid(6,6),'兽身　/　实拍'),film(vid(7,7),'底座　/　实拍')),'','此处展示手工喷涂。AI 协助的是前一步的滑轨与卡扣几何设计。','关键帧来自 12 月 7 日两段喷涂视频。'),
 item('兽身细节','喷涂前的形体','观察鬃毛、爪部与底座之间的凹陷，调整喷笔角度。',img('animal','镇水兽 · 侧面模型','solo'),'','兽身来自原始三维模型，抽屉结构另行设计。')]),
 group(2,'三教日照沙盘',[
 item('日照沙盘','三教日照沙盘','拖动时间轴，看教学楼的影子怎样扫过广场。切到「清空广场」，再点「全部显示」，就能摆放车棚。',launch('sprout','sandbox','进入日照沙盘'),'能否在Blender里面模拟打光？也就是根据天津纬度，模拟日光影子的方向。能否做到实时、大致地调节太阳位置？（在轨道上。）','从 Blender 打光实验延伸到网页。我提出沿日轨调节太阳的操作，Codex 将场地、太阳位置计算与实时阴影接入 Three.js。',sunNote),
 item('晨间光影','看影子落在哪里','选择日期，拖动金色日轨或播放一天。观察同一片棚顶在不同时刻被遮挡的范围。',launch('sprout','sunrise','进入沙盘调节时间'),'这个小程序不需要那么多复杂的键盘指令。很多建模软件应该可以仅用鼠标实现这些操作，复杂的就不要了。','把日照调整集中在时间轴和可拖动的太阳上。',sunNote),
 item('摆放与测量','换一个位置试试','清空广场后显示车棚，拖放、旋转或缩放模型。用测量工具依次点选两个表面，查看直线距离。',launch('sprout','placepv','进入沙盘摆放车棚'),'只需要可以导入车棚建模，然后可以拖动摆放就好了，还要能缩放、拉长。','我定义了摆放需求。Codex 把变换手柄、模型导入和场地切换整合在同一界面。缩放改变的是整体几何，组件不会自动重排。',sunNote)]),
 group(2,'冬日三教',[
 {...pg(2,0,'街角'),art:img('site1','教学楼西南侧 · 场景渲染','solo')},item('入口','门前的自行车','从教学楼入口看向停车区。树池、台阶与两排车之间，留出了步行通道。',img('site2','入口与车列 · 场景渲染','solo'),'渲染补全的原版建模，还有适当进行光追，进行模拟摄影，需要考虑构图等',book[2][3][3][4]),
 pg(2,3,'车列'),item('沿街','沿路看三教','沿南侧步道走到街角，从两个方向检查行道树与建筑立面的关系。',stage(img('site4','南侧步道'),img('site6','沿街立面')),'',book[2][3][3][4])]),
 group(2,'照片与机位',[
 item('台阶','同机位复核','第一轮拍了九张。补拍时沿台阶和南侧道路再走一圈，用墙角、树干和停车线核对模型。',fieldPair(4),'需要保留后期修改参数的能力',book[2][3][0][4],fieldNote),
 item('街角','路缘的方向','视点移到街角，沿路面检查立面转折与树列。远处的道路边界仍有偏差。',fieldPair(8),'','补拍的九张照片补足了南侧视野。Codex 以墙角和路缘线匹配相机，保留与实拍的差异。',fieldNote),
 {...pg(2,1,'对位动图'),note:'数值反映照片与模型的图像对位误差，不能换算成现场测量精度。'},item('九组对照','沿南侧补拍','从楼前到街角，逐一比对九个机位。点击放大，查看每组照片和对应模型。',img('survey','左为实拍，右为模型','solo'),'','Codex 以墙角和路缘线拟合相机姿态。部分路缘仍有偏差，不能据此推定实测精度。',fieldNote)]),
 group(2,'手绘与尺寸复核',[
 item('手绘与 CAD','取整后多了 1 厘米','台阶南沿到广场南缘，手绘两段合计 19.44 m。各段按 5 cm 取整，重绘后的总长多了 1 cm。','<div class="fieldduo">'+img('notebook','手绘　13.41 + 6.03 m')+img('sitecad','CAD　13.40 + 6.05 m')+'</div>',book[2][3][2][3],book[2][3][2][4],'5 cm 是建模取整步长。1 cm 是分段取整造成的总长差值，不能代表全场测量精度。'),
 item('尺寸链','校核分段尺寸','把手绘标线转成可修改的尺寸表，同一组数据用于更新平面图和三维场地。',img('sitecad','三教自行车区 · 点击放大图纸','solo'),book[2][3][2][3],book[2][3][2][4],'平面图按手绘尺寸重绘，保留原始记录以便复核。'),pg(2,2,'广场俯视')]),
 group(2,'把车棚放回广场',[
 item('广场','把车棚放回广场','拖动分界线，对照「萌生」车棚放入前后的广场。两组棚沿边界布置，入口前仍然开敞。',splitSite(0),'最后可能会做成一版打包的模拟软件，包括原场景和清空广场的版本。然后可以勾选应用哪一版太阳能车棚。','我指定保留原场地和清空广场两种状态。Codex 将底图和车棚分层，分别导出同机位视图。',planNote),
 item('近景','从入口看过去','看台阶两侧的车棚与立柱，也看中间留给通行的空间。',splitSite(1),'','',planNote),
 item('平面','两片屋顶的位置','切到正上方，核对两组屋顶相对建筑、树列和停车区的位置。',splitSite(2),'','',planNote)]),
 group(2,'车棚的两种侧面',[
 item('双视角','走过一面格栅','方管旋转 45°，相邻两面分别着色。走过车棚，橙色波浪逐渐换成蓝色山形。',launch('canopy','facets','转动车棚'),'','以端面 15 根方管为一组，在两组可见面上分配图案。用同一模型的环视预览检查正视和两侧的图案衔接。',planNote),
 item('色彩变化','同一端面，三个方向','正视时两种图案交织。移到左右两侧，每次只看见一组色面。',row(['−45°　蓝山','0°　交织','+45°　橙波'],['finB','finC','finA']),'','',planNote),
 item('开放式','把中间留给进出','另一版把主柱排在背侧，用橙色斜撑承托棚顶。朝向广场的一侧只在两端落柱。',launch('canopy','openfront','查看开放式','open'),'','通过独立的开放式模型比较支撑方式和入口位置。',planNote),
 item('场地试摆','从广场看格栅','把两座车棚摆回宿舍侧和南侧，检查格栅朝向与入口关系。',img('testpv','双视角格栅 · 场地试摆','solo'),'','',planNote)]),
 group(3,'折叠镜头支架',[pg(3,0,'造型'),pg(3,1,'方案选择')]),
 group(3,'支架与机头试装',[pg(3,2,'支架结构'),pg(3,3,'实物试装')])]

const rawStart='不行啊，实际查看tripo建模还是精准度很差，但是考虑到此建筑十分规整，素材基本上是做好一个元素复制粘贴到一个面，再旋转复制8次，能否建模'
const rawBuild='对于重复结构，优先生成单个高质量标准构件，再通过旋转、平移、缩放和阵列生成其他构件。'
const rawPlay='并不是只要拖到原位才能吸附，每一节和每一节也可以吸附，也可以拆出来放边上，要有这种感觉。'
const before=toc[1].items[0]
before.h='八个面，四种瓦垄数'
before.desc='同一高度横切 Tripo 初模，八面依次读出 10、8、7、8、10、8、7、8 个峰。我决定重做一个标准面。'
before.quote=rawStart
before.note='峰数来自网格截面，不代表真塔瓦数。初模底部同截面边长为 20.14 至 25.40 mm。左右按相近画幅展示。'
toc[1].title=before.h
const sample='<div class="bench"><canvas id="build3d" aria-label="拖动旋转第七道檐"></canvas><div class="readout"></div><div class="rail3"><button id="run3" aria-label="暂停">Ⅱ</button><input id="track3" type="range" min="0" max="1700" value="0" aria-label="建模演示进度"><button id="rewind3" aria-label="重播">↺</button></div></div>'
const stageInfo=[
 ['排瓦','先做一面','用檐口两端的留量确定首尾位置，再把 16 道瓦的中心均匀排开。','建筑标准面.py　262–265'],
 ['阵列','每次旋转 45°','每面两组平身斗栱。转角由相邻两面共用，合围后共 16 组平身斗栱、8 组转角科。','v30 手改标准面.py　42–43'],
 ['叠装','再叠一层','按 10.60 mm 节距试叠。原脚本筛出相邻层可能接触的构件，再检查相交。','v30 手改标准面.py　183–190']
]
toc.splice(2,0,group(0,'一面如何变成一层',stageInfo.map((a,i)=>item(a[0],a[1],a[2],i?'':sample,rawBuild,'我指定 Rhino Python 和 RhinoCommon，先重建平身斗栱，再组合第七道檐。v30 沿用我在 3DM 中手改的标准面，保留靠墙红枋和瓦坡下补料。','以 v30 十六瓦打印样段裁取扇区并轻量化，按原脚本重演。排瓦为顺序显现，接缝为示意，浏览器不运行 Rhino 或重算碰撞。'))))
toc[4].items.unshift(toc[3].items.splice(1,1)[0])
Object.assign(toc[4].items[0],{h:'从十六道瓦减到十道',desc:'母模每面 16 道瓦。先减到 12 道试印，再比较下方三版，选了中间的 10 道。图中标出最短端瓦的水平投影。',quote:'我觉得可以适当抛弃细节放大细节，比如删减屋檐瓦片 橼头 等数量，脊兽，然后放大'})
toc[4].items[1].why='我提出倒置打印，原以为小立像会挡住底面。Codex 查到真正先触板的是高出垫带约 1.9 mm 的红枋端头。将它并入檐壳、修平垫带并加短斜坡后，四段斗栱倒置通过免支撑切片。檐壳仍需树状支撑。'
toc[4].items.push(toc[3].items.pop())
const core=toc[1].items.pop()
Object.assign(core,{tab:'换片',h:'把印片藏进塔檐',desc:'握住塔檐，旋开内芯，取出印片。换片后反向旋紧，塔檐仍能叠回原位。',quote:'不应该是凸点，而是止退峰，先用可视化工具',why:'早期脚本试过短转约 30° 的卡扣。实物采用我手工制作的 33 号内芯。',note:'网页动画只演示解锁顺序，角度和吸力为示意。'})
toc[5].items.unshift(core)
toc.splice(6,0,group(0,'塔旁也能拼装',[item('松手与吸附','塔旁也能拼装','拖出一层，松手后它会滑行一小段。把另一层移到它上方，两层就能在塔旁叠起来。','<div class="bench miniature"><canvas id="motion3" aria-label="塔旁叠装示意"></canvas><div class="readout">松手　 /　 滑行　 /　 吸合</div></div>',rawPlay,'我要求每层都能成为新的拼装起点。Codex 让松手速度决定滑行方向，接触时再判断能否并入另一组。','此页用 v30 样段重演动作。首页可自由拖动实际网页模型，吸力不代表实物磁力。')]))
const mkCode=(i,cap)=>'<div class="snippet"><small>'+cap+'</small><pre>'+excerpts[i].replaceAll('&','&amp;').replaceAll('<','&lt;')+'</pre></div>'


let active=0,exitFilm=()=>{},showFilm=()=>{},lock=0,gesture=null
const flow=$('#flow'),drawer=$('#drawer'),article=$('article'),light=$('#lightbox')
const btn=(host,label,fn)=>{let b=document.createElement('button');b.textContent=label;b.onclick=fn;host.append(b);return b}
const pad=x=>String(x).padStart(2,'0')
const workStart=k=>toc.findIndex(o=>o.p===k)
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const pages=toc.map((g,j)=>{
 const page=j?document.createElement('section'):$('#workbench')
 if(j){
 page.className='read'
 page.innerHTML=(j===2?g.items.slice(0,1):g.items).map((detail,m)=>'<div class="panel '+(detail.art.includes('triplet')?'gridshot':'')+'" '+(m?'hidden':'')+'><div class="intro"><small>'+works[g.p]+'　 /　'+pad(j-workStart(g.p)+1)+'</small><h2>'+detail.h+'</h2><p>'+detail.desc+'</p></div><div class="art">'+detail.art+'</div></div>').join('')
 flow.append(page)
 }
 if(j===2)page.classList.add('assembler')
 if(j===5){let link=btn(page.querySelectorAll('.intro')[0],'查看握桥拆解  ↗',()=>{go(0);detailTo(0,1)});link.className='jump'}
 if(j>0&&j<=6){
 page.querySelectorAll('.intro').forEach((el,k)=>{
 let d=g.items[k],quote=d.quote
 if(j===1&&!k)quote='首先读取并分析现有 STL 文件，不要立即开始完整重建。'
 if(j===2)quote='优先采用“构件建模—阵列复制—参数调整—整体装配”的方式降低建模复杂度。'
 if(j===6)quote='每一节和每一节也可以吸附，也可以拆出来放边上'
 if(quote&&(!k||j===4)){
 let b=btn(el,'Prompt：'+quote,()=>$('#notes').click());b.className='prompt3';b.title='查看原始指令与执行记录'
 }
 if(j===2)el.insertAdjacentHTML('beforeend','<div id="livecode"></div><small class="foot3">RhinoCommon　/　v30 样段演示　·　拖动旋转</small>')
 if(j===6){el.insertAdjacentHTML('beforeend',mkCode(3,'viewer.js　147–150'));btn(el,'回到整塔试拼  ↗',()=>{go(0);detailTo(0,0)}).className='jump'}
 })
 }
 if(j===toc.length-1)page.querySelectorAll('.intro').forEach(el=>el.insertAdjacentHTML('beforeend','<a class="jump recordsLink" href="prompts.html">塔影通州 · AI 创作记录 ↗</a>'))
 const tabs=document.createElement('div');tabs.className='details'
 g.items.forEach((s,i)=>btn(tabs,s.tab,()=>detailTo(j,i)))
 page.append(tabs);tabs.hidden=g.items.length<2
 page.setAttribute('aria-label',g.title)
 return page
})
function navUpdate(){
 const g=toc[active],movie=!$('#movie').hidden
 const ix=!active?(movie?($('#partname').textContent.includes('塔顶')?2:1):0):g.i
 g.i=ix
 pages[active].querySelectorAll('.details button').forEach((b,i)=>b.setAttribute('aria-current',ix===i))
 $('#workbench').classList.toggle('playing',movie)
 for(const [id,dx] of [['#prev',-1],['#next',1]]){
 let b=$(id),title=g.items[(ix+dx+g.items.length)%g.items.length].tab
 b.hidden=g.items.length<2;b.title=title;b.setAttribute('aria-label',(dx===1?'下一个细节':'上一个细节')+' · '+title);b.dataset.label=title
 }
 $('#count').textContent=pad(active+1)+'　/　'+pad(toc.length)
 $('#down').textContent=active===toc.length-1?'回到开头':(toc[active+1].p!==g.p?'下一作品　':'')+toc[active+1].title
 $('#down').classList.toggle('up',active===toc.length-1)
 Array.from($('#works').children).forEach((b,j)=>b.setAttribute('aria-current',g.p===j))
 pages.forEach((s,j)=>s.inert=j!==active)
}
function detailTo(j,i,dir=0){
 let g=toc[j],prev=g.i;g.i=(i+g.items.length)%g.items.length
 if(j===2){window.seekStage?.(g.i);navUpdate();return}
 if(!j){if(g.i)showFilm(g.i===2?13:7);else exitFilm()}
 else pages[j].querySelectorAll('.panel').forEach((s,k)=>{
 s.hidden=k!==g.i
 if(!s.hidden&&!reduce&&prev!==k)s.animate([{opacity:0,transform:'translateX('+((dir||Math.sign(k-prev))*42)+'px)'},{opacity:1,transform:'translateX(0)'}],{duration:410,easing:'ease-out'})
 })
 navUpdate()
}
function move(dx){detailTo(active,toc[active].i+dx,dx)}
function go(index){
 const n=Math.min(pages.length-1,Math.max(0,index));if(n===active)return
 if(!active)exitFilm()
 active=n;flow.style.transform='translate3d(0,'+(-100*n)+'%,0)'
 navUpdate();lock=performance.now()+(reduce?130:610)
}
$('#prev').onclick=()=>move(-1);$('#next').onclick=()=>move(1)
$('#down').onclick=()=>go((active+1)%pages.length)
book.forEach(([title],i)=>btn($('#works'),title,()=>go(workStart(i))))
const reels=[]
document.querySelectorAll('.reel').forEach(el=>{
 let pics=[...el.querySelectorAll('img')],marks=[...el.querySelectorAll('.marker')],button=el.querySelector('.playback')
 let i=0,paused=reduce,at=0
 function update(n){i=n;pics.forEach((p,j)=>{p.classList.toggle('live',j===i);marks[j].classList.toggle('live',j===i)})}
 function pause(b){paused=b;icon(button,b?'play':'pause',b?'播放关键帧':'暂停关键帧')}
 marks.forEach((m,j)=>m.onclick=()=>{pause(true);update(j)})
 pause(paused);button.onclick=()=>pause(!paused)
 el.querySelector('.frames').onclick=()=>{pause(true);zoom(pics[i].src)}
 reels.push(now=>{if(paused||!pages[active].contains(el)||!el.offsetWidth){at=0;return}
 if(!at)at=now
 if(now-at>(el.classList.contains('wide')?890:1570)){update((i+1)%pics.length);at=now}})
})
setInterval(()=>{if(!document.hidden&&!light.open&&!drawer.open)reels.forEach(fn=>fn(performance.now()))},110)
$('#directory').onclick=()=>{
 article.innerHTML='<small>SELECTED WORKS</small><h2>作品目录</h2><a class="jump recordsLink" href="prompts.html">塔影通州 · AI 创作记录 ↗</a>'
 toc.forEach((g,j)=>{if(!j||g.p!==toc[j-1].p){let sub=document.createElement('small');sub.textContent=works[g.p];article.append(sub)}btn(article,pad(j+1)+'　　 '+g.title,()=>{drawer.close();go(j)})});drawer.showModal()
}
$('#notes').onclick=()=>{
 const g=toc[active],d=g.items[g.i],info=book[g.p][3][0]
 const quote=d.quote??(!active?info[3]:'')
 const why=d.why||g.items[0].why||info[4]
 const note=d.note||(!active||g.p===2?info[5]:'')
 article.innerHTML='<small>AI 协作　/　CODEX</small><h2>'+(d.h||g.title)+'</h2>'+(quote?'<small>原始指令节选</small><blockquote>Prompt：'+quote+'</blockquote>':'')+'<p>'+why+'</p>'+(note?'<small>展示说明</small><p>'+note+'</p>':'')
 if(active===1&&!g.i)article.innerHTML+='<small>原始任务书节选　/　11 月 27 日</small><blockquote>Prompt：首先读取并分析现有 STL 文件，不要立即开始完整重建。<br><br>Prompt：对于原始 STL 中无法可靠识别的细节，应明确标记，不要擅自将推测作为真实建筑结构。</blockquote>'+mkCode(4,'截面寻峰　/　Python + SciPy')
 if(active===2)article.innerHTML+='<p>演示节选自《建筑标准面.py》和《第七道檐_八面整层_v30_手改标准面.py》。下方三段分别负责排瓦、旋转与叠装检查。</p>'+stageInfo.map((a,i)=>mkCode(i,a[3])).join('')
 if(active===6)article.innerHTML+=mkCode(3,'viewer.js')
 drawer.showModal()
}
function zoom(url){let x=$('#lightbox img');x.src=url;x.className='';x.onclick=()=>x.classList.toggle('big');light.showModal()}
document.querySelectorAll('.media').forEach(b=>b.onclick=()=>zoom(b.querySelector('img').src))
for(const d of [drawer,light]){d.querySelector('.close').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()}}
document.querySelectorAll('.sweep input').forEach(el=>{
 el.oninput=()=>el.parentElement.style.setProperty('--cut',el.value+'%')
})
const appDialog=$('#experience'),returnBtn=$('#returnToSite')
let sandboxFrame
function openApp(button){
 const solar=button.dataset.app==='sprout'
 const frame=(solar&&sandboxFrame)||document.createElement('iframe')
 frame.title=solar?'三教日照沙盘':'车棚视角对比'
 $('#appTip').textContent=solar?'拖动时间轴观察阴影　·　可在沙盘内保存工程':'左右拖动旋转视角　·　滚轮缩放'
 appDialog.showModal()
 if(!frame.isConnected){
   if(solar)sandboxFrame=frame
   frame.src=solar?'media/sprout.html':'media/canopy.html'+(button.dataset.mode?'#open':'')
   appDialog.append(frame)
 }
 frame.hidden=false
 frame.focus()
}
returnBtn.onclick=()=>appDialog.close()
appDialog.onclose=()=>{
 for(const frame of appDialog.querySelectorAll('iframe')){
   if(frame===sandboxFrame)frame.hidden=true
   else frame.remove()
 }
}
window.addEventListener('message',e=>{
 if(appDialog.open&&e.data==='portfolio-return'&&e.source===appDialog.querySelector('iframe:not([hidden])')?.contentWindow)appDialog.close()
})
document.querySelectorAll('.launch').forEach(el=>el.onclick=()=>openApp(el))
let accum=0,lastWheel=0,axis='',busy=false
document.addEventListener('wheel',e=>{
 if(e.target.closest?.('pre')&&e.target.scrollHeight>e.target.clientHeight)return
 if(appDialog.open||drawer.open||light.open||e.ctrlKey||e.altKey)return
 e.preventDefault()
 let now=performance.now(),horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey
 let gap=now-lastWheel;lastWheel=now
 if(gap>155||axis!==horizontal){accum=0;busy=false}
 axis=horizontal
 if(now<lock||busy)return
 let d=(horizontal?(e.deltaX||e.deltaY):e.deltaY)*(e.deltaMode===1?24:1)
 if(d*accum<0)accum=0
 accum+=d
 if(Math.abs(accum)<17)return
 busy=true;horizontal?move(Math.sign(accum)):go(active+Math.sign(accum));accum=0
},{passive:false})
document.addEventListener('keydown',e=>{
 if(appDialog.open||light.open||drawer.open)return
 if(e.key==='Escape')return exitFilm()
 if(e.target.matches('input')&&(!e.target.closest('.sweep')||!['ArrowUp','ArrowDown','PageUp','PageDown'].includes(e.key)))return
 const k=e.key
 if(k==='ArrowDown'||k==='PageDown'||k===' '&&!e.target.matches('button'))go(active+1)
 else if(k==='ArrowUp'||k==='PageUp')go(active-1)
 else if(k==='Home')go(0)
 else if(k==='End')go(pages.length-1)
 else if(k==='ArrowLeft'||k==='ArrowRight')move(k==='ArrowLeft'?-1:1)
 else return
 e.preventDefault()
})
let blockClick=0
$('#reader').addEventListener('pointerdown',e=>{
 gesture=null
 if(!e.isPrimary||e._model||e.target.closest('input,pre,.transport,.details,#tools,.side,.scrub')||e.pointerType==='mouse'&&e.target.id==='scene')return
 gesture=[e.x,e.y,e.pointerId]
})
window.addEventListener('pointerup',e=>{
 if(!gesture||gesture[2]!==e.pointerId)return
 let x=e.x-gesture[0],y=e.y-gesture[1];gesture=null
 if(Math.max(Math.abs(x),Math.abs(y))<38)return
 blockClick=performance.now()+250
 if(Math.abs(x)>Math.abs(y))move(-Math.sign(x));else go(active-Math.sign(y))
})
document.addEventListener('click',e=>{if(performance.now()<blockClick&&e.detail){e.stopImmediatePropagation();e.preventDefault()}},true)
window.addEventListener('pointercancel',()=>gesture=null)
navUpdate()
