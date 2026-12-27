'use strict';
const { admin, studentApp, catalogApp, verifyStudent } = require('../lib/firebase');
const APP_BASE_URL = (process.env.APP_BASE_URL || 'https://diplomaengineers.vercel.app').replace(/\/$/, '');
function send(res, status, body) { res.setHeader('Cache-Control','no-store'); res.setHeader('Content-Type','application/json; charset=utf-8'); return res.status(status).json(body); }
function cashfreeConfig() {
  const env = String(process.env.CASHFREE_ENV || 'sandbox').toLowerCase();
  const production = env === 'production';
  const id = process.env.CASHFREE_APP_ID, secret = process.env.CASHFREE_SECRET_KEY;
  if (!id || !secret) { const e = new Error('Cashfree credentials are missing. Add CASHFREE_APP_ID and CASHFREE_SECRET_KEY in Vercel.'); e.code='CASHFREE_CREDENTIALS_MISSING'; throw e; }
  return { env: production ? 'production' : 'sandbox', url: production ? 'https://api.cashfree.com/pg/orders' : 'https://sandbox.cashfree.com/pg/orders', id, secret };
}
function clean(v,n=120){return String(v??'').trim().slice(0,n);}
function published(c){const s=String(c?.status??c?.publishStatus??'published').toLowerCase();return !['draft','pending','rejected','deleted','unpublished','hidden','disabled','false'].includes(s);}
module.exports = async function handler(req,res){
  if(req.method==='OPTIONS') return res.status(204).end();
  if(req.method!=='POST') return send(res,405,{success:false,error:'Only POST is allowed.'});
  try {
    const user=await verifyStudent(req); const uid=user.uid; const body=req.body||{};
    const courseId=clean(body.courseId,180); if(!courseId) return send(res,400,{success:false,error:'Course ID is required.'});
    const cdb=admin.database(catalogApp());
    const snap=await cdb.ref(`courseCatalog/${courseId}`).get();
    if(!snap.exists()) return send(res,404,{success:false,error:'Course not found in the published course catalogue.'});
    const course=snap.val()||{};
    if(!published(course)) return send(res,409,{success:false,error:'This course is not currently published.'});
    if(course.freeAccess===true||course.isFree===true||String(course.accessType||'').toLowerCase().includes('free')) return send(res,400,{success:false,error:'This course is free and does not need payment.'});
    const catalogPrice=Number(course.price??course.amount);
    if(!Number.isFinite(catalogPrice)||catalogPrice<1) return send(res,400,{success:false,error:'A valid course price is not configured by Admin.'});
    const amount=Number(body.amount);
    // Never trust a client-supplied discounted amount. Coupon validation must be implemented
    // against the actual server-side coupon schema before discounted checkout can be enabled.
    if(!Number.isFinite(amount)||Math.abs(amount-catalogPrice)>0.009) {
      return send(res,400,{success:false,error:'Secure checkout price does not match the Admin course price. Please remove the coupon and retry; server-side coupon verification is not configured yet.'});
    }
    const customer=body.customer||{};
    const name=clean(customer.name||user.name||'Student',100);
    const email=clean(customer.email||user.email,150).toLowerCase();
    const phone=String(customer.phone||'').replace(/\D/g,'').slice(-10);
    if(!email||!/^\S+@\S+\.\S+$/.test(email)) return send(res,400,{success:false,error:'A valid student email is required in the profile.'});
    if(phone.length!==10) return send(res,400,{success:false,error:'Please add a valid 10-digit mobile number to your profile before paying.'});
    const cfg=cashfreeConfig();
    const orderId=`de_${uid.slice(0,8)}_${Date.now()}_${Math.random().toString(36).slice(2,8)}`.slice(0,45);
    const payload={order_id:orderId,order_amount:Number(catalogPrice.toFixed(2)),order_currency:'INR',customer_details:{customer_id:uid.slice(0,50),customer_name:name,customer_email:email,customer_phone:phone},order_meta:{return_url:`${APP_BASE_URL}/?order_id={order_id}`,notify_url:process.env.CASHFREE_WEBHOOK_URL||undefined},order_note:`Diploma Engineers course: ${clean(course.title||course.name||course.courseName||courseId,180)}`,order_tags:{uid:uid.slice(0,50),courseId:courseId.slice(0,50)}};
    Object.keys(payload.order_meta).forEach(k=>payload.order_meta[k]===undefined&&delete payload.order_meta[k]);
    const cf=await fetch(cfg.url,{method:'POST',headers:{'Content-Type':'application/json','x-api-version':process.env.CASHFREE_API_VERSION||'2023-08-01','x-client-id':cfg.id,'x-client-secret':cfg.secret,'x-request-id':orderId},body:JSON.stringify(payload)});
    const result=await cf.json().catch(()=>({}));
    if(!cf.ok||!result.payment_session_id) { console.error('[Cashfree create order]',cf.status,result); return send(res,502,{success:false,error:result.message||result.type||`Cashfree order creation failed (HTTP ${cf.status}).`}); }
    const db=admin.database(studentApp()); const now=Date.now();
    const record={orderId,uid,courseId,courseName:clean(course.title||course.name||course.courseName||'Course',180),amount:Number(catalogPrice.toFixed(2)),currency:'INR',status:'pending',environment:cfg.env,cfOrderId:result.cf_order_id||null,createdAt:now,updatedAt:now};
    await Promise.all([
      db.ref(`cashfreeOrders/${orderId}`).set(record),
      db.ref(`utrPurchases/${uid}/${courseId}/${orderId}`).set({...record,purchaseId:orderId,paymentMethod:'cashfree'}),
      db.ref(`userPurchaseIndex/${uid}/${courseId}`).set({purchaseId:orderId,updatedAt:now})
    ]);
    return send(res,200,{success:true,order_id:result.order_id||orderId,payment_session_id:result.payment_session_id,environment:cfg.env});
  } catch(e) { console.error('[Cashfree create-order]',e.code||'',e.message||e); return send(res,e.status||500,{success:false,code:e.code||'CREATE_ORDER_FAILED',error:e.message||'Could not create Cashfree order.'}); }
};
