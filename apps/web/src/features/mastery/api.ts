export interface Concept {id:string;name:string;description:string;prerequisites:string[];score:number|null;status:string;observations:number;indirect_observations:number;attempt_ids:string[];errors:string[];lab:string|null;lesson:string;}
export interface Finding {concept:string;name:string;certainty:string;reason:string;attempt_ids:string[];relationship:string[];errors:string[];}
export interface Step {concept:string;name:string;state:string;reason:string;attempt_ids:string[];activity:string;lab:string|null;estimated_minutes:number;completion_criteria:string;}
export interface Path {id:string;version:number;target:string;steps:Step[];}
export interface Assessment {id:string;target:string;baseline_id:string|null;questions:{id:string;concept:string;prompt:string;options:string[]}[];result?:{accuracy:number};}
export interface Impact {id:string;baseline_accuracy:number;reassessment_accuracy:number;improvement_pp:number;interpretation:string;baseline_errors:number;reassessment_errors:number;}
export async function masteryApi<T>(profile:string,path:string,body?:unknown):Promise<T>{
 const token=sessionStorage.getItem('algoverse-identity')==='account'?localStorage.getItem('algoverse_access_token'):null;
 const response=await fetch(`/api/v1${path}`,{method:body===undefined?'GET':'POST',headers:{'Content-Type':'application/json','X-Demo-Profile':profile,...(token?{Authorization:`Bearer ${token}`}:{})},body:body===undefined?undefined:JSON.stringify(body)});
 const data=await response.json();if(!response.ok)throw new Error(typeof data.detail==='string'?data.detail:JSON.stringify(data.detail));return data;
}
