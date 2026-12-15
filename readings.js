// Original prompts for cultural reading, kept separate from the astronomical model.
const Readings=(()=>{
  const pairs=s=>s.trim().split('\n').map(row=>row.split('|'));
  const xiu=pairs(`
龙角由两颗星标出，角宿一是麦穗星。开端最需要明确方向。|Two stars mark the dragon’s horns. Start by choosing a direction.
亢在龙首之后，像抬起的颈。坚持立场时也要能回头。|The dragon lifts its neck. Defend a view but allow revisions.
氐指根基，四星围出一方天地。先检查最底层的假设。|A four-star foundation. Check the assumptions underneath.
房如龙腹的居所。给计划留出能容纳变化的空间。|A chamber in the dragon. Leave room for change.
心宿二又称大火，红色显著。留意真正使你投入的事情。|The red Heart is Antares, the Great Fire. Notice what sustains your attention.
弯曲的星列构成龙尾。收尾时回看一路留下的线索。|A curving tail. Review the trail before finishing.
形如簸箕，古人借它想象风。筛掉杂声，留下证据。|A winnowing basket linked with wind. Separate evidence from noise.
南斗六星如斗。分配时间前，先量清手里有多少。|The six stars of the Southern Dipper suggest measuring what is available.
牛宿与农事意象相连，牛郎星另属河鼓。把目标拆成日常功课。|The Ox evokes farm work. Altair belongs to River Drum. Build a routine.
女宿常与织作相联，织女星另属织女。把零碎线索织成整体。|The Maiden evokes weaving. Vega belongs to a separate group. Connect loose threads.
虚的名字留下空白。试着暂缓填满每一段时间。|Emptiness leaves space. Keep part of the day unplanned.
危有高屋之意。站得高时，更要看清立足点。|A rooftop. From high ground, check your footing.
营室曾为营建授时。动工前先画出结构。|The Encampment once marked a building season. Draw a plan first.
东壁如墙，与室相邻。哪些边界需要说明？|A wall beside the Encampment. Which boundaries need stating?
奎宿星点曲折，后世关联文章。把纷繁的思绪写下来。|A winding figure associated with writing. Write down tangled ideas.
娄有聚拢之意。先找到可以一起做事的人。|Gathering. Find the people who can join you.
胃如仓廪。盘点储备，分清需要和余量。|A storehouse. Distinguish needs from reserves.
昴宿是紧凑的昴星团。相近的光点也有各自的亮度。|The Pleiades form a tight cluster. Each member still has its own brightness.
毕如长柄捕网。检查遗漏，也给意外留出口。|A long-handled net. Check for omissions and leave an exit.
觜如鸟喙，星群很小。开口之前，先把问题说准。|A small beak. Choose precise words before speaking.
参宿腰带三星成列，与商星常被诗人并提。错过也可能是时机未合。|Three belt stars recall the tale of Shen and Shang. Timing can keep people apart.
井宿像井栏。谁在维护共同使用的资源？|A well enclosure. Who maintains a shared resource?
鬼宿围绕积尸气，望远镜中是蜂巢星团。给记忆留一席之地。|The Ghost surrounds the Beehive Cluster. Make room for remembrance.
柳如垂枝。试着换一种更柔和的办法。|Willow branches bend. Try a gentler method.
星宿又称七星。找一颗足够稳定的参照物。|The Seven Stars suggest choosing a reliable reference.
张像张开的网。展开计划时，也检查承受力。|A spreading net. Check capacity before expanding.
翼宿如朱鸟张翅。远行之前先确认落脚处。|Wings in flight. Choose a landing place before taking off.
轸以车舆为象。抵达一个节点后，再决定下一程。|A chariot. Reach one milestone before choosing the next.
`);
  const major=pairs(`
统筹与责任，先确定谁有决定权|coordination and decision rights
筹划与变通，预备一条替代路线|planning and alternatives
公开表达，说明自己能承担的部分|visibility and responsibility
执行与管理，量化投入与进展|execution and measurement
调和与舒适，别让回避代替休息|ease without avoidance
规则与分寸，先说清底线|rules and boundaries
储备和守成，安排可持续的节奏|reserves and continuity
细致与照料，留意没说出口的需要|care for unspoken needs
好奇与交际，辨别兴趣与长期投入|curiosity and lasting commitments
辨析与言语，先复述再回应|debate and careful listening
协调与公平，明确彼此职责|fairness and shared duties
守护与经验，分清支持与代劳|mentorship without taking over
果断与独立，行动前设置退出条件|decisiveness with exit criteria
重整与突破，先试验再替换旧办法|renewal through small experiments
`);
  const palace=pairs(`
自我定位|Identity
手足及同辈的合作|Peers
亲密关系中的沟通|Partnership
后辈、陪伴和创作|Children and creation
资源分配习惯|Resources
日常作息与自我照顾|Daily care
出行和环境变化|New surroundings
朋友与伙伴|Friendship
工作与长期志向|Vocation
居所和家庭空间|Home
内在满足与休闲|Inner life
长辈和传承|Elders
`);
  const bodies=pairs(`
太阳 · 日|Sun
太阴 · 月|Moon
辰星 · 水|Mercury
太白 · 金|Venus
荧惑 · 火|Mars
岁星 · 木|Jupiter
镇星 · 土|Saturn
罗睺 · 平升交点|Rahu · mean ascending node
计都 · 平降交点|Ketu · mean descending node
月孛 · 平远地点|Mean lunar apogee
紫气 · 象数虚星|Purple Qi · symbolic cycle
`);
  const light=pairs(`
日照万物，借指愿意公开承担的目标|Visible purpose
月有盈亏，观察自己的感受与节奏|Emotional rhythms
往来传递，重在核对信息|Communication and accuracy
以和为美，留意关系中的互惠|Reciprocity and beauty
热烈迅速，给行动设置停顿|Energy and restraint
循岁而行，适合审视长期学习|Learning over time
缓慢而稳，想到边界与耐心|Limits and patience
交会之处，借指新牵引|New attractions
与升交点相对，借指放下旧牵挂|Letting go
距离最远处，借指退一步观察|Distance and perspective
传统木余意象，借指缓慢积累|Gradual cultivation
`);
  const hex=pairs(`
蓄力有时，不急着证明自己。|Build strength before seeking recognition.
给别人留空间，也说清能承接多少。|Offer support within your capacity.
初创多阻，先打通最小的一步。|Start with one small opening.
把不懂的地方变成具体问题。|Turn uncertainty into a clear question.
等待时备好下一步所需。|Prepare while waiting.
先确认分歧，避免只争输赢。|Identify the disagreement before arguing.
众人同行，先约定纪律与分工。|Agree on duties before mobilizing.
建立信任要看持续的行动。|Trust grows from repeated actions.
小处积累，暂缓扩大范围。|Accumulate small gains in understanding.
临界处要谨慎，先辨明规则。|Tread carefully near boundaries.
交流顺畅时，照顾容易被忽略的声音。|Include quiet voices while dialogue flows.
沟通受阻，先找共同语言。|Restore a shared vocabulary.
围绕共同目标寻找伙伴。|Unite around a shared purpose.
拥有得多，更要说明怎么分配。|Abundance calls for fair distribution.
给成果留出接受检验的余地。|Let results be examined.
热情能动员人，也要安排后续。|Plan beyond initial enthusiasm.
顺势之前，想清自己在跟随谁。|Know whom you follow.
旧问题反复，检查根源。|Trace recurring trouble to its cause.
亲自到场，听一线的说法。|Listen to those nearest the work.
先观察全局，再决定介入程度。|Observe before intervening.
找出卡住事情的具体障碍。|Identify the bottleneck.
修饰之外，还要看内容。|Look past appearances.
逐层剥落时，保护必要部分。|Protect essentials amid loss.
回到起点，重新建立节奏。|Return to a workable rhythm.
核对事实，放下过度猜测。|Check facts before speculating.
积蓄才学，等到能用得上。|Cultivate skills before applying them.
留意每天吸收的内容和说出的话。|Consider what you take in and say.
负荷过重，寻找分担的支点。|Share an excessive load.
反复遇险，把经验写成步骤。|Make lessons repeatable.
寻找能照亮问题的可靠依据。|Seek a dependable source of clarity.
感应来自双向回应。|Notice mutual responses.
坚持之前先确定能否长期维持。|Choose a sustainable commitment.
暂退一步，保留选择。|Step back to preserve options.
力量充足时也要守住分寸。|Use strength with restraint.
让进展被看见，也让人能提意见。|Show progress and welcome feedback.
环境不利时，保护内在判断。|Preserve judgment in adversity.
从身边关系的责任分工开始。|Clarify responsibilities at home.
求同之前，先承认不同。|Acknowledge differences first.
路不通，先求助或绕行。|Ask for help or take a detour.
松开一个旧结，给修复留时间。|Release tension and allow repair.
减少非必要的消耗。|Reduce unnecessary demands.
把新增的能力用于共同目标。|Put new capacity to shared use.
作出决定时说明原因与界限。|Explain a decision and its limits.
突然相遇，先了解再承诺。|Explore a new encounter before promising.
聚集之后，约定如何协作。|Turn a gathering into cooperation.
稳步向上，确认每个落脚点。|Advance one secure step at a time.
条件有限时，先守住基本需求。|Protect basic needs under pressure.
共用的井需要长期维护。|Maintain shared resources.
改变旧办法前先建立共识。|Build consent before changing a system.
用好现有条件，转化成具体成果。|Turn available materials into useful work.
受惊之后，先恢复秩序。|Regain composure after a shock.
知道何时停下，也是一种能力。|Recognize when to stop.
循序渐进，不跳过准备。|Respect the necessary stages.
关系未明，重新确认各自角色。|Clarify roles in an uncertain bond.
盛时留意容易遮蔽的细节。|Notice what abundance can obscure.
身在异地，先了解当地习惯。|Learn the customs of new surroundings.
柔和而持续地表达。|Communicate gently and consistently.
喜悦适合分享，也要真诚倾听。|Share joy and listen sincerely.
化解隔阂，从一个共同点开始。|Dissolve distance through common ground.
设定可执行的限度。|Set a workable limit.
信任从言行一致开始。|Match words and actions.
重视小处，避免一步跨得太远。|Attend to details and modest steps.
完成之后检查薄弱环节。|Inspect weaknesses after completion.
接近终点，再核对最后一步。|Double-check the last step.
`);
  const focus=pairs(`
综合 · 自我|General
事业 · 学习|Work & study
关系 · 相处|Relationships
资源 · 规划|Resources
家庭 · 居所|Home
`);
  const prompt=pairs(`
把最在意的事写成一句话，再列出一个能验证它的小行动。|Write one priority and one small way to test it.
先做一份能交给别人看的小成果，再请对方指出最薄弱的一处。|Make one small sample and invite specific feedback.
分别写下自己的需要和对对方的猜测，再用一次对话核实后者。|Separate needs from assumptions and check the latter in conversation.
把可用时间和精力列出来，先给最重要的一项留足余量。|List available time and energy. Reserve room for the main priority.
先商量一条共同的生活约定，一周后再看是否合适。|Try one household agreement and review it in a week.
`);
  const helpers=pairs(`
左辅|分担事务，让帮助具体可行|Practical support
右弼|互补与协作，给伙伴留余地|Complementary roles
文昌|条理与文字，先整理再表达|Organized writing
文曲|感受与审美，留意表达方式|Artistic expression
天魁|来自前辈的指导，主动请教|Seek mentorship
天钺|不显眼的助力，记得致谢|Acknowledge quiet assistance
禄存|积累与保管，珍惜已有资源|Stewardship
天马|流动与迁移，预留适应时间|Allow time for change
擎羊|锋芒与直接，先确认分寸|Use directness with care
陀罗|延迟与反复，找出阻力所在|Locate recurring obstacles
火星|急切的行动，先留出缓冲|Pause before acting
铃星|累积的紧张，及早沟通|Communicate tension early
地空|想象和留白，分辨愿景与现实|Separate vision from reality
地劫|取舍与消耗，检查隐性成本|Notice hidden costs
`);
  return {helpers,xiu,major,palace,bodies,light,hex,focus,prompt};
})();
