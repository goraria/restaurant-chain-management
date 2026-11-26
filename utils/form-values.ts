export function localDateTimeValue(value:unknown){
 if(!value)return "";
 const date=new Date(String(value));if(!Number.isFinite(date.getTime()))return "";
 return new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);
}
export function listPath(pathname:string){return pathname.replace(/\/(create|register)$|\/(edit|update)\/[^/]+$|\/[^/]+$/,"")||"/";}

