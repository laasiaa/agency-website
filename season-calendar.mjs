// LAASIAA BEAUTY: recurring dates are computed in Rome, not the visitor's time zone.
// This shared, side-effect-free module never creates discounts or payments.
const day=(y,m,d)=>new Date(Date.UTC(y,m-1,d));
const key=d=>d.toISOString().slice(0,10);
const add=(d,n)=>new Date(d.valueOf()+n*86400000);
function easter(y){
 const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),v=h+l-7*m+114;
 return day(y,Math.floor(v/31),v%31+1);
}
export function romeDate(now=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(p=>[p.type,p.value]));
 return parts.year+'-'+parts.month+'-'+parts.day;
}
const item=(id,title,it,start,end,accent,ideas)=>({id,title,it,start:key(start),end:key(end),accent,ideas});
export function calendar(y){
 if(!Number.isInteger(y)||y<1900||y>9998)throw Error('Invalid calendar year');
 const nov=day(y,11,1),thursday=day(y,11,1+(4-nov.getUTCDay()+7)%7+21),black=add(thursday,1),e=easter(y);
 return [
 item('new-year','New Year Beauty','Beauty di inizio anno',day(y,1,1),day(y,1,7),'#e8d1a0',['Pearl Frost: finish luminoso','Champagne Glow: nude caldo']),
 item('valentine',"Valentine’s Beauty",'Beauty di San Valentino',day(y,2,7),day(y,2,14),'#dca1b0',['Rose Petal: blush rosato delicato','Cherry Kiss: toni ciliegia']),
 item('women','Women’s Day','Festa della donna',day(y,3,1),day(y,3,8),'#ebd289',['Mimosa Light: finish dorato tenue','Golden Muse: look naturale']),
 item('easter','Easter Beauty','Beauty di Pasqua',add(e,-7),add(e,1),'#d9c4e6',['Lilac Veil: lilla tenue','Peach Bloom: pesca primaverile']),
 item('summer','Summer Glow','Summer Glow',day(y,7,1),day(y,7,15),'#e7c196',['Sunlit Honey: ambra e pesca','Ocean Pearl: finish fresco']),
 item('halloween','Halloween Beauty','Halloween Beauty',day(y,10,24),day(y,10,31),'#c4a4df',['Midnight Rose: malva profondo','Moonlit Doll: argento e grigio']),
 item('black-friday','Black Friday & Cyber Monday','Black Friday e Cyber Monday',black,add(black,3),'#dabf86',['Noir Signature: finish elegante','Velvet Light: contrasto soft']),
 item('christmas','Christmas Beauty','Christmas Beauty',day(y,12,1),day(y,12,26),'#e3ca98',['Snow Pearl: luminosità fredda','Cranberry Silk: blush rosso delicato']),
 item('new-years-eve','New Year’s Eve','Beauty di Capodanno',day(y,12,27),day(y,12,31),'#e4d3ee',['Silver Muse: perla argento','Midnight Champagne: oro tenue'])
 ];
}
export function activeSeason(now=new Date()){
 const date=romeDate(now),c=calendar(Number(date.slice(0,4)));
 // Black Friday has priority if Cyber Monday overlaps 1 December.
 return c.find(x=>x.id==='black-friday'&&date>=x.start&&date<=x.end)||c.find(x=>date>=x.start&&date<=x.end)||null;
}
export function upcomingSeasons(now=new Date(),days=30){
 const date=romeDate(now),year=Number(date.slice(0,4)),end=key(add(new Date(date+'T00:00:00Z'),days));
 return [...calendar(year),...calendar(year+1)].filter(x=>x.end>=date&&x.start<=end);
}
