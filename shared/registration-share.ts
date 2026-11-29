interface ShareClient{dni:string|null;otherDocumentNumber?:string|null;firstName:string;lastName:string;fullName?:string|null}
interface ShareRequest{id:string;operationId:string;imeiId:string;status:string;applicantId?:string|null;applicant?:ShareClient|null;phone:string;address:string;department:string;email:string;hasBox:boolean;imei:{slot:number;equipmentId:string;equipment:{ownerId:string|null;owner:ShareClient|null;imeis:{slot:number;value:string}[]}}}
const singleLine=(value:string|null|undefined)=>(value??'').replace(/[\r\n]+/g,' ').trim();
const upper=(value:string|null|undefined)=>singleLine(value).toLocaleUpperCase('es-PE');
const email=(value:string)=>singleLine(value).toLowerCase();
export function registrationShareText(target:ShareRequest,siblings:ShareRequest[]):string{
 const equipment=target.imei.equipment,client=target.applicant??equipment.owner;
 if(!client)throw new Error('El registro no tiene un cliente asociado.');
 const imei1=equipment.imeis.find(i=>i.slot===1)?.value??'',imei2=equipment.imeis.find(i=>i.slot===2)?.value??'';
 const same=siblings.filter(r=>r.operationId===target.operationId&&r.imei.equipmentId===target.imei.equipmentId&&(r.applicantId??r.imei.equipment.ownerId)===(target.applicantId??equipment.ownerId));
 const ordered=[...same].sort((a,b)=>a.imei.slot-b.imei.slot);
 const double=target.status!=='BLOCKED'&&same.length===2&&new Set(same.map(r=>r.imeiId)).size===2&&ordered[0].imei.slot===1&&ordered[1].imei.slot===2&&same.some(r=>r.id===target.id)&&same.every(r=>r.status!=='BLOCKED'&&upper(r.address)===upper(target.address)&&upper(r.department)===upper(target.department)&&email(r.email)===email(target.email)&&r.hasBox===target.hasBox);
 const blocked=target.status==='BLOCKED';
 const lines=[blocked?'DESBLOQUEO LISTA BLANCA':'REGISTRO','',`IMEI 1: ${imei1}`,`IMEI 2: ${imei2}`];
 lines.push(`TIENE CAJA: ${target.hasBox?'SI':'NO'}`,`${client.dni?'DNI':'OTROS'}: ${client.dni??client.otherDocumentNumber??'Sin consignar'}`);
 if(double)lines.push(`CELULAR 1: ${ordered[0].phone}`,`CELULAR 2: ${ordered[1].phone}`);else lines.push(`CELULAR: ${target.phone}`);
 lines.push(`NOMBRE: ${upper(client.fullName||[client.firstName,client.lastName].filter(Boolean).join(' '))}`,`DIRECCION: ${[upper(target.address),upper(target.department)].filter(Boolean).join(' - ')}`,`CORREO ELECTRONICO: ${email(target.email)}`);
 return lines.join('\n');
}
