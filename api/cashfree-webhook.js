'use strict';
const crypto=require('crypto');
const {admin,studentApp}=require('../lib/firebase');
function send(res,s,b){res.setHeader('Cache-Control','no-store');return res.status(s).json(b);}
const FAILED_STATUSES=new Set(['FAILED','USER_DROPPED','CANCELLED','CANCELED','EXPIRED','TERMINATED','CANCELLED_BY_USER']);
module.exports=async function handler(req,res){
 if(req.method!=='POST')return send(res,405,{success:false,error:'Only POST is allowed.'});
 try{
  const secret=process.env.CASHFREE_SECRET_KEY;if(!secret)throw new Error('CASHFREE_SECRET_KEY is missing.');
  const timestamp=String(req.headers['x-webhook-timestamp']||'');const signature=String(req.headers['x-webhook-signature']||'');
  if(!timestamp||!signature)return send(res,400,{success:false,error:'Cashfree webhook signature headers are missing.'});
  const raw=Buffer.isBuffer(req.body)?req.body:Buffer.from(typeof req.body==='string'?req.body:JSON.stringify(req.body||{}));
  const expected=crypto.createHmac('sha256',secret).update(timestamp+raw.toString('utf8')).digest('base64');
  const a=Buffer.from(expected),b=Buffer.from(signature);if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return send(res,401,{success:false,error:'Invalid webhook signature.'});
  const payload=JSON.parse(raw.toString('utf8'));
  const orderId=String(payload?.data?.order?.order_id||payload?.data?.order_id||'');
  const paymentStatus=String(payload?.data?.payment?.payment_status||'').toUpperCase();
  if(!orderId)return send(res,200,{success:true,ignored:true});
  const db=admin.database(studentApp());const orderRef=db.ref(`cashfreeOrders/${orderId}`);const snap=await orderRef.get();
  if(!snap.exists())return send(res,200,{success:true,ignored:true,reason:'Order not found'});
  const order=snap.val()||{};const now=Date.now();
  if(paymentStatus!=='SUCCESS'){
   if(FAILED_STATUSES.has(paymentStatus)){
    await orderRef.update({status:'failed',cashfreeStatus:paymentStatus,updatedAt:now});
    const purchaseRef=db.ref(`utrPurchases/${order.uid}/${order.courseId}/${orderId}`);
    const purchaseSnap=await purchaseRef.get();
    if(purchaseSnap.exists()){
     const purchase=purchaseSnap.val()||{};
     if(purchase.paymentMethod==='cashfree'||purchase.orderId===orderId||purchase.purchaseId===orderId)await purchaseRef.remove();
    }
    const indexRef=db.ref(`userPurchaseIndex/${order.uid}/${order.courseId}`);
    const indexSnap=await indexRef.get();
    if(indexSnap.exists()&&String(indexSnap.val()?.purchaseId||'')===orderId)await indexRef.remove();
    return send(res,200,{success:true,updated:true,status:'FAILED'});
   }
   return send(res,200,{success:true,ignored:true,status:paymentStatus||'UNKNOWN'});
  }
  const amount=Number(payload?.data?.payment?.payment_amount??payload?.data?.order?.order_amount??order.amount);
  if(Math.abs(amount-Number(order.amount))>0.009)return send(res,409,{success:false,error:'Webhook amount mismatch.'});
  const days=Number(process.env.COURSE_VALIDITY_DAYS||210);
  const access={uid:order.uid,courseId:order.courseId,courseName:order.courseName||'Course',status:'approved',approved:true,verified:true,paid:true,paymentMethod:'cashfree',paymentProvider:'cashfree',orderId,cfPaymentId:payload?.data?.payment?.cf_payment_id||null,amount,originalAmount:Number(order.originalAmount??amount),discountAmount:Number(order.discountAmount||0),couponCode:String(order.couponCode||''),currency:'INR',approvedAt:now,createdAt:order.createdAt||now,updatedAt:now,expiresAt:now+days*86400000,validityDays:days};
  // Verified Cashfree payment unlocks the course directly. The Admin Panel UTR
  // purchase queue is deliberately not involved in this flow.
  const legacyPurchaseRef=db.ref(`utrPurchases/${order.uid}/${order.courseId}/${orderId}`);
  const legacyPurchaseSnap=await legacyPurchaseRef.get();
  if(legacyPurchaseSnap.exists()){
   const legacy=legacyPurchaseSnap.val()||{};
   if(legacy.paymentMethod==='cashfree'||legacy.orderId===orderId||legacy.purchaseId===orderId)await legacyPurchaseRef.remove();
  }
  const legacyIndexRef=db.ref(`userPurchaseIndex/${order.uid}/${order.courseId}`);
  const legacyIndexSnap=await legacyIndexRef.get();
  if(legacyIndexSnap.exists()&&String(legacyIndexSnap.val()?.purchaseId||'')===orderId)await legacyIndexRef.remove();
  await Promise.all([
   orderRef.update({status:'paid',cashfreeStatus:'PAID',paidAt:now,updatedAt:now}),
   db.ref(`courseAccess/${order.uid}/${order.courseId}`).set(access)
  ]);
  return send(res,200,{success:true});
 }catch(e){console.error('[Cashfree webhook]',e.message||e);return send(res,500,{success:false,error:e.message||'Webhook failed.'});}
};
module.exports.config={api:{bodyParser:false}};
