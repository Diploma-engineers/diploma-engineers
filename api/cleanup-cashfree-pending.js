'use strict';
const { admin, studentApp, verifyStudent } = require('../lib/firebase');
function send(res,status,body){res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json; charset=utf-8');return res.status(status).json(body);}
const isCashfreeRecord=(key,value)=>{
  const v=value&&typeof value==='object'?value:{};
  const payment=String(v.paymentMethod||v.paymentProvider||v.gateway||'').trim().toLowerCase();
  const ids=[key,v.orderId,v.purchaseId,v.trackingId,v.trackingID].map(x=>String(x||'').trim());
  return payment==='cashfree'||payment==='cashfree pg'||ids.some(x=>/^de_[a-z0-9_-]+$/i.test(x));
};
module.exports=async function handler(req,res){
 if(req.method==='OPTIONS')return res.status(204).end();
 if(req.method!=='POST')return send(res,405,{success:false,error:'Only POST is allowed.'});
 try{
  const user=await verifyStudent(req);const db=admin.database(studentApp());
  const uid=user.uid;const now=Date.now();
  const rootSnap=await db.ref(`utrPurchases/${uid}`).get();
  const updates={};const removed=[];
  if(rootSnap.exists()){
   const courses=rootSnap.val()||{};
   for(const [courseId,entries] of Object.entries(courses)){
    if(!entries||typeof entries!=='object')continue;
    // Support both /uid/courseId/orderId and legacy /uid/courseId direct records.
    if(typeof entries.status==='string'||entries.purchaseId||entries.orderId){
      const status=String(entries.status||entries.purchaseStatus||'').toLowerCase();
      const key=String(entries.purchaseId||entries.orderId||courseId);
      if(['pending','created','initiated','failed','cancelled','canceled','user_dropped','expired'].includes(status)&&isCashfreeRecord(key,entries)){
       updates[`utrPurchases/${uid}/${courseId}`]=null;removed.push({courseId,purchaseId:key});
      }
      continue;
    }
    for(const [purchaseId,record] of Object.entries(entries)){
      if(!record||typeof record!=='object')continue;
      const status=String(record.status||record.purchaseStatus||'').toLowerCase();
      if(['pending','created','initiated','failed','cancelled','canceled','user_dropped','expired'].includes(status)&&isCashfreeRecord(purchaseId,record)){
       updates[`utrPurchases/${uid}/${courseId}/${purchaseId}`]=null;removed.push({courseId,purchaseId});
      }
    }
    if(removed.some(x=>x.courseId===courseId)){
      const indexSnap=await db.ref(`userPurchaseIndex/${uid}/${courseId}`).get();
      if(indexSnap.exists()){
       const index=indexSnap.val()||{};const indexId=String(index.purchaseId||'');
       if(removed.some(x=>x.courseId===courseId&&x.purchaseId===indexId))updates[`userPurchaseIndex/${uid}/${courseId}`]=null;
      }
    }
   }
  }
  if(Object.keys(updates).length)await db.ref().update(updates);
  return send(res,200,{success:true,removed:removed.length,checkedAt:now});
 }catch(error){
  console.error('[Cashfree legacy cleanup]',error.code||'',error.message||error);
  return send(res,error.status||500,{success:false,code:error.code||'CLEANUP_FAILED',error:error.message||'Could not clean old Cashfree tracking entries.'});
 }
};
