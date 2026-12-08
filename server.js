const express=require("express");
const multer=require("multer");
const vision=require("@google-cloud/vision");
const path=require("path");
const app=express(),PORT=process.env.PORT||3000;
app.disable("x-powered-by");
app.use(express.static(path.join(__dirname,"public")));
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:8*1024*1024,files:1},fileFilter:(_r,f,cb)=>["image/jpeg","image/png","image/webp","image/gif"].includes(f.mimetype)?cb(null,true):cb(new Error("Use JPG, PNG, WEBP or GIF."))});
function client(){if(!process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON)return null;const credentials=JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON);return new vision.ImageAnnotatorClient({credentials,projectId:credentials.project_id});}
app.get("/api/health",(_q,s)=>s.json({ok:true,searchConfigured:!!process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON}));
app.post("/api/search",upload.single("photo"),async(q,s)=>{if(!q.file)return s.status(400).json({error:"Choose an image first."});try{const c=client();if(!c)return s.status(503).json({error:"Search is not configured. The site owner must add Google Cloud Vision credentials."});const [r]=await c.webDetection({image:{content:q.file.buffer},imageContext:{webDetection:{includeGeoResults:false}}});const d=r.webDetection||{};const list=(a,k)=>(a||[]).slice(0,12).map(x=>({url:x[k]||"",title:x.title||x.description||"",score:x.score||null})).filter(x=>x.url);s.json({entities:(d.webEntities||[]).filter(x=>x.description).slice(0,8).map(x=>({description:x.description,score:x.score||null})),pages:list(d.pagesWithMatchingImages,"url"),similar:list(d.visuallySimilarImages,"url"),matches:list(d.fullMatchingImages,"url"),note:"Public web matches only; results do not identify a person."});}catch(e){console.error(e.message);s.status(502).json({error:"Search provider failed. Check the API setup and try again."});}});
app.use((e,_q,s,_n)=>s.status(e.code==="LIMIT_FILE_SIZE"?413:400).json({error:e.message||"Upload failed."}));
app.listen(PORT,()=>console.log("PhotoFinder AI listening on "+PORT));