export type Exchange={topic:string;person:string;recipient:string;audience:string;group:boolean;groupMention:string;affection:boolean;humour:boolean;privacy:boolean;money:boolean;handBack:boolean;givingWay:boolean;changedWork:boolean;missed:boolean;privateFear:boolean};
export function exchange(raw:string,before?:string,address?:string):Exchange;
export function addressProblem(raw:string,line:string,address?:string):string;
export function directNotes(text:string,x:Exchange):string;
export function shareableNotes(text:string):string;
