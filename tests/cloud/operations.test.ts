import {beforeAll,afterAll,beforeEach,it,expect,vi} from 'vitest'
import {sql} from 'drizzle-orm'
const mid=crypto.randomUUID(),storeId=crypto.randomUUID(),subject='restaurant-cloud-'+crypto.randomUUID(),userId=crypto.randomUUID(),oid=crypto.randomUUID()
const state=vi.hoisted(()=>({role:'owner',paid:true}))
vi.mock('@/services/commerce-client',()=>({commerceRequest:vi.fn(async(path:string)=>{
 if(path==='/merchant')return [{id:mid,sso_organization_id:mid,role:state.role,status:"active"}]
 if(path.endsWith('/store'))return [{id:storeId,sso_team_id:storeId}]
 if(path.startsWith('/order/'))return {id:oid,merchant_id:mid,store_id:storeId,status:'confirmed',payment_status:state.paid?'paid':'unpaid'}
 throw Error('Unexpected Commerce request')
})}))
vi.mock('@/services/organization',()=>({getOrganizationAuthority:vi.fn(async()=>({subject:userId,authorization_details:state.role==='owner'?[{organization_id:mid,actions:['*']}]:[{organization_id:mid,team_id:storeId,actions:['profile:read','read']}]})),organizationRequest:vi.fn()}))
import {getDatabase} from '@/database'
import {getDatabaseError} from '@/utils/controller'
import * as operations from '@/models/dining-table'
let tableId:string,ticketId:string
const db=getDatabase()
beforeAll(async()=>{await db.execute(sql`INSERT INTO public."user"(id,external_user_id,email,name) VALUES(${userId}::uuid,${subject},${userId+'@example.invalid'},'Restaurant fixture')`)})
beforeEach(()=>{state.role='owner';state.paid=true})
afterAll(async()=>{
 await db.execute(sql`DELETE FROM dining_order WHERE session_id IN(SELECT id FROM dining_session WHERE table_id IN(SELECT id FROM dining_table WHERE merchant_id=${mid}::uuid))`)
 await db.execute(sql`DELETE FROM dining_session WHERE table_id IN(SELECT id FROM dining_table WHERE merchant_id=${mid}::uuid)`)
 await db.execute(sql`DELETE FROM staff_attendance WHERE merchant_id=${mid}::uuid`)
 await db.execute(sql`DELETE FROM staff_schedule WHERE merchant_id=${mid}::uuid`)
 await db.execute(sql`DELETE FROM recipe WHERE merchant_id=${mid}::uuid`)
 await db.execute(sql`DELETE FROM kitchen_event WHERE ticket_id IN(SELECT id FROM kitchen_ticket WHERE merchant_id=${mid}::uuid)`)
 await db.execute(sql`DELETE FROM kitchen_ticket WHERE merchant_id=${mid}::uuid`)
 await db.execute(sql`DELETE FROM table_reservation WHERE user_id=${userId}::uuid`)
 await db.execute(sql`DELETE FROM dining_table WHERE merchant_id=${mid}::uuid`)
 await db.execute(sql`DELETE FROM public."user" WHERE id=${userId}::uuid`)
 await db.$client.end()
})
it('creates only app-owned floor data and retains external Commerce IDs',async()=>{
 const table=await operations.createTable('grant',{merchantId:mid,storeId,name:'Fixture table',seats:4});tableId=table!.id
 expect(table).toMatchObject({merchantId:mid,storeId,seats:4})
 expect(await operations.listTables('grant',mid,storeId)).toHaveLength(1)
})
it('rejects a viewer changing the floor',async()=>{state.role='viewer';await expect(operations.createTable('grant',{merchantId:mid,storeId,name:'Denied',seats:2})).rejects.toMatchObject({status:403})})
it('rejects a store outside the merchant',async()=>{await expect(operations.createTable('grant',{merchantId:mid,storeId:crypto.randomUUID(),name:'Wrong',seats:2})).rejects.toMatchObject({status:404})})
it('serializes racing reservations so one table cannot be double-booked',async()=>{
 const p={tableId,startsAt:'2030-01-01T10:00:00Z',endsAt:'2030-01-01T11:00:00Z',guests:2}
 const result=await Promise.allSettled([operations.reserveTable('grant',subject,p),operations.reserveTable('grant',subject,p)])
 expect(result.filter(x=>x.status==='fulfilled')).toHaveLength(1)
 expect((result.find(x=>x.status==='rejected') as PromiseRejectedResult).reason).toMatchObject({status:409})
})
it('rejects over-capacity reservations',async()=>{await expect(operations.reserveTable('grant',subject,{tableId,startsAt:'2030-01-02T10:00:00Z',endsAt:'2030-01-02T11:00:00Z',guests:5})).rejects.toMatchObject({status:422})})
it('does not send an unpaid Commerce order to the kitchen',async()=>{state.paid=false;await expect(operations.createKitchenTicket('grant',subject,{commerceOrderId:oid,tableId})).rejects.toMatchObject({status:409})})
it('creates a paid ticket once when the command is retried',async()=>{const a=await operations.createKitchenTicket('grant',subject,{commerceOrderId:oid,tableId});const b=await operations.createKitchenTicket('grant',subject,{commerceOrderId:oid,tableId});ticketId=a!.id;expect(b!.id).toBe(ticketId)})
it('rejects a skipped kitchen state',async()=>{await expect(operations.transitionKitchen('grant',subject,ticketId,{version:1,status:'served'})).rejects.toMatchObject({status:409})})
it('persists transitions and detects stale updates',async()=>{
 expect(await operations.transitionKitchen('grant',subject,ticketId,{version:1,status:'preparing'})).toMatchObject({status:'preparing',version:2})
 await expect(operations.transitionKitchen('grant',subject,ticketId,{version:1,status:'ready'})).rejects.toMatchObject({status:409})
})
it('rechecks payment before advancing a ticket after refund',async()=>{state.paid=false;await expect(operations.transitionKitchen('grant',subject,ticketId,{version:2,status:'ready'})).rejects.toMatchObject({status:409})})
it('does not authorize a kitchen write by membership alone',async()=>{state.role='viewer';await expect(operations.transitionKitchen('grant',subject,ticketId,{version:2,status:'ready'})).rejects.toMatchObject({status:403})})
it('keeps public app tables free of generic service data',async()=>{
 const data=await db.execute(sql`SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE'`)
 const names=data.map(r=>r.table_name)
 expect(names).not.toEqual(expect.arrayContaining(['product','order','inventory_balance']))
 expect(names).toEqual(expect.arrayContaining(['dining_table','table_reservation','kitchen_ticket','session','user']))
})
async function denied(query:PromiseLike<unknown>,code:string){try{await query;throw Error('expected_database_denial')}catch(e){expect(getDatabaseError(e)).toBe(code)}}
it('versions recipes without copying product or ingredient inventory tables',async()=>{
 const dish=crypto.randomUUID(),recipe=crypto.randomUUID(),ingredient=crypto.randomUUID()
 await db.execute(sql`INSERT INTO recipe(id,merchant_id,dish_variant_id,name,servings,active,created_by_user_id) VALUES(${recipe}::uuid,${mid}::uuid,${dish}::uuid,'Fixture recipe',2,true,${userId}::uuid)`)
 await db.execute(sql`INSERT INTO recipe_ingredient(recipe_id,ingredient_variant_id,quantity,unit) VALUES(${recipe}::uuid,${ingredient}::uuid,1.25,'kg')`)
 await denied(db.execute(sql`INSERT INTO recipe(merchant_id,dish_variant_id,name,version,active) VALUES(${mid}::uuid,${dish}::uuid,'Duplicate active',2,true)`),'23505')
 await denied(db.execute(sql`INSERT INTO recipe_ingredient(recipe_id,ingredient_variant_id,quantity,unit) VALUES(${recipe}::uuid,${crypto.randomUUID()}::uuid,0,'kg')`),'23514')
})
it('keeps roster and attendance constraints without duplicating merchant membership or payroll',async()=>{
 const shift=crypto.randomUUID(),member=crypto.randomUUID()
 await db.execute(sql`INSERT INTO staff_schedule(id,merchant_id,store_id,member_user_id,starts_at,ends_at,created_by_user_id) VALUES(${shift}::uuid,${mid}::uuid,${storeId}::uuid,${member}::uuid,'2030-01-01T08:00:00Z','2030-01-01T16:00:00Z',${userId}::uuid)`)
 await denied(db.execute(sql`INSERT INTO staff_schedule(merchant_id,store_id,member_user_id,starts_at,ends_at) VALUES(${mid}::uuid,${storeId}::uuid,${member}::uuid,'2030-01-02T16:00:00Z','2030-01-02T08:00:00Z')`),'23514')
 await db.execute(sql`INSERT INTO staff_attendance(merchant_id,store_id,member_user_id,schedule_id,work_date,checked_in_at,checked_out_at,recorded_by_user_id) VALUES(${mid}::uuid,${storeId}::uuid,${member}::uuid,${shift}::uuid,'2030-01-01','2030-01-01T08:00:00Z','2030-01-01T16:00:00Z',${userId}::uuid)`)
 await denied(db.execute(sql`INSERT INTO staff_attendance(merchant_id,store_id,member_user_id,work_date) VALUES(${mid}::uuid,${storeId}::uuid,${member}::uuid,'2030-01-01')`),'23505')
})
it('enforces one open dining session per table and one seating link per Commerce order',async()=>{
 const session=crypto.randomUUID()
 await db.execute(sql`INSERT INTO dining_session(id,table_id,opened_by_user_id) VALUES(${session}::uuid,${tableId}::uuid,${userId}::uuid)`)
 await denied(db.execute(sql`INSERT INTO dining_session(table_id) VALUES(${tableId}::uuid)`),'23505')
 await db.execute(sql`INSERT INTO dining_order(session_id,commerce_order_id,added_by_user_id) VALUES(${session}::uuid,${oid}::uuid,${userId}::uuid)`)
 await denied(db.execute(sql`INSERT INTO dining_order(session_id,commerce_order_id) VALUES(${session}::uuid,${oid}::uuid)`),'23505')
})
