'use strict';
const { admin, studentApp, verifyStudent } = require('../lib/firebase');
function send(res,status,body){res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json; charset=utf-8');return res.status(status).json(body);}
const isCashfreeRecord=(key,value)=>{
  const v=value&&typeof value==='object'?value:{};
  const payment=String(v.paymentMethod||v.paymentProvider||v.gateway||'').trim().toLowerCase();
  const ids=[key,v.orderId,v.purchaseId,v.trackingId,v.trackingID,v.tracking_id].map(x=>String(x||'').trim());
  return payment.includes('cashfree')||ids.some(x=>/^de_[a-z0-9_-]+$/i.test(x));
};
module.exports=async function handler(req,res){
 if(req.method==='OPTIONS')return res.status(204).end();
 if(req.method!=='POST')return send(res,405,{success:false,error:'Only POST is allowed.'});
 try{
  const user=await verifyStudent(req);const db=admin.database(studentApp());const uid=user.uid;
  const rootSnap=await db.ref(`utrPurchases/${uid}`).get();
  const updates={};const removed=[];
  if(rootSnap.exists()){
   const courses=rootSnap.val()||{};
   for(const [courseId,entries] of Object.entries(courses)){
    if(!entries||typeof entries!=='object')continue;
    // Old builds stored Cashfree attempts in the Admin Panel UTR queue. Remove
    // every Cashfree row (including rows labelled Submitted), because Cashfree
    // PAID verification now writes courseAccess directly and never needs review.
    if(isCashfreeRecord(courseId,entries)){
      updates[`utrPurchases/${uid}/${courseId}`]=null;removed.push({courseId,purchaseId:String(entries.orderId||entries.purchaseId||courseId)});
      continue;
    }
    for(const [purchaseId,record] of Object.entries(entries)){
      if(record&&typeof record==='object'&&isCashfreeRecord(purchaseId,record)){
       updates[`utrPurchases/${uid}/${courseId}/${purchaseId}`]=null;removed.push({courseId,purchaseId});
      }
    }
   }
  }
  // Remove stale indexes that point to a Cashfree order or to a row just removed.
  const indexRoot=await db.ref(`userPurchaseIndex/${uid}`).get();
  if(indexRoot.exists()){
   const indexes=indexRoot.val()||{};
   for(const [courseId,index] of Object.entries(indexes)){
    const purchaseId=String(index?.purchaseId||index?.orderId||index?.trackingId||'');
    if(isCashfreeRecord(purchaseId,index)||removed.some(x=>x.courseId===courseId&&x.purchaseId===purchaseId))
      updates[`userPurchaseIndex/${uid}/${courseId}`]=null;
   }
  }
  if(Object.keys(updates).length)await db.ref().update(updates);
  return send(res,200,{success:true,removed:removed.length,checkedAt:Date.now(),adminApprovalQueue:'disabled'});
 }catch(error){
  console.error('[Cashfree legacy cleanup]',error.code||'',error.message||error);
  return send(res,error.status||500,{success:false,code:error.code||'CLEANUP_FAILED',error:error.message||'Could not clean old course payment tracking entries.'});
 }
};
