export function meaning(raw:string,before?:string):{connection:boolean;boundary:boolean;hurt:boolean;listening:boolean;privacy:boolean;permission:boolean;request:boolean;contrast:boolean;audience:string;reopening:boolean;clauses:string[]};
export function gaps(raw:string,line:string):string[];
export function contradicts(raw:string,line:string):boolean;
export function frame(raw:string,before?:string):ReturnType<typeof meaning>&{parts:{text:string,private:boolean}[],shift:string,tension:string};
