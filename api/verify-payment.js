'use strict';
const { admin, studentApp, verifyStudent } = require('../lib/firebase');
function send(res,status,body){res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json; charset=utf-8');return res.status(status).json(body);}
function config(){const production=String(process.env.CASHFREE_ENV||'sandbox').toLowerCase()==='production';const id=process.env.CASHFREE_APP_ID,secret=process.env.CASHFREE_SECRET_KEY;if(!id||!secret)throw new Error('Cashfree credentials are missing in Vercel.');return{base:production?'https://api.cashfree.com/pg':'https://sandbox.cashfree.com/pg',id,secret};}
const FAILED_STATUSES=new Set(['FAILED','USER_DROPPED','CANCELLED','CANCELED','EXPIRED','TERMINATED','CANCELLED_BY_USER']);
module.exports=async function handler(req,res){
 if(req.method==='OPTIONS')return res.status(204).end();if(req.method!=='POST')return send(res,405,{success:false,error:'Only POST is allowed.'});
 try{
  const user=await verifyStudent(req);const orderId=String(req.body?.orderId||'').trim();if(!orderId)return send(res,400,{success:false,error:'orderId is required.'});
  const db=admin.database(studentApp());const orderRef=db.ref(`cashfreeOrders/${orderId}`);const snap=await orderRef.get();if(!snap.exists())return send(res,404,{success:false,error:'Payment order not found.'});
  const record=snap.val()||{};if(record.uid!==user.uid)return send(res,403,{success:false,error:'This payment order belongs to another student.'});
  const cfg=config();const response=await fetch(`${cfg.base}/orders/${encodeURIComponent(orderId)}`,{headers:{'x-api-version':process.env.CASHFREE_API_VERSION||'2023-08-01','x-client-id':cfg.id,'x-client-secret':cfg.secret}});const cf=await response.json().catch(()=>({}));
  if(!response.ok)return send(res,502,{success:false,error:cf.message||`Cashfree status check failed (HTTP ${response.status}).`});
  const status=String(cf.order_status||'').toUpperCase();
  if(status!=='PAID'){
   const failed=FAILED_STATUSES.has(status);
   const storedStatus=failed?'failed':(status==='ACTIVE'?'pending':String(status||'PENDING').toLowerCase());
   const now=Date.now();
   await orderRef.update({status:storedStatus,cashfreeStatus:status||'UNKNOWN',updatedAt:now});
   // Remove a legacy student-facing row left by older builds, but only when it
   // belongs to this exact Cashfree order. Never create a pending/failed UTR row.
   const purchaseRef=db.ref(`utrPurchases/${user.uid}/${record.courseId}/${orderId}`);
   const purchaseSnap=await purchaseRef.get();
   if(purchaseSnap.exists()){
    const purchase=purchaseSnap.val()||{};
    if(purchase.paymentMethod==='cashfree'||purchase.orderId===orderId||purchase.purchaseId===orderId)await purchaseRef.remove();
   }
   const indexRef=db.ref(`userPurchaseIndex/${user.uid}/${record.courseId}`);
   const indexSnap=await indexRef.get();
   if(indexSnap.exists()&&String(indexSnap.val()?.purchaseId||'')===orderId)await indexRef.remove();
   return send(res,200,{success:true,paid:false,unlocked:false,status:failed?'FAILED':(status==='ACTIVE'?'PENDING':status||'PENDING')});
  }
  const paidAmount=Number(cf.order_amount);if(!Number.isFinite(paidAmount)||Math.abs(paidAmount-Number(record.amount))>0.009)return send(res,409,{success:false,error:'Cashfree paid amount does not match the saved order amount. Access was not granted.'});
  const now=Date.now(),validityDays=Number(process.env.COURSE_VALIDITY_DAYS||210),expiresAt=now+validityDays*86400000;
  const access={uid:user.uid,courseId:record.courseId,courseName:record.courseName||'Course',status:'approved',approved:true,verified:true,paid:true,paymentMethod:'cashfree',paymentProvider:'cashfree',orderId,cfOrderId:cf.cf_order_id||record.cfOrderId||null,amount:paidAmount,originalAmount:Number(record.originalAmount??paidAmount),discountAmount:Number(record.discountAmount||0),couponCode:String(record.couponCode||''),currency:'INR',approvedAt:now,createdAt:record.createdAt||now,updatedAt:now,expiresAt,validityDays};
  // Cashfree is the sole approval authority: successful server verification writes
  // courseAccess directly. Do not create UTR/Admin Panel approval queue records.
  const legacyPurchaseRef=db.ref(`utrPurchases/${user.uid}/${record.courseId}/${orderId}`);
  const legacyPurchaseSnap=await legacyPurchaseRef.get();
  if(legacyPurchaseSnap.exists()){
   const legacy=legacyPurchaseSnap.val()||{};
   if(legacy.paymentMethod==='cashfree'||legacy.orderId===orderId||legacy.purchaseId===orderId)await legacyPurchaseRef.remove();
  }
  const legacyIndexRef=db.ref(`userPurchaseIndex/${user.uid}/${record.courseId}`);
  const legacyIndexSnap=await legacyIndexRef.get();
  if(legacyIndexSnap.exists()&&String(legacyIndexSnap.val()?.purchaseId||'')===orderId)await legacyIndexRef.remove();
  await Promise.all([
   db.ref(`courseAccess/${user.uid}/${record.courseId}`).set(access),
   orderRef.update({status:'paid',cashfreeStatus:'PAID',paidAt:now,updatedAt:now,cfPaymentId:cf.cf_payment_id||null})
  ]);
  return send(res,200,{success:true,paid:true,unlocked:true,status:'PAID',courseId:record.courseId,expiresAt,amount:paidAmount});
 }catch(e){console.error('[Cashfree verify-payment]',e.code||'',e.message||e);return send(res,e.status||500,{success:false,code:e.code||'VERIFY_PAYMENT_FAILED',error:e.message||'Payment verification failed.'});}
};
