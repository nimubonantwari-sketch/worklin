import {NextRequest,NextResponse} from "next/server";
import {hasSameOrigin} from "@/lib/origin";
import {ObjectId} from "mongodb";
import {z} from "zod";
import {getMongoClient} from "@/lib/mongodb";
import {getSessionUser} from "@/lib/session";
export const runtime="nodejs";
const schema=z.object({targetType:z.enum(["job","user","application"]),targetId:z.string().min(1).max(100),reason:z.string().trim().min(10).max(2000)});
export async function POST(req:NextRequest){if(!hasSameOrigin(req))return NextResponse.json({error:"Invalid request origin."},{status:403});const user=await getSessionUser(req);if(!user)return NextResponse.json({error:"Sign in required."},{status:401});const p=schema.safeParse(await req.json().catch(()=>null));if(!p.success)return NextResponse.json({error:"Please provide a reason (at least 10 characters)."}, {status:400});const now=new Date();await (await getMongoClient()).db("worklin").collection("reports").insertOne({...p.data,reporterId:user.id,reporterName:user.fullName,status:"open",createdAt:now});return NextResponse.json({success:true},{status:201});}
