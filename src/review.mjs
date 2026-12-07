export const reviewCards = [
  {chapter:'http',tag:'NODE / REST',title:'แยก Runtime, Protocol และสถาปัตยกรรม',body:`
    <p>Node.js เป็น runtime · Express เป็น framework · HTTP เป็น protocol · REST เป็นแนวออกแบบ ไม่บังคับให้ทุก API มี timestamp หรือใช้ JSON เท่านั้น</p>
    <p>Stateless คือ Request มีข้อมูลพอให้เข้าใจเอง ไม่ได้ห้ามใช้ DB ส่วน Idempotent ดูผลต่อข้อมูล ไม่ได้บังคับ Status ซ้ำเท่ากัน</p>
    <p>await รอ I/O โดยไม่บล็อกทั้ง Server แต่ loop หนักยังบล็อก Event Loop แม้ใส่ async</p>`},
  {chapter:'http',tag:'HTTP / EXPRESS',title:'อ่าน Request ให้ครบก่อนเลือกคำตอบ',body:`
    <p>Method บอกการกระทำ URI บอก Resource ส่วน params มาจาก path, query มาจาก URL หลัง ? และ body คือข้อมูลที่ส่งมา</p>
    <p>Middleware ทำงานตามลำดับที่ติดตั้ง หากยังไม่ส่ง Response ให้ next() เพื่อไปต่อ Error Handler รับ err, req, res, next</p>`},
  {chapter:'prisma',tag:'PRISMA',title:'Client · Migrate · Studio',body:`
    <p>Client ใช้ Query, Migrate จัดการการเปลี่ยนโครงสร้างฐานข้อมูล และ Studio ใช้ดู/แก้ข้อมูล</p>
    <p>db pull อ่านโครงสร้างเดิมมาเป็น Schema ส่วน generate สร้าง Client จาก Schema การ generate อย่างเดียวไม่ได้เปลี่ยนตารางให้เสมอไป</p>`},
  {chapter:'database',tag:'MYSQL / SQL',title:'rows · insertId · Placeholder',body:`
    <p>Promise API คืน [rows, fields] · INSERT ใช้ insertId อ่านรายการใหม่ · อย่าปิด pool หลังทุก Request</p>
    <p>แยก SQL กับค่าด้วย parameters; execute ใช้ prepared statement ส่วน query มีการ format/escape ฝั่ง Client</p>
    <p>ชื่อคอลัมน์ ORDER BY ต้องเลือกจาก allowlist และอย่าลืม await ก่อนตรวจว่าพบ record หรือไม่</p>`},
  {chapter:'errors',tag:'ERROR HANDLING',title:'throw · next(err) · Global Handler',body:`
    <p>throw ส่งข้อผิดพลาด; return Error คืนค่าปกติ · Global handler มี (err, req, res, next) และวางหลัง Router</p>
    <p>Express 5 รับ rejection ของ Promise ที่ handler คืนให้ ส่วน Express 4 ต้อง catch(next)/wrapper; detached callback ต้องจัดการเอง</p>
    <p>400 input · 404 ไม่พบ · 409 ข้อมูลชนกัน · 500 ภายใน ห้ามส่ง stack, SQL หรือ secret ให้ Client</p>`},
  {chapter:'dto',tag:'DTO / CONTRACT',title:'เลือก Field และแยก Metadata',body:`
    <p>Entity คือข้อมูลภายใน · Request DTO คือข้อมูลที่รับ · Response DTO คือข้อมูลที่ส่ง ไม่ส่ง password_hash และไม่เชื่อทุก key ใน Body</p>
    <p>Summary/Detail ต้องตรงชื่อและชนิด Field ตามสัญญา อย่าเติม timestamp จากโจทย์คนละชุด</p>
    <p>Array ที่เพิ่ม property totalItems เองจะไม่ส่ง property นั้นใน JSON.stringify(array) ให้แยก data กับ pagination ใน object</p>`},
  {chapter:'jwt',tag:'JWT',title:'Decode · Verify · Encrypt',body:`
    <p>Decode อ่านข้อมูล ส่วน Verify ตรวจ Signature และ Claims ตาม policy การ Signing ให้ Integrity/Authenticity และ Encryption ให้ Confidentiality</p>
    <p>HS256 ใช้ Shared secret ส่วน RS256 ลงลายเซ็นด้วย Private key และตรวจด้วย Public key</p>
    <p>exp หมดอายุ · nbf เริ่มใช้ได้ · iat เวลาออก · iss ผู้ออก · aud ผู้รับ · sub ตัวตน · jti รหัส Token</p>`},
  {chapter:'jwt',tag:'ACCESS CONTROL',title:'401 · 403 · 503',body:`
    <p>401 ยืนยันตัวตนไม่ผ่าน, 403 ยืนยันตัวตนแล้วแต่ไม่มีสิทธิ์ และตัวอย่าง JWKS ใช้ 503 เมื่อดึง Verification keys ไม่ได้บางกรณี</p>
    <p>RBAC ตรวจ Role · PBAC ตามสไลด์ตรวจ Permission ของการกระทำ · ABAC ตรวจ Attributes ของผู้ใช้ Resource และบริบท</p>`},
  {chapter:'validation',tag:'ZOD',title:'ค่าที่หายไปกับค่าที่เป็น null',body:`
    <p>optional ยอมให้ undefined · nullable ยอมให้ null · nullish ยอมให้ทั้งสองอย่าง</p>
    <p>default ให้ค่าเมื่อ Input เป็น undefined ส่วน catch ให้ค่าสำรองเมื่อ parse ไม่ผ่าน safeParse ให้ตรวจ success แล้วใช้ result.data ต่อ</p>
    <p>async refine/transform ต้องใช้ parseAsync หรือ safeParseAsync</p>`},
  {chapter:'validation',tag:'VALIDATION',title:'ระวังผล Coercion และ Unknown keys',body:`
    <p>Boolean("false") เป็น true เพราะข้อความไม่ว่าง ส่วน Number("") เป็น 0 ต้องตรวจและแปลงตาม policy</p>
    <p>object ตัด Unknown keys ใน parsed output, strictObject ปฏิเสธ และ partial ทำให้ละฟิลด์ได้แต่ยังต้องเพิ่มกฎห้าม Update ว่างถ้าโจทย์กำหนด</p>
    <p>คู่มือ Zod มีชื่อ API ต่าง version ให้ดูหมายเหตุในบทเต็ม</p>`},
  {chapter:'filtering',tag:'FILTER / SORT / PAGE',title:'แยกหน้าที่ของ Query options',body:`
    <p>where เลือกแถว · orderBy เรียงแถว · select เลือกฟิลด์ · include โหลดความสัมพันธ์ · skip/take แบ่งหน้า</p>
    <p>skip=(page−1)×limit เช่น หน้า 3 หน้าละ 5 ต้องข้าม 10 แถว totalPages=Math.ceil(total/limit)</p>
    <p>count ต้องใช้ where เดียวกับรายการ total นับทุกหน้าหลังกรอง ส่วน data.length นับเฉพาะหน้าที่ดึง</p>`},
  {chapter:'midterm',tag:'PRACTICAL CHECKLIST',title:'แพทเทิร์นมิดเทอมก่อนเริ่มเขียน',body:`
    <p>Identity ก่อน → GET List และ Pagination → DTO → GET Detail พร้อม cities/404 → POST พร้อมตรวจชื่อหรือรหัสซ้ำ → PUT → DELETE</p>
    <p>201 สร้างสำเร็จ · 204 ลบสำเร็จและ Body ว่าง · 404 ไม่พบ ID · 409 ข้อมูลซ้ำ ทุก Response ของใบงานไม่มี timestamp</p>`}
];

