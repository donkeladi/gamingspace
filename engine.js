(function(root){
const roles={
 shadow:{name:'Bayang',team:'Bayang',icon:'◈',desc:'Pilih seorang penduduk untuk disingkirkan setiap malam. Kenali rakan Bayang anda.'},
 keeper:{name:'Penjaga Pelita',team:'Kampung',icon:'✧',desc:'Lindungi seorang pemain pada malam hari. Orang yang sama tidak boleh dilindungi dua malam berturut-turut.'},
 tracker:{name:'Jejak',team:'Kampung',icon:'⌕',desc:'Siasat seorang pemain setiap malam untuk mengetahui pihak mereka.'},
 witness:{name:'Saksi',team:'Kampung',icon:'❖',desc:'Sekali setiap perlawanan, siasat seorang pemain dan siarkan pihaknya kepada semua pada waktu pagi.'},
 villager:{name:'Penduduk',team:'Kampung',icon:'✦',desc:'Bincang, perhatikan dan undi untuk menyingkirkan semua Bayang.'}
};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const durations={reveal:12,night:24,day:45,vote:22};
class Game{
 constructor(code,host,practice=false){this.code=code;this.host=host;this.practice=practice;this.players=[];this.phase='lobby';this.round=0;this.log=[];this.chat=[];this.actions={};this.deadline=0;this.winner=null}
 add(id,name,bot=false){if(this.phase!=='lobby'||this.players.length>=10||this.players.some(p=>p.id===id))return false;this.players.push({id,name:String(name).trim().slice(0,20)||'Pemain',bot,alive:true,role:null,notes:[],used:false,last:null});return true}
 remove(id){if(this.phase==='lobby')this.players=this.players.filter(p=>p.id!==id);else{const p=this.players.find(p=>p.id===id);if(p)p.bot=true}}
 note(t){this.log.push(t);if(this.log.length>50)this.log.shift()}
 fill(n=6){const names=['Melur','Jebat','Kirana','Bayu','Embun','Seroja','Rimba','Teratai','Suria'];while(this.players.length<n){const name=names.find(n=>!this.players.some(p=>p.name===n))||'Bot '+this.players.length;this.add('bot-'+Math.random().toString(36).slice(2),name,true)}}
 start(){if(this.phase!=='lobby'||this.players.length<5)return false;const count=this.players.length;let deck=['shadow','keeper','tracker','witness'];if(count>=7)deck.push('shadow');if(count>=10)deck.push('shadow');while(deck.length<count)deck.push('villager');shuffle(deck);this.players.forEach((p,i)=>Object.assign(p,{role:deck[i],alive:true,used:false,last:null,notes:[]}));this.log=[];this.chat=[];this.winner=null;this.round=1;this.note('Senja turun. Rahsia telah dibahagikan.');this.enter('reveal');return true}
 enter(phase,now=Date.now()){this.phase=phase;this.actions={};this.deadline=now+durations[phase]*1000}
 targets(p){if(!p||!p.alive)return [];const a=this.players.filter(q=>q.alive&&q.id!==p.id);if(this.phase==='vote')return a;if(this.phase!=='night')return [];if(p.role==='shadow')return a.filter(q=>q.role!=='shadow');if(p.role==='keeper')return this.players.filter(q=>q.alive&&q.id!==p.last);if(p.role==='tracker'||(p.role==='witness'&&!p.used))return a;return []}
 act(id,target){const p=this.players.find(q=>q.id===id);if(Date.now()>this.deadline||!this.targets(p).some(q=>q.id===target))return false;this.actions[id]=target;return true}
 say(id,value){const p=this.players.find(q=>q.id===id);const t=String(value||'').trim().slice(0,160);if(!p||!p.alive||!['day','lobby','vote'].includes(this.phase)||!t)return false;this.chat.push({name:p.name,text:t});if(this.chat.length>60)this.chat.shift();return true}
 tally(ids){const counts={};ids.forEach(id=>{let t=this.actions[id];if(t)counts[t]=(counts[t]||0)+1});let list=Object.entries(counts).sort((a,b)=>b[1]-a[1]);return list.length&&(!list[1]||list[0][1]>list[1][1])?list[0][0]:null}
 eliminate(id){let p=this.players.find(q=>q.id===id&&q.alive);if(!p)return false;p.alive=false;this.note(p.name+' tersingkir. Peranan: '+roles[p.role].name+'.');return true}
 check(){let a=this.players.filter(p=>p.alive);let s=a.filter(p=>p.role==='shadow').length;if(!s||s>=a.length-s){this.winner=s?'Bayang':'Kampung';this.phase='end';this.note('Pihak '+this.winner+' menang!');return true}return false}
 bots(){for(const p of this.players.filter(p=>p.bot&&p.alive)){let t=this.targets(p);if(t.length&&!this.actions[p.id])this.actions[p.id]=pick(t).id}}
 advance(){if(!durations[this.phase])return;this.bots();if(this.phase==='reveal'){this.enter('night');return}
 if(this.phase==='night'){const target=this.tally(this.players.filter(p=>p.alive&&p.role==='shadow').map(p=>p.id));let saved=[];for(let p of this.players.filter(p=>p.alive)){let q=this.players.find(q=>q.id===this.actions[p.id]);if(p.role==='keeper'){p.last=q?.id||null;if(q)saved.push(q.id)}if(q&&p.role==='tracker')p.notes.push('Malam '+this.round+': '+q.name+' ialah pihak '+roles[q.role].team);if(q&&p.role==='witness'&&!p.used){p.used=true;this.note('Bukti Saksi: '+q.name+' ialah pihak '+roles[q.role].team+'.')}}
 if(target&&!saved.includes(target))this.eliminate(target);else this.note('Fajar tiba. Tiada penduduk tersingkir.');if(!this.check())this.enter('day');return}
 if(this.phase==='day'){this.enter('vote');return}
 if(this.phase==='vote'){let target=this.tally(this.players.filter(p=>p.alive).map(p=>p.id));if(target)this.eliminate(target);else this.note('Undian seri atau kosong. Tiada penyingkiran.');if(!this.check()){this.round++;this.note('Malam '+this.round+' bermula.');this.enter('night')}}
 }
 tick(now=Date.now()){if(durations[this.phase]&&now>=this.deadline){this.advance();return true}return false}
 reset(){if(this.phase!=='end')return false;this.phase='lobby';this.players=this.players.filter(p=>!p.bot||this.practice).map(p=>({...p,role:null,alive:true,notes:[]}));this.actions={};this.log=[];this.chat=[];return true}
 view(id){let p=this.players.find(p=>p.id===id);return {code:this.code,practice:this.practice,host:this.host===id,phase:this.phase,round:this.round,deadline:this.deadline,remaining:Math.max(0,Math.ceil((this.deadline-Date.now())/1000)),winner:this.winner,me:id,role:p?.role,notes:p?.notes||[],selected:this.actions[id]||null,targets:this.targets(p).map(q=>q.id),log:this.log.slice(),chat:this.chat.slice(),players:this.players.map(q=>({id:q.id,name:q.name,alive:q.alive,bot:q.bot,role:this.phase==='end'||(!q.alive)||q.id===id||(p?.role==='shadow'&&q.role==='shadow')?q.role:null,voted:this.phase==='vote'&&!!this.actions[q.id]}))}}
}
const api={Game,roles,durations};if(typeof module!=='undefined')module.exports=api;else root.Senja=api;
})(globalThis);
