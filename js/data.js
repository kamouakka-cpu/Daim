window.DD = (function(){
/* exercise: id, name {ar,en}, sets, reps {ar,en}, type kg|bw|time, rest seconds */
const E=(id,ar,en,s,r,t,rest)=>({id,n:{ar,en},s,r:typeof r==='object'?r:{ar:String(r),en:String(r)},t:t||'kg',rest:rest??90});
const T=(ar,en)=>({ar,en});
const P1={
0:{title:T('جسم كامل — قوة','Full body — strength'),ex:[E('squat','سكوات','Squat',3,8,'kg',180),E('bench','بنش برس','Bench press',3,8,'kg',180),E('brow','باربل رو','Barbell row',3,10),E('plank','بلانك','Plank',3,T('40 ثانية','40 sec'),'time',60)]},
2:{title:T('جسم كامل — جذب ودفع','Full body — pull & push'),ex:[E('pullup','بول-أب','Pull-up',3,'6-8','bw',120),E('ohp','أوفرهيد برس','Overhead press',3,8),E('rdl','روماني ديدليفت','Romanian deadlift',3,10),E('dips','ديبس','Dips',3,8,'bw')]},
4:{title:T('جسم كامل — رجلين وكارديو','Full body — legs & cardio'),ex:[E('lunge','لونجيز','Lunges',3,T('10 لكل رجل','10 each leg')),E('pushup','بوش-أب','Push-up',3,15,'bw',60),E('pulldown','لات بولداون','Lat pulldown',3,10),E('box','قفز على صندوق','Box jump',3,5,'bw'),E('cardio','كارديو خفيف','Easy cardio',1,T('8 دقائق','8 min'),'time',0)]}};
const P2={
0:{title:T('علوي — قوة','Upper — strength'),ex:[E('bench','بنش برس','Bench press',4,'5-6','kg',180),E('pullup','بول-أب بوزن','Weighted pull-up',4,'5-6','bw',180),E('ohp','أوفرهيد برس','Overhead press',3,8),E('crow','كيبل رو','Cable row',3,10),E('lat','رفع جانبي','Lateral raise',3,15,'kg',60)]},
2:{title:T('سفلي — قوة وانفجار','Lower — strength & power'),ex:[E('box','قفز على صندوق','Box jump',4,4,'bw'),E('squat','سكوات','Squat',4,'5-6','kg',180),E('rdl','روماني ديدليفت','Romanian deadlift',3,8),E('lunge','لونجيز','Lunges',3,T('10 لكل رجل','10 each leg')),E('hlr','ليغ رايز معلق','Hanging leg raise',3,12,'bw',60)]},
4:{title:T('علوي — حجم','Upper — volume'),ex:[E('incline','إنكلاين دمبل برس','Incline DB press',4,'8-10'),E('pullup','بول-أب','Pull-up',3,T('للفشل','to failure'),'bw',120),E('dips','ديبس','Dips',3,'10-12','bw'),E('drow','دمبل رو','Dumbbell row',3,10),E('arms','بايسبس + ترايسبس','Biceps + triceps',3,12,'kg',60)]},
5:{title:T('سفلي + أداء رياضي','Lower + athletic'),ex:[E('dl','ديدليفت','Deadlift',3,5,'kg',180),E('bss','بلغاري سبليت سكوات','Bulgarian split squat',3,8),E('sprint','سبرينت','Sprint',6,T('20 ثانية','20 sec'),'time',60),E('circuit','دائرة: بيربي + سكيبينغ + ماونتن كلايمرز','Circuit: burpees + skipping + mountain climbers',1,T('10 دقائق','10 min'),'time',0)]}};
const CUE={
squat:T('صدر طالع، الركابي مع اتجاه الصوابع، نزل حتى الفخذ يوازي الأرض.','Chest up, knees track over toes, go down until thighs are parallel.'),
bench:T('الكتاف مشدودين لور، الرجلين ثابتين فالأرض، نزل البار للصدر بالتحكم.','Shoulder blades pinched back, feet planted, lower the bar to your chest under control.'),
brow:T('الظهر مستقيم، جر البار للسرة، وضم الكتاف فالفوق.','Flat back, pull the bar to your belly button, squeeze shoulder blades at the top.'),
plank:T('الجسم خط مستقيم، شد الكرش والمؤخرة، ما تهبطش الحوض.','Straight line head to heel, brace abs and glutes, keep hips from sagging.'),
pullup:T('بدا من تعليق كامل، جر الكوعين للتحت حتى يفوت الذقن البار.','Start from a dead hang, drive elbows down until your chin clears the bar.'),
ohp:T('شد الكرش والمؤخرة، البار يطلع قريب من الوجه، وما تقوسش الظهر.','Brace abs and glutes, bar travels close to your face, no lower-back arch.'),
rdl:T('الركابي مطويين شوية، رجع المؤخرة لور، والبار قريب من الرجلين.','Soft knees, push hips back, keep the bar close to your legs.'),
dips:T('ميل شوية للقدام، نزل حتى يوازي الكتف الكوع، وما تزيدش.','Lean slightly forward, lower until shoulders reach elbow height, no deeper.'),
lunge:T('خطوة طويلة، الركبة اللورانية قريبة من الأرض، والجذع مستقيم.','Long step, back knee close to the floor, torso upright.'),
pushup:T('الجسم مستقيم، الكوعين فـ 45 درجة، والصدر يقرب من الأرض.','Body straight, elbows at 45°, chest close to the floor.'),
pulldown:T('جر البار للصدر الفوقاني، وما تميلش بزاف لور.','Pull the bar to your upper chest without leaning far back.'),
box:T('قفز بالذراعين، نزل بنعومة فوق الصندوق، وهبط بالمشي ماشي بالقفز.','Swing your arms, land softly on the box, step down instead of jumping.'),
cardio:T('سرعة كتقدر تهضر فيها بجمل قصيرة.','A pace where you can still talk in short sentences.'),
crow:T('جلس مستقيم، جر للكرش، ورجع ببطء.','Sit tall, pull to your stomach, return slowly.'),
lat:T('وزن خفيف، طلع حتى لمستوى الكتف، والكوع مطوي شوية.','Light weight, raise to shoulder height, elbows slightly bent.'),
hlr:T('بلا تأرجح، طلع الرجلين بالكرش ماشي بالزخم.','No swinging: lift your legs with your abs, not momentum.'),
incline:T('البنك على 30 درجة، نزل الدمبلز حتى لجنب الصدر.','Bench at 30°, lower the dumbbells to the sides of your chest.'),
drow:T('يد وركبة فوق البنك، جر الدمبل للجيب.','Hand and knee on the bench, pull the dumbbell to your hip pocket.'),
arms:T('الكوعين ثابتين، طلع ونزل بالتحكم بلا زخم.','Elbows fixed, controlled up and down, no swinging.'),
dl:T('البار فوق نص الرجل، الظهر مستقيم، ودفع الأرض برجليك.','Bar over mid-foot, flat back, push the floor away with your legs.'),
bss:T('رجل لور فوق البنك، نزل مستقيم، والوزن على الرجل القدامية.','Rear foot on the bench, drop straight down, weight on the front leg.'),
sprint:T('سخن مزيان قبل، جري بكل قوتك، ومشي فالراحة.','Warm up well, run all-out, walk during the rest.'),
circuit:T('دور بلا وقفات طويلة، وحافظ على الشكل حتى ملي تعيا.','Keep moving with short breaks, and keep form even when tired.')};
const BAR=['squat','bench','brow','ohp','rdl','dl'];
const INC={squat:5,dl:5,rdl:5,bench:2.5,ohp:2.5,brow:2.5,crow:2.5,pulldown:2.5,incline:2,drow:2,lunge:2,bss:2,lat:1,arms:1};
const LIFTS=['bench','squat','dl','rdl','ohp','brow','pullup','dips'];
const NAMES={};for(const P of[P1,P2])for(const d in P)for(const e of P[d].ex)if(!NAMES[e.id])NAMES[e.id]=e.n;NAMES.pullup=T('بول-أب','Pull-up');
const LEVELS={ar:['راجع','ثابت','حديدي','صلب','رياضي','وحش','أسطورة'],en:['Comeback','Steady','Iron','Solid','Athlete','Beast','Legend']};
const QUOTES={ar:['قليل دايم خير من كثير منقطع.','الحصة اللي ما بغيتيهاش هي اللي كتبنيك.','ما تطيحش جوج حصص متتابعين. وحدة كتطيح، جوج كتولي عادة.','حتى 20 دقيقة كتحسب. المهم تحضر.','نتا ماشي كتبدا من الصفر، كتبدا من سنة ديال الخبرة.','النعاس والماكلة نص التدريب.','الجسم كيتبدل فالأسابيع، والعقلية كتتبدل فالحصة.','ما تقارنش راسك بالفيديوهات، قارن راسك بالأسبوع اللي فات.'],
en:['A little, done always, beats a lot done once.','The session you don’t feel like doing is the one that builds you.','Never miss twice. One miss is a slip, two is a habit.','Even 20 minutes counts. Just show up.','You’re not starting from zero, you’re starting from a year of experience.','Sleep and food are half the training.','The body changes in weeks; the mindset changes in one session.','Don’t compare yourself to videos. Compare yourself to last week.']};
const RULES={ar:[['الرجوع (أسبوع 1-3)','خدم بـ 60-70% من الأوزان القديمة، وخلي 2-3 تكرارات فالخزان. ما توصلش للفشل.'],['الزيادة','التطبيق كيقترح عليك الوزن: إلى كملتي جميع المجموعات بالتكرارات الكاملة، كيزيد 2.5 كغ فالبنش والبرس و5 كغ فالسكوات والديدليفت.'],['الأسبوع الخفيف','كل 5 أسابيع فالمرحلة 2 كاين أسبوع خفيف: مجموعة أقل و60% من الوزن، باش يرتاح الجسم ويرجع أقوى.'],['ما تطيحش جوج','إلى طاحت حصة، الجاية ضرورية. ما عندكش الوقت؟ دير الحصة الصغيرة (20 دقيقة).'],['الهدف الأسبوعي','3 حصص فالأسبوع على الأقل. هادا هو اللي كيحسب السلسلة ديالك.'],['الراحة','90 ثانية، و3 دقائق فالحركات الثقيلة. المؤقت كيبدا بوحدو.'],['الكرياتين','5 غرام كل نهار، حتى فأيام الراحة، وزيد فالماء.'],['البروتين','1.8 غرام لكل كيلو من وزنك فالنهار.'],['النعاس','7 سوايع على الأقل، وحاول تكون ثابتة فكل أسبوع.'],['الإثنين','ديما راحة: نهار تبدال التوقيت.'],['الألم','إلى حسيتي بألم فالمفصل ماشي فالعضلة، وقف الحركة.']],
en:[['Comeback (weeks 1-3)','Use 60-70% of your old weights and keep 2-3 reps in the tank. Never go to failure.'],['Progression','The app suggests your weight: when you hit every set with full reps, it adds 2.5 kg on bench and press and 5 kg on squat and deadlift.'],['Light week','Every 5th week of phase 2 is a light week: one set less at 60% weight, so your body recovers and comes back stronger.'],['Never miss twice','If you miss a session, the next one is a must. No time? Do the 20-minute mini session.'],['Weekly target','At least 3 sessions a week. That is what keeps your streak alive.'],['Rest','90 seconds, 3 minutes on heavy lifts. The timer starts by itself.'],['Creatine','5 g every day, rest days too, and drink more water.'],['Protein','1.8 g per kg of body weight per day.'],['Sleep','At least 7 hours, as regular as you can each week.'],['Monday','Always rest: it is your shift-change day.'],['Pain','If you feel pain in a joint rather than the muscle, stop the exercise.']]};
const FOODS=[[T('بيضة','Egg'),6],[T('100غ دجاج','100g chicken'),31],[T('100غ تون','100g tuna'),25],[T('كاس حليب','Glass of milk'),8],[T('ياغورت','Yogurt'),5],[T('100غ لحم','100g beef'),26],[T('سكوب بروتين','Protein scoop'),24],[T('100غ عدس','100g lentils'),9]];
return {P1,P2,CUE,BAR,INC,LIFTS,NAMES,LEVELS,QUOTES,RULES,FOODS};
})();