reviewCards.unshift(
  {chapter:'prisma',tag:'STARTER CHECKLIST',title:'สิ่งที่ต้องทำทันทีเมื่อเปิด Starter Project ในห้องสอบ',body:`
    <p><strong>1. เติม .env ให้ครบ 2 ชุด:</strong> ทั้ง <code>DATABASE_URL</code> (Prisma CLI) และ <code>DB_HOST/PORT/USER/PASSWORD/NAME</code> (สำหรับ <code>prisma-client.js</code>)</p>
    <p><strong>2. Pull &amp; Generate:</strong> <code>schema.prisma</code> เริ่มต้นยังว่าง ให้รัน <code>npx prisma db pull --config=prisma7.config.ts</code> และ <code>npx prisma generate --config=prisma7.config.ts</code></p>
    <p><strong>3. ต่อ Route + errorHandler:</strong> ใน <code>app-for-&lt;รหัส&gt;.js</code> แก้ <code>STUDENT_ID</code>, mount Router และอย่าลืม <code>app.use(errorHandler)</code> หลัง Router (มี BigInt <code>json replacer</code> ให้แล้ว)</p>
    <p><strong>4. เช็คบั๊ก/กับดักใน Starter:</strong> <code>api-response.js</code> เขียน <code>hasNextPage: page &gt;= totalPages</code> (กลับด้าน ต้องเป็น <code>page &lt; totalPages</code>) และใช้ <code>size</code> ขณะที่ <code>common-schema.js</code> ใช้ <code>limit</code> · อย่าลืม <code>...paginationFields</code> ใน <code>strictObject</code> และดัก <code>entity.parse.failed</code> (400) ใน <code>error-handler.js</code></p>`},
  {chapter:'prisma',tag:'FINAL / RELATIONS',title:'Relation filters และรูปผลลัพธ์',body:'<p>some = มีลูกอย่างน้อยหนึ่งรายการผ่าน · every = ลูกทุกรายการผ่านแต่ไม่บังคับว่าต้องมีลูก · none = ไม่มีลูกที่ผ่าน เพิ่ม some:{} หากต้องมีลูกด้วย</p><p>where ของ parent ไม่กรอง array ลูกที่ include ให้อัตโนมัติ ใช้ nested where แยกกัน เลือก field ด้วย select/include คนละระดับ และใช้ _count เมื่อต้องการจำนวน relation</p>'}
);
const finalOrder=['prisma','filtering','jwt','validation','errors','http','database','dto','midterm'];
reviewCards.sort((a,b)=>finalOrder.indexOf(a.chapter)-finalOrder.indexOf(b.chapter));
