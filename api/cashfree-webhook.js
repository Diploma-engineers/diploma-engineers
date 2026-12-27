'use strict';
const crypto=require('crypto');
const {admin,studentApp}=require('../lib/firebase');
function send(res,s,b){res.setHeader('Cache-Control','no-store');return res.status(s).json(b);}
module.exports=async function handler(req,res){
 if(req.method!=='POST')return send(res,405,{success:false,error:'Only POST is allowed.'});
 try{
  const secret=process.env.CASHFREE_SECRET_KEY;if(!secret)throw new Error('CASHFREE_SECRET_KEY is missing.');
  const timestamp=String(req.headers['x-webhook-timestamp']||'');const signature=String(req.headers['x-webhook-signature']||'');
  if(!timestamp||!signature)return send(res,400,{success:false,error:'Cashfree webhook signature headers are missing.'});
  const raw=Buffer.isBuffer(req.body)?req.body:Buffer.from(typeof req.body==='string'?req.body:JSON.stringify(req.body||{}));
  const expected=crypto.createHmac('sha256',secret).update(timestamp+raw.toString('utf8')).digest('base64');
  const a=Buffer.from(expected),b=Buffer.from(signature);if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return send(res,401,{success:false,error:'Invalid webhook signature.'});
  const payload=JSON.parse(raw.toString('utf8'));const orderId=String(payload?.data?.order?.order_id||payload?.data?.order_id||'');const paymentStatus=String(payload?.data?.payment?.payment_status||'').toUpperCase();
  if(!orderId)return send(res,200,{success:true,ignored:true});
  if(paymentStatus!=='SUCCESS')return send(res,200,{success:true,ignored:true,status:paymentStatus||'UNKNOWN'});
  const db=admin.database(studentApp());const ref=db.ref(`cashfreeOrders/${orderId}`);const snap=await ref.get();if(!snap.exists())return send(res,200,{success:true,ignored:true,reason:'Order not found'});
  const order=snap.val();const amount=Number(payload?.data?.payment?.payment_amount??payload?.data?.order?.order_amount??order.amount);
  if(Math.abs(amount-Number(order.amount))>0.009)return send(res,409,{success:false,error:'Webhook amount mismatch.'});
  const now=Date.now(),days=Number(process.env.COURSE_VALIDITY_DAYS||210),access={uid:order.uid,courseId:order.courseId,courseName:order.courseName||'Course',status:'approved',approved:true,verified:true,paid:true,paymentMethod:'cashfree',paymentProvider:'cashfree',orderId,cfPaymentId:payload?.data?.payment?.cf_payment_id||null,amount,currency:'INR',approvedAt:now,createdAt:order.createdAt||now,updatedAt:now,expiresAt:now+days*86400000,validityDays:days};
  await Promise.all([ref.update({status:'paid',cashfreeStatus:'PAID',paidAt:now,updatedAt:now}),db.ref(`courseAccess/${order.uid}/${order.courseId}`).set(access),db.ref(`utrPurchases/${order.uid}/${order.courseId}/${orderId}`).update({...access,status:'verified',purchaseId:orderId})]);
  return send(res,200,{success:true});
 }catch(e){console.error('[Cashfree webhook]',e.message||e);return send(res,500,{success:false,error:e.message||'Webhook failed.'});}
};
module.exports.config={api:{bodyParser:false}};
