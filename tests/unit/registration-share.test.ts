import {expect,it} from 'vitest';
import {registrationShareText} from '../../shared/registration-share';

const equipment={ownerId:'client',owner:{dni:'70000001',firstName:'ANA',lastName:'PÉREZ'},imeis:[{id:'i1',slot:1,value:'356938035643809'},{id:'i2',slot:2,value:'490154203237518'}]};
const first={id:'r1',operationId:'op',imeiId:'i1',status:'PENDING',phone:'900000001',address:'Av. Prueba 1',province:'TACNA',department:'LIMA',email:'TEST@EXAMPLE.TEST',hasBox:true,imei:{...equipment.imeis[0],equipmentId:'e',equipment}};
const second={...first,id:'r2',imeiId:'i2',phone:'900000002',imei:{...equipment.imeis[1],equipmentId:'e',equipment}};
const fields=['IMEI 1: 356938035643809','IMEI 2: 490154203237518','TIENE CAJA: SI','DNI: 70000001'];
const contact=['NOMBRE: ANA PÉREZ','DIRECCION: AV. PRUEBA 1 - LIMA','CORREO ELECTRONICO: test@example.test'];

it.each(['PENDING','REGISTERED','BLOCKED'])('comparte el formato exacto de una solicitud %s',status=>{
 const target={...first,status};
 const header=status==='BLOCKED'?'DESBLOQUEO LISTA BLANCA':'REGISTRO';
 expect(registrationShareText(target,[target])).toBe([header,'',...fields,'CELULAR: 900000001',...contact].join('\n'));
});

it('comparte ambos celulares en orden de IMEI y usa el departamento aunque difiera la provincia',()=>{
 const sibling={...second,province:'OTRA PROVINCIA',email:'test@example.test'};
 expect(registrationShareText(sibling,[sibling,first])).toBe(['REGISTRO','',...fields,'CELULAR 1: 900000001','CELULAR 2: 900000002',...contact].join('\n'));
});

it('mantiene mensajes separados si cambia el domicilio, el solicitante o el estado de bloqueo',()=>{
 for(const sibling of [{...second,department:'TACNA'},{...second,applicantId:'otro'},{...second,status:'BLOCKED'}]){
  expect(registrationShareText(first,[first,sibling])).toBe(['REGISTRO','',...fields,'CELULAR: 900000001',...contact].join('\n'));
 }
});
