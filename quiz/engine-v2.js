/* Deterministic planning suggestions, not live availability or an AI service. */
function recommend(a) {
 const alcoholFree = a.wine==='We prefer alcohol-free'||a.wine==='I am under 18';
 const family=a.party==='Family with under-18s';
 const mixed=a.wine==='Some drink, some do not';
 let primary='Classic Golden Mile Wine Valley Safari';
 let why='A welcoming introduction to the valley, with WVS doing the driving.';
 if(a.interest==='Food and pairings'||a.taste==='Food and wine pairings'||a.taste==='Blend and bottle my own wine') {primary='Golden Mile Deluxe Wine Valley Safari';why='Your interest in hands-on experiences and pairings suits the Deluxe selection.';}
 if(a.budget==='Value-conscious'||a.budget==='Optional ZAR guide: under R900 per adult'){primary='Classic Golden Mile Wine Valley Safari';why='Your budget preference makes Classic a useful starting point; ask WVS for current prices and inclusions before deciding.';}
 if(a.pace==='Make it special — private or tailored'||a.party==='Celebration or work group'){primary='VIP Voyage — Private and Custom Tours';why='A tailored enquiry gives your group room to shape the day and discuss its occasion.';}
 if(alcoholFree){primary='Ask WVS about an alcohol-free scenic day';why='You prefer no alcohol. Ask about suitable scenery, food and nature experiences; no wine tastings are recommended for you.';}
 if(family){primary='Classic Golden Mile — ask for family planning advice';why='WVS recommends discussing family-suitable estates and add-ons in advance. No wine tasting is recommended for under-18s.';}
 const base=a.base==='Help me choose'?(a.interest==='Village life and slow exploring'?'Montagu':'Robertson'):a.base;
 return {primary,why,base,alcoholFree,family,mixed,
 secondary:alcoholFree?['Nature and village exploring — independent options']:['Classic Golden Mile Wine Valley Safari','Golden Mile Deluxe Wine Valley Safari'].filter(x=>x!==primary),
 accommodation:a.stay==='Already arranged'?'Keep your existing accommodation; confirm the departure-point journey.':a.stay==='Day visit only'?'No overnight stay requested. Leave enough time for arrival and onward travel.':'Ask WVS to confirm its personally recommended guesthouses for your base. Blou Pieke Boutique Hotel is a verified Montagu departure point, not yet a verified preferred accommodation partner.',
 notes:[`Wine preferences: ${a.wine}. ${a.wine==='Wine enthusiasts (18+)'?'Ask WVS about the Golden Ticket VIP as another wine-focused option.':a.wine==='Curious beginners (18+)'?'An introductory approach can help you discover styles without needing wine knowledge.':''}`,`Base: ${base}. Avoid changing towns repeatedly in one day.`,`Season: ${a.timing}. Confirm conditions and operating dates; allow indoor alternatives in poor weather.`,`Group: ${a.party}${a.group?' — '+a.group:''}.`, `Budget: ${a.budget}; request current inclusions and a quote, not a guaranteed price.`, `Pace: ${a.pace}.`, `Getting around: ${a.transport}. Never drive after drinking.`, `Access/food planning: ${a.needs}; confirm directly before booking.`,a.room?`Stay preference: ${a.room}.`:'',mixed?'Confirm alcohol-free choices and non-drinker rates with WVS.':'',family?'Ask about child-suitable add-ons and seating before booking.':''].filter(Boolean)};
}
function itinerary(a,days) {
 const n=Number(days);if(!Number.isInteger(n)||n<1||n>7)throw Error('Choose 1–7 days. For longer stays request a custom extension.');
 const r=recommend(a), tour=r.alcoholFree?'A WVS enquiry for an alcohol-free scenic experience':r.primary;
 const main= a.activity==='Birdlife and gentle nature time'?'Vrolijkheid nature and birdwatching enquiry near Robertson/McGregor; check CapeNature access and conditions':a.activity==='Scenic river experience'?'Ask WVS about a Viljoensdrift river experience; confirm weather, sailing and age suitability':a.activity==='Food and local flavours'?'An unhurried local food stop in your base town; confirm dietary requirements':'A gentle village wander in your chosen base; choose a manageable route';
 let plan=[];
 if(n===1)plan=[{day:1,morning:'Arrive with a generous buffer; pre-confirm departure arrangements.',main:tour,evening:'Relax locally; arrange a sober driver or transfer for onward travel.'}];
 else {plan.push({day:1,morning:`Arrive and settle in ${r.base}.`,main:main,evening:'Dinner close to your base; allow rest after travelling.'});plan.push({day:2,morning:'Breakfast; pre-confirm pickup and access needs.',main:tour+' — reserve the whole day, without extra cross-valley stops.',evening:'A relaxed evening at your base; no self-driving after tasting.'});
 const extras=[main,'A slow day exploring your base town, with time for independent shops and cafés','One pre-confirmed nearby experience, chosen with WVS to suit your interests','A free day for rest, scenery and weather changes','An easy final local morning; leave a generous departure buffer'];
 for(let d=3;d<=n;d++)plan.push({day:d,morning:a.pace==='Relaxed — leave room to linger'?'A slow start and breakfast at your base.':'Breakfast; confirm today’s route and transfers.',main:extras[d-3],evening:d===n?'Pack and confirm your onward journey.':'Return to the same base for a relaxed evening.'});}
 return {summary:r,days:plan,disclaimer:'An indicative rule-based itinerary, not reservations. Opening dates, transport, guesthouse recommendations, prices and availability require confirmation. Wine experiences are for adults 18+ only.'};
}


function activeQuestions(model,a) {
 return [...model.openers,...model.branches.filter(q=>q.id==='room'?!['Already arranged','Day visit only'].includes(a.stay):q.id==='taste'?!['We prefer alcohol-free','I am under 18'].includes(a.wine)&&a.party!=='Family with under-18s':q.id==='group'?a.party==='Celebration or work group':true)];
}
function cleanAnswers(model,a){
 const out={}; activeQuestions(model,a).forEach(q=>{if(q.options.includes(a[q.id]))out[q.id]=a[q.id]});return out;
}
if(typeof module!=='undefined')module.exports={recommend,itinerary,activeQuestions,cleanAnswers};
