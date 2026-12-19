import {NextRequest,NextResponse} from "next/server";
import {hasSameOrigin} from "@/lib/origin";
import {ObjectId} from "mongodb";
import {getMongoClient} from "@/lib/mongodb";
import {getSessionUser} from "@/lib/session";
export const runtime="nodejs";
export async function GET(req:NextRequest){const user=await getSessionUser(req);if(!user)return NextResponse.json({error:"Sign in required."},{status:401});const db=(await getMongoClient()).db("worklin");const rows=await db.collection("notifications").find({userId:user.id}).sort({createdAt:-1}).limit(100).toArray();return NextResponse.json({notifications:rows.map(n=>({id:n._id.toString(),type:n.type,title:n.title,body:n.body,read:Boolean(n.read),createdAt:n.createdAt}))});}
export async function PATCH(req:NextRequest){if(!hasSameOrigin(req))return NextResponse.json({error:"Invalid request origin."},{status:403});const user=await getSessionUser(req);if(!user)return NextResponse.json({error:"Sign in required."},{status:401});const body=await req.json().catch(()=>null);if(body?.all===true){await (await getMongoClient()).db("worklin").collection("notifications").updateMany({userId:user.id},{$set:{read:true}});return NextResponse.json({success:true});}if(typeof body?.id!=="string"||!ObjectId.isValid(body.id))return NextResponse.json({error:"Invalid notification."},{status:400});await (await getMongoClient()).db("worklin").collection("notifications").updateOne({_id:new ObjectId(body.id),userId:user.id},{$set:{read:true}});return NextResponse.json({success:true});}
