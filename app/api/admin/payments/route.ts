import {NextRequest,NextResponse} from "next/server";
import {hasSameOrigin} from "@/lib/origin";
import {ObjectId} from "mongodb";
import {z} from "zod";
import {getMongoClient} from "@/lib/mongodb";
import {getSessionUser} from "@/lib/session";
export const runtime="nodejs";
const schema=z.object({paymentId:z.string().regex(/^[a-f\d]{24}$/i),status:z.enum(["pending","paid","failed","cancelled"]),reference:z.string().trim().max(120).optional().default("")});
export async function PATCH(req:NextRequest){if(!hasSameOrigin(req))return NextResponse.json({error:"Invalid request origin."},{status:403});const user=await getSessionUser(req);if(!user)return NextResponse.json({error:"Sign in required."},{status:401});if(user.role!=="admin")return NextResponse.json({error:"Admin access only."},{status:403});const p=schema.safeParse(await req.json().catch(()=>null));if(!p.success)return NextResponse.json({error:"Invalid payment update."},{status:400});const db=(await getMongoClient()).db("worklin");const payment=await db.collection("payments").findOne({_id:new ObjectId(p.data.paymentId)});if(!payment)return NextResponse.json({error:"Payment record not found."},{status:404});await db.collection("payments").updateOne({_id:payment._id},{$set:{status:p.data.status,providerReference:p.data.reference,updatedAt:new Date(),reviewedBy:user.id}});await db.collection("notifications").insertOne({userId:payment.workerId,type:"payment",title:"Payment status updated",body:"Your WORKLIN payment record is now "+p.data.status+".",read:false,createdAt:new Date()});return NextResponse.json({success:true});}
