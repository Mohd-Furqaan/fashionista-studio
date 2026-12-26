(() => {
"use strict";
const db = () => window.fashionistaAuth;
const $ = (id) => document.getElementById(id);
const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN",{maximumFractionDigits:2});
const esc = (v) => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const modules = {
orders:{title:"Orders & tailoring",table:"orders",desc:"Track every garment from booking to delivery, including trials, due dates and advances.",fields:[
["customer_name","Customer name","text",true],["phone","Phone number","tel",true],["garment_name","Garment / design","text",true],["category","Category","select",true,["Women","Girls","Kids girls","Other"]],["quantity","Quantity","number",true],["fabric_status","Fabric","select",true,["Customer fabric","Studio fabric","To be decided"]],["order_status","Work status","select",true,["New","Measurements","Cutting","Stitching","Trial","Alteration","Ready","Delivered","Cancelled"]],["order_date","Order date","date",true],["trial_date","Trial date","date"],["due_date","Delivery date","date"],["total_amount","Total price (₹)","number",true],["advance_amount","Advance paid (₹)","number",true],["notes","Design / work notes","textarea"]],cols:["order_number","customer_name","garment_name","order_status","due_date","total_amount","advance_amount"]},
customers:{title:"Customers",table:"customers",desc:"Keep customer contact details and notes in one place.",fields:[["full_name","Customer name","text",true],["phone","Phone number","tel",true],["email","Email","email"],["address","Address","textarea"],["notes","Preferences / notes","textarea"]],cols:["full_name","phone","email","address"]},
appointments:{title:"Appointments",table:"appointments",desc:"Schedule consultations, measurements, trials and fittings.",fields:[["customer_name","Customer name","text",true],["phone","Phone number","tel",true],["appointment_at","Date and time","datetime-local",true],["purpose","Appointment type","select",true,["Consultation","Measurement","Trial / fitting","Collection","Alteration"]],["status","Status","select",true,["Booked","Completed","Cancelled","No-show"]],["notes","Notes","textarea"]],cols:["customer_name","phone","appointment_at","purpose","status"]},
measurements:{title:"Measurements",table:"measurements",desc:"Track studio measurement visits. Customers visit the studio for their actual measurements; no body measurements are stored online.",fields:[["customer_name","Customer name","text",true],["measured_at","Visit date","date",true],["status","Measurement status","select",true,["Pending","Completed"]]],cols:["customer_name","measured_at","status"]},
enquiries:{title:"Customer enquiries",table:"enquiries",desc:"Record calls and website enquiries, follow up and mark converted enquiries.",fields:[["customer_name","Customer name","text",true],["phone","Phone number","tel",true],["email","Email","email"],["service_interest","Interested in","text"],["event_date","Required by date","date"],["status","Enquiry status","select",true,["New","Contacted","Visit scheduled","Converted","Closed"]],["details","Enquiry details","textarea"]],cols:["customer_name","phone","service_interest","status","created_at"]},
services:{title:"Services & pricing",table:"services",desc:"Maintain your tailoring catalogue, starting prices and estimated turnaround.",fields:[["name","Service name","text",true],["category","Category","select",true,["Designer suits","Frocks & gowns","Girlswear","Alterations","Other"]],["description","Description","textarea"],["starting_price","Starting price (₹)","number",true],["estimated_days","Estimated days","number"],["is_active","Visible / active","select",true,["true","false"]],["sort_order","Display order","number"]],cols:["name","category","starting_price","estimated_days","is_active"]},
gallery:{title:"Design collections",table:"gallery_items",desc:"Upload original dress photos directly from your phone or computer. New uploads go into OUR ORIGINAL CREATIONS by default. You can choose one of the other three website collections whenever needed. Each collection stays separate, and you can edit, delete or publish each dress here.",fields:[["title","Dress name","text",true],["category","Website collection","select",true,["OUR ORIGINAL CREATIONS — Made with love. Worn with confidence.","EXPLORE OUR DESIGNS — Designer Frocks & Gowns","OUR LATEST MANNEQUIN DESIGNS — Our Latest Collection","LITTLE OUTFITS, BIG SMILES — Kidswear Collection"]],["dress_photo","Upload dress photo (JPG, PNG or WebP)","file",false],["image_url","Existing image URL (optional)","url",false],["description","Description","textarea"],["is_featured","Featured","select",true,["true","false"]],["is_published","Publish on website","select",true,["true","false"]],["sort_order","Display order","number"]],cols:["title","category","is_published","is_featured","created_at"]},
inventory:{title:"Fabric & supplies",table:"inventory_items",desc:"Monitor fabric, lining, thread, lace, zips, buttons and other tailoring supplies.",fields:[["item_name","Item name","text",true],["category","Category","select",true,["Fabric","Lining","Thread","Lace / border","Buttons / hooks","Zip","Packaging","Other"]],["quantity","Quantity in stock","number",true],["unit","Unit","select",true,["meter","piece","cone","roll","packet","kg","other"]],["reorder_level","Low-stock alert level","number",true],["cost_per_unit","Cost per unit (₹)","number"],["supplier","Supplier","text"]],cols:["item_name","category","quantity","unit","reorder_level","supplier"]},
payments:{title:"Payments",table:"payments",desc:"Record advances and balance payments received from customers.",fields:[["customer_name","Customer name","text",true],["amount","Amount received (₹)","number",true],["paid_at","Payment date","datetime-local",true],["payment_method","Payment method","select",true,["Cash","Online"]],["notes","Order number / notes","textarea"]],cols:["customer_name","amount","paid_at","payment_method","notes"]},
expenses:{title:"Expenses",table:"expenses",desc:"Track studio expenses such as fabric purchases, supplies, rent, utilities and delivery.",fields:[["expense_date","Date","date",true],["category","Category","select",true,["Fabric","Supplies","Rent","Electricity","Maintenance","Delivery","Marketing","Other"]],["description","Description","text",true],["amount","Amount (₹)","number",true],["payment_method","Payment method","select",true,["Cash","Online"]]],cols:["expense_date","category","description","amount","payment_method"]},
settings:{title:"Studio settings",table:"business_settings",desc:"Save studio contact details and working information for future website integration.",fields:[["setting_key","Setting name (key)","text",true],["setting_value","Value (JSON)","textarea",true]],cols:["setting_key","setting_value","updated_at"],hint:"Example: key = contact; value = { \"email\": \"studio@example.com\", \"address\": \"Hyderabad\", \"hours\": \"Mon-Sat 10am-7pm\" }. Do not add messaging-app details unless the studio chooses to offer them."}
};
let active="overview", cache={}, editing={};
function toast(message){
 const el=$("admin-toast");
 if(!el)return;
 el.textContent=message;
 el.classList.add("show");
 setTimeout(()=>el.classList.remove("show"),2600);
}
function valFor(key,v){if(v===null||v===undefined)return "—";if(typeof v==="boolean")return v?"Yes":"No";if(typeof v==="object")return JSON.stringify(v);return String(v)}
function displayTime(v){if(!v)return "—";const raw=String(v);if(/^\d{4}-\d{2}-\d{2}$/.test(raw)){const [y,m,d]=raw.split("-").map(Number);return new Date(y,m-1,d).toLocaleDateString("en-IN",{dateStyle:"medium"});}const date=new Date(v);return isNaN(date)?esc(v):date.toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})}
function fieldHtml(f){
 const [key,label,type,required,opts]=f;
 const id="field-"+key;
 const common=' id="'+id+'" name="'+key+'" '+(required?"required":"");
 let control="";
 if(type==="select"){
  control='<select'+common+'>'+opts.map(option=>'<option value="'+esc(option)+'">'+esc(option==="true"?"Yes":option==="false"?"No":option)+'</option>').join("")+'</select>';
 }else if(type==="textarea"){
  control='<textarea'+common+'></textarea>';
 }else if(type==="file"){
  control='<input'+common+' type="file" accept="image/jpeg,image/png,image/webp">';
 }else{
  const numeric=type==="number"?' min="0" step="any"':"";
  control='<input'+common+' type="'+type+'"'+numeric+'>';
 }
 return '<label for="'+id+'">'+esc(label)+(required?" *":"")+'</label>'+control;
}
function renderModule(key){const m=modules[key], root=$("module-sections");let section=document.getElementById(key+"-section");
 if(!section){section=document.createElement("section");section.id=key+"-section";section.className="admin-section";section.hidden=true;section.innerHTML='<p class="section-intro">'+esc(m.desc)+'</p><div class="module-toolbar"><p id="'+key+'-count">Loading records…</p>'+(key==="gallery"?'<div class="gallery-collection-tabs" id="gallery-collection-tabs"><button type="button" class="gallery-tab active" data-collection="">All dresses</button><button type="button" class="gallery-tab" data-collection="OUR ORIGINAL CREATIONS">Original Creations</button><button type="button" class="gallery-tab" data-collection="EXPLORE OUR DESIGNS">Designer Frocks & Gowns</button><button type="button" class="gallery-tab" data-collection="OUR LATEST MANNEQUIN DESIGNS">Latest Mannequin Designs</button><button type="button" class="gallery-tab" data-collection="LITTLE OUTFITS, BIG SMILES">Girls’ Kidswear</button></div>':"")+'<input class="module-search" id="'+key+'-search" placeholder="Search records…" aria-label="Search records"></div><div class="module-layout"><div class="module-table-wrap"><table class="module-table"><thead><tr>'+(key==="gallery"?'<th>Photo</th>':"")+m.cols.map(c=>'<th>'+esc(c.replaceAll("_"," "))+'</th>').join("")+'<th>Actions</th></tr></thead><tbody id="'+key+'-rows"></tbody></table></div><form class="module-form" id="'+key+'-form"><h3>Add new record</h3>'+m.fields.map(fieldHtml).join("")+(m.hint?'<p class="form-hint">'+esc(m.hint)+'</p>':"")+'<button class="button button-dark" type="submit">Save record</button><div id="'+key+'-form-message" aria-live="polite"></div></form></div>';
 root.appendChild(section);
 if(key==="gallery") section.querySelector("#field-category").value="OUR ORIGINAL CREATIONS — Made with love. Worn with confidence.";
 section.querySelector("form").addEventListener("submit",e=>saveRecord(e,key));
 section.querySelector("#"+key+"-search").addEventListener("input",()=>paintRows(key));
 if(key==="gallery") {
   section.querySelectorAll(".gallery-tab").forEach(tab=>tab.addEventListener("click",()=>{
     section.querySelectorAll(".gallery-tab").forEach(item=>item.classList.toggle("active",item===tab));
     paintRows(key);
   }));
 }
 }
 loadModule(key);
}
async function loadModule(key){const m=modules[key];const sortColumn = (key==="settings" || key==="inventory") ? "updated_at" : "created_at";
 const {data,error}=await db().from(m.table).select("*").order(sortColumn,{ascending:false}).limit(100);
 if(error){$(""+key+"-count").textContent="Could not load records: "+error.message;return}
 cache[key]=data||[];paintRows(key);
}
function paintRows(key){const m=modules[key],rows=cache[key]||[],q=($(""+key+"-search").value||"").toLowerCase();const activeTab=key==="gallery"?document.querySelector("#gallery-collection-tabs .gallery-tab.active"):null;const collectionFilter=activeTab?(activeTab.dataset.collection||"").toLowerCase():"";const filtered=rows.filter(r=>{const title=String(r.title||"").toLowerCase(),category=String(r.category||"").toLowerCase();const isOriginal=category.includes("our original creations")||category.includes("made with love");const isKids=category.includes("little outfits")||category.includes("kids")||title.includes("kids")||title.includes("children");const isLatest=category.includes("our latest mannequin designs");const isDesigner=category.includes("explore our designs")||(!isKids&&!isLatest&&!isOriginal);const inCollection=!collectionFilter||(collectionFilter.includes("our original creations")?isOriginal:collectionFilter.includes("little outfits")?isKids:collectionFilter.includes("our latest mannequin")?isLatest:isDesigner);return JSON.stringify(r).toLowerCase().includes(q)&&inCollection;});
 $(""+key+"-count").textContent=filtered.length+" record(s) shown"+(collectionFilter?" in selected collection":"")+" · latest 100";
 $(""+key+"-rows").innerHTML=filtered.length?filtered.map(r=>'<tr>'+(key==="gallery"?'<td class="gallery-admin-photo">'+(r.image_url?'<img src="'+esc(r.image_url)+'" alt="'+esc(r.title||"Dress photo")+'" loading="lazy">':'<span>No photo</span>')+'</td>':"")+m.cols.map(c=>'<td>'+esc(c==="created_at"||c.endsWith("_at")||c.endsWith("_date")||c==="due_date"||c==="trial_date"?displayTime(r[c]):valFor(c,r[c]))+'</td>').join("")+'<td class="actions"><button class="action-btn" data-edit="'+esc(r.id||r.setting_key)+'" data-module="'+key+'">Edit</button><button class="action-btn" data-delete="'+esc(r.id||r.setting_key)+'" data-module="'+key+'">Delete</button></td></tr>').join(""):'<tr><td colspan="'+(m.cols.length+(key==="gallery"?2:1))+'" class="module-empty">No records yet. Use the form to add the first one.</td></tr>';
 $(""+key+"-rows").querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>deleteRecord(b.dataset.module,b.dataset.delete)));
 $(""+key+"-rows").querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>startEdit(b.dataset.module,b.dataset.edit)));
}
function startEdit(key,id){
 const m=modules[key],row=(cache[key]||[]).find(r=>String(key==="settings"?r.setting_key:r.id)===String(id));
 if(!row)return;
 const form=$(key+"-form");editing[key]=id;
 for(const f of m.fields){const el=form.elements.namedItem(f[0]);if(!el)continue;let value=row[f[0]];
 if(value===null||value===undefined)value="";
 if(f[0]==="setting_value")value=typeof value==="object"?JSON.stringify(value,null,2):value;
 if(f[2]==="datetime-local"&&value){const d=new Date(value);value=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}
 if(f[2]==="date"&&value)value=String(value).slice(0,10);
 if(el.tagName==="SELECT"&&value!==""&&!Array.from(el.options).some(option=>option.value===String(value))){
  const legacyOption=document.createElement("option");
  legacyOption.value=String(value);
  legacyOption.textContent=String(value)+" (existing record)";
  legacyOption.dataset.legacy="true";
  el.add(legacyOption);
 }
 el.value=String(value);
 }
 form.querySelector("h3").textContent="Edit record";
 form.querySelector('[type="submit"]').textContent="Update record";
 message(key,"Editing selected record.","success");
 form.scrollIntoView({behavior:"smooth",block:"start"});
}
async function saveRecord(e,key){
 e.preventDefault();
 const module=modules[key],form=e.currentTarget,formData=new FormData(form),record={};
 const submit=form.querySelector('[type="submit"]');
 const originalLabel=submit.textContent;
 let uploadedPath=null;
 submit.disabled=true;
 submit.textContent="Saving…";
 try{
  if(key==="gallery"){
   const photo=formData.get("dress_photo");
   if(photo&&photo.size){
    if(!["image/jpeg","image/png","image/webp"].includes(photo.type)) throw new Error("Choose a JPG, PNG or WebP image.");
    if(photo.size>10*1024*1024) throw new Error("Photo must be smaller than 10 MB.");
    const extension=photo.type==="image/png"?"png":photo.type==="image/webp"?"webp":"jpg";
    uploadedPath=crypto.randomUUID()+"."+extension;
    const {error}=await db().storage.from("fashion-dresses").upload(uploadedPath,photo,{contentType:photo.type,upsert:false});
    if(error) throw new Error("Photo upload failed: "+error.message);
    record.image_url=db().storage.from("fashion-dresses").getPublicUrl(uploadedPath).data.publicUrl;
   }
   if(!record.image_url&&!String(formData.get("image_url")||"").trim()){
    throw new Error("Please upload a dress photo or provide an image URL.");
   }
  }
  for(const field of module.fields){
   const [fieldKey,,type]=field,value=formData.get(fieldKey);
   if(type==="file") continue;
   if(value===null||value===""){
    if(editing[key]&&!(key==="gallery"&&fieldKey==="image_url")) record[fieldKey]=null;
    continue;
   }
   if(type==="number"){
    const number=Number(value);
    if(!Number.isFinite(number)||number<0) throw new Error("Enter a valid non-negative number for "+fieldKey.replaceAll("_"," ")+".");
    if((key==="orders"&&fieldKey==="quantity")||fieldKey==="estimated_days"||fieldKey==="sort_order"){
     if(!Number.isInteger(number)) throw new Error("Enter a whole number for "+fieldKey.replaceAll("_"," ")+".");
    }
    record[fieldKey]=number;
   }else if(type==="select"&&(value==="true"||value==="false")){
    record[fieldKey]=value==="true";
   }else if(fieldKey==="setting_value"){
    try{record[fieldKey]=JSON.parse(value);}
    catch{throw new Error("Enter valid JSON in the setting value field.");}
   }else if(type==="datetime-local"){
    const date=new Date(value);
    if(Number.isNaN(date.getTime())) throw new Error("Enter a valid date and time.");
    record[fieldKey]=date.toISOString();
   }else if(!(key==="gallery"&&fieldKey==="image_url"&&record.image_url)){
    record[fieldKey]=value.trim();
   }
  }
  if(key==="orders"){
   if(Number(record.quantity||0)<1) throw new Error("Order quantity must be at least 1.");
   if(Number(record.advance_amount||0)>Number(record.total_amount||0)) throw new Error("Advance cannot be greater than the total price.");
  }
  if((key==="payments"||key==="expenses")&&Number(record.amount||0)<=0){
   throw new Error("Amount must be greater than zero.");
  }
  if(key==="settings"||key==="inventory") record.updated_at=new Date().toISOString();
  const isEditing=Boolean(editing[key]),primaryKey=key==="settings"?"setting_key":"id";
  const result=isEditing
   ?await db().from(module.table).update(record).eq(primaryKey,editing[key])
   :await db().from(module.table).insert(record);
  if(result.error) throw result.error;
  editing[key]=null;
  form.reset();
  if(key==="gallery") form.elements.namedItem("category").value="OUR ORIGINAL CREATIONS — Made with love. Worn with confidence.";
  form.querySelectorAll('option[data-legacy="true"]').forEach(option=>option.remove());
  form.querySelector("h3").textContent="Add new record";
  submit.textContent="Save record";
  message(key,isEditing?"Updated successfully.":"Saved successfully.","success");
  toast(isEditing?"Record updated":"Record saved");
  await loadModule(key);
 }catch(error){
  if(uploadedPath){
   const {error:cleanupError}=await db().storage.from("fashion-dresses").remove([uploadedPath]);
   if(cleanupError) console.error("Could not clean up an unused gallery upload:",cleanupError);
  }
  console.error("Admin record save failed:",error);
  message(key,error.message||"Could not save this record. Please try again.","error");
 }finally{
  submit.disabled=false;
  if(!editing[key]) submit.textContent="Save record";
  else submit.textContent=originalLabel;
 }
}
function message(key,text,kind){const el=$(""+key+"-form-message");el.className=kind==="error"?"module-error":"module-success";el.textContent=text}
async function deleteRecord(key,id){
 if(!confirm("Delete this record? This cannot be undone."))return;
 const m=modules[key],col=key==="settings"?"setting_key":"id";
 const row=(cache[key]||[]).find(item=>String(key==="settings"?item.setting_key:item.id)===String(id));
 const imageUrl=key==="gallery"&&row?row.image_url:null;
 const {error}=await db().from(m.table).delete().eq(col,id);
 if(error){toast("Could not delete: "+error.message);return}
 let cleanupWarning=false;
 if(imageUrl){
  try{
   const parsed=new URL(imageUrl);
   const marker="/storage/v1/object/public/fashion-dresses/";
   if(parsed.origin==="https://mpqmyhayxqgbnrasocoy.supabase.co"&&parsed.pathname.includes(marker)){
    const objectPath=decodeURIComponent(parsed.pathname.split(marker)[1]||"");
    const {count,error:countError}=await db().from("gallery_items").select("id",{count:"exact",head:true}).eq("image_url",imageUrl);
    if(countError) throw countError;
    if(count===0&&objectPath){
     const {error:storageError}=await db().storage.from("fashion-dresses").remove([objectPath]);
     if(storageError) throw storageError;
    }
   }
  }catch(cleanupError){
   cleanupWarning=true;
   console.error("Gallery photo cleanup needs attention:",cleanupError);
  }
 }
 toast(cleanupWarning?"Record deleted; photo storage cleanup needs attention.":"Record deleted");
 await loadModule(key);
}
async function loadOverview(){const queries=await Promise.all([
 db().from("orders").select("id,order_number,customer_name,garment_name,order_status,due_date,total_amount,advance_amount").order("created_at",{ascending:false}).limit(6),
 db().from("customers").select("id",{count:"exact",head:true}),
 db().from("appointments").select("id,customer_name,appointment_at,purpose,status").gte("appointment_at",new Date().toISOString()).order("appointment_at").limit(5),
 db().from("enquiries").select("id",{count:"exact",head:true}).eq("status","New"),
 db().from("orders").select("id",{count:"exact",head:true}).not("order_status","in",'("Delivered","Cancelled")'),
 db().from("orders").select("total_amount,advance_amount"),
 db().from("expenses").select("amount")
]);
const [orders,customers,appointments,enquiries,activeOrders,allOrders,expenses]=queries;
if(queries.some(result=>result.error)){toast("Some overview data could not be loaded. Open the related section to see its exact error.");}
const outstanding=(allOrders.data||[]).reduce((s,r)=>s+Number(r.total_amount||0)-Number(r.advance_amount||0),0);
const spent=(expenses.data||[]).reduce((s,r)=>s+Number(r.amount||0),0);
$("overview-stats").innerHTML=[["Active orders",activeOrders.count??0,"Not yet delivered"],["Customers",customers.count??0,"Customer records"],["New enquiries",enquiries.count??0,"Need follow-up"],["Outstanding balance",money(outstanding),"Order totals less advances"],["Expenses recorded",money(spent),"All recorded expenses"]].map(a=>'<article class="stat-card"><small>'+esc(a[0])+'</small><strong>'+esc(a[1])+'</strong><span>'+esc(a[2])+'</span></article>').join("");
$("recent-orders").innerHTML=(orders.data||[]).length?(orders.data||[]).map(r=>'<div class="data-row"><div><strong>#'+esc(r.order_number)+' · '+esc(r.garment_name)+'</strong><small>'+esc(r.customer_name)+' · '+esc(r.order_status)+'</small></div><div class="row-meta">'+money(r.total_amount)+'<small>Due '+esc(r.due_date||"not set")+'</small></div></div>').join(""):'<div class="empty-state">No stitching orders yet.</div>';
$("upcoming-appointments").innerHTML=(appointments.data||[]).length?(appointments.data||[]).map(r=>'<div class="data-row"><div><strong>'+esc(r.customer_name)+'</strong><small>'+esc(r.purpose)+' · '+esc(r.status)+'</small></div><div class="row-meta">'+esc(displayTime(r.appointment_at))+'</div></div>').join(""):'<div class="empty-state">No upcoming appointments.</div>';
}
function activate(key){active=key;if(key!=="overview")renderModule(key);document.querySelectorAll(".admin-nav button").forEach(b=>b.classList.toggle("active",b.dataset.section===key));$("section-title").textContent=key==="overview"?"Studio overview":modules[key].title;document.querySelectorAll(".admin-section").forEach(s=>s.hidden=s.id!==(key==="overview"?"overview-section":key+"-section"));if(key==="overview")loadOverview();if(window.innerWidth<720)window.scrollTo({top:0,behavior:"smooth"})}

window.addEventListener("fashionista-admin-ready",()=>{$("admin-nav").querySelectorAll("[data-section]").forEach(b=>b.addEventListener("click",()=>activate(b.dataset.section)));document.querySelectorAll("[data-jump]").forEach(b=>b.addEventListener("click",()=>activate(b.dataset.jump)));activate("overview");});
})();
