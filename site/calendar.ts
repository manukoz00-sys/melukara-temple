import { sponsors } from './content.ts';

// Dhanu 1202 onwards. Check month boundaries against the Kerala calendar
// before appending the next year. These are month starts, not pooja dates.
// https://keralacalendar.in/calendar/2027/
const starts = [
  '2026-12-16','2027-01-15','2027-02-13','2027-03-15','2027-04-15',
  '2027-05-15','2027-06-16','2027-07-17','2027-08-18','2027-09-18',
  '2027-10-18','2027-11-17','2027-12-17'
];

export type Notice = {date:string, en:string, ml:string, note?:string, noteMl?:string};
// Add dated notices here. Do not guess a date for Chothi in Edavam.
export const special: Notice[] = [
  {date:'2027-01-15', en:'Makaravilakku', ml:'മകരവിളക്ക്'},
  {date:'2027-09-11', en:'Onam Uthrada Pooja', ml:'ഓണം ഉത്രാടപൂജ'},
  {date:'2027-10-07', en:'Navaratri · Durgashtami',ml:'നവരാത്രി · ദുർഗ്ഗാഷ്ടമി'},
  {date:'2027-10-09', en:'Navaratri · Mahanavami',ml:'നവരാത്രി · മഹാനവമി'},
  {date:'2027-10-10', en:'Navaratri · Vijayadashami',ml:'നവരാത്രി · വിജയദശമി'},
  {date:'2027-11-17', en:'Mandala Pooja', ml:'മണ്ഡലപൂജ'},
];

export function firstFriday(start:string) {
  const d = new Date(start+'T00:00:00Z');
  d.setUTCDate(d.getUTCDate()+(5-d.getUTCDay()+7)%7);
  return d.toISOString().slice(0,10);
}
export function schedule(extra:Notice[]=special) {
  const monthly = starts.map((start,i)=>{
    const [en,ml] = sponsors[(i+4)%12];
    return {date:firstFriday(start),en:en+' Masapooja',ml:ml+' മാസപൂജ'};
  });
  const days = new Map<string,Notice[]>();
  for(const item of [...monthly,...extra].sort((a,b)=>a.date.localeCompare(b.date))) {
    if (!days.has(item.date)) days.set(item.date,[]);
    days.get(item.date)!.push(item);
  }
  return Array.from(days);
}
