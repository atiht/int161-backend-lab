function note(id, title, summary, sections, remember, check, code = '') {
  return {id, title, summary, sections, remember, check, code, points:[], output:''};
}
export const theoryNotes = {
  http: [
    note('rest-theory','REST, Resource และความสัมพันธ์กับ HTTP',
      'API เป็นข้อตกลงให้โปรแกรมสื่อสารกัน ส่วน REST เป็นแนวทางออกแบบโดยมองข้อมูลเป็น Resource ที่เข้าถึงผ่าน URI',
      [
        {heading:'ความหมายที่ต้องแยก', table:{headers:['คำศัพท์','ความหมาย','ตัวอย่าง'],rows:[
          ['Resource','สิ่งที่ API จัดการ','ประเทศ เมือง สินค้า'],
          ['URI / Endpoint','ตำแหน่งที่เรียกใช้ Resource','/countries/1'],
          ['HTTP Method','การกระทำที่ขอ','GET, POST, PUT, DELETE'],
          ['Representation','รูปแบบข้อมูลที่ใช้สื่อสาร','JSON ของประเทศ'],
          ['Stateless','แต่ละ Request มีข้อมูลที่จำเป็นต่อการประมวลผล','แนบ Token ทุกครั้งที่เรียก Protected Route']
        ]}},
        {heading:'อ่านสถานการณ์ให้เป็น', paragraphs:['GET ใช้อ่านข้อมูล POST ใช้สร้างข้อมูลตามสัญญา API PUT ใช้ปรับข้อมูลเป้าหมาย และ DELETE ใช้ลบ ความหมายของ Request Body และ Response ต้องยึดใบงาน เช่น ตัวตรวจ PUT ในมิดเทอมส่งเฉพาะฟิลด์ที่เปลี่ยน',
          'Layered System ของ REST ช่วยให้ Client ไม่ต้องรู้ว่ากำลังติดต่อ Server โดยตรงหรือผ่านตัวกลาง เช่น Proxy/Cache ส่วน Controller/Service/Repository คือการแยกหน้าที่ภายในโค้ด ทั้งสองแนวคิดสัมพันธ์กันแต่ไม่ใช่คำจำกัดความเดียวกัน']}
      ],
      'แยก Method, Endpoint, Status และรูปแบบ JSON ให้ได้จากสถานการณ์',
      {question:'ถ้าต้องการอ่านรายละเอียดประเทศ ID 7 ข้อมูลใดบอกเป้าหมายและข้อมูลใดบอกการกระทำ?',answer:'URI /countries/7 บอก Resource เป้าหมาย ส่วน GET บอกการกระทำที่ต้องการอ่าน'})
  ],
  prisma: [
    note('orm-components','ORM และเครื่องมือ Prisma ทั้งสามส่วน',
      'Object-Relational Mapping เชื่อม Model ในโปรแกรมกับข้อมูลตาราง ทำให้เรียกการอ่านเขียนผ่าน Client API แทนการประกอบ SQL ทุกครั้ง',
      [{heading:'Client, Migrate และ Studio',table:{headers:['เครื่องมือ','หน้าที่','จำให้ตรง'],rows:[
        ['Prisma Client','Query builder ที่สร้างจาก Schema ใช้กับ JavaScript/TypeScript','เรียก findMany/create/update'],
        ['Prisma Migrate','จัดการการเปลี่ยนโครงสร้างฐานข้อมูลด้วย migrations','การเปลี่ยนตาราง/คอลัมน์'],
        ['Prisma Studio','หน้าจอสำหรับดูและแก้ข้อมูลในฐานข้อมูล','เครื่องมือจัดการข้อมูล'],
        ['Prisma Schema','นิยาม model, datasource และ generator','ต้นแบบให้ Client และเครื่องมืออื่น']
      ]}},{heading:'สองทางเริ่มต้นของ Data Model',paragraphs:['Schema-first เขียน Model แล้วใช้ migration ทำให้ฐานข้อมูลตรงกับ Schema ส่วน Database-first เริ่มจากฐานข้อมูลเดิมแล้ว introspect ด้วย db pull เพื่อสร้าง Model',
        'generate สร้าง Client จาก Schema ปัจจุบัน การ generate ไม่ใช่การเพิ่มคอลัมน์ลงฐานข้อมูลโดยอัตโนมัติ และ db pull ไม่ใช่การดึงแถวข้อมูลกลับมาใช้ในหน้าเว็บ']}],
      'Model เดียวมีบทบาททั้งแทนข้อมูลและกำหนด API ของ Client',
      {question:'เปลี่ยน Prisma Schema แล้วรัน generate อย่างเดียว จะยืนยันว่าฐานข้อมูลเปลี่ยนตามหรือไม่?',answer:'ไม่ได้ generate สร้าง Client ต้องจัดการการเปลี่ยนโครงสร้างฐานข้อมูลตาม workflow ที่เลือกด้วย'}),
    note('configuration','Datasource, Generator, Config และ Driver Adapter',
      'ในตัวอย่าง Prisma 7 การตั้งค่าแยกเป็นส่วนกำหนดฐานข้อมูล ส่วนสร้าง Client และส่วนเชื่อมต่อขณะโปรแกรมทำงาน',
      [{heading:'หน้าที่ของแต่ละส่วน',table:{headers:['ส่วน','สิ่งที่กำหนด'],rows:[
        ['datasource db','ชนิดฐานข้อมูล เช่น provider = mysql'],
        ['generator client','ตัวสร้าง Client และตำแหน่ง output'],
        ['prisma7.config.ts ในไฟล์เรียน','ตำแหน่ง schema, migrations และ datasource URL ของเครื่องมือ'],
        ['.env','ค่าตั้งต้น เช่น DATABASE_URL และ DB_HOST/DB_PORT'],
        ['PrismaMariaDb adapter','การเชื่อมต่อขณะรัน เช่น host, port, database และ pool'],
        ['new PrismaClient({ adapter })','Client ที่ Service จะนำไป Query']
      ]}},{heading:'ลำดับใช้งาน',paragraphs:['ติดตั้ง prisma, @prisma/client และ adapter/driver ตามตัวอย่าง → init → ตั้งค่าฐานข้อมูล → เขียน Schema หรือ db pull → generate → สร้าง Client → เรียกเมธอดของ Model',
        'เปลี่ยน Schema แล้วต้องสร้าง Client ใหม่ตามบทเรียน ส่วนรายละเอียดชื่อไฟล์ config และตำแหน่ง import ต้องตรงกับโปรเจกต์และเวอร์ชันที่ใช้อยู่']},
      {heading:'สิ่งที่ต้องทำทันทีเมื่อเปิด Starter Project ในห้องสอบ',steps:[
        'ตั้งค่า .env ให้ครบทั้ง DATABASE_URL (สำหรับ Prisma CLI) และ DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME (เพราะ src/configs/prisma-client.js ใส่ค่า placeholder ไว้)',
        'prisma/schema.prisma เริ่มต้นยังไม่มี model ให้รัน npx prisma db pull --config=prisma7.config.ts แล้วตามด้วย npx prisma generate --config=prisma7.config.ts (ต้องระบุ --config เพราะชื่อไฟล์ไม่ใช่ prisma.config.ts)',
        'ใน src/app-for-<รหัสนักศึกษา>.js เปลี่ยน STUDENT_ID, mount Router (app.use(...)) และอย่าลืม import พร้อมลงทะเบียน app.use(errorHandler) ไว้หลัง Router (app.set("json replacer", ...) สำหรับ BigInt มีให้แล้ว)',
        'ตรวจบั๊ก/กับดักใน Starter: (1) api-response.js เขียน hasNextPage: page >= totalPages ซึ่งกลับด้าน ต้องแก้เป็น page < totalPages และรับ key ชื่อ size ขณะที่ common-schema.js ใช้ limit (2) sample-zod-schema.js ลืม spread ...paginationFields ใน strictObject (3) error-handler.js ยังไม่ดัก malformed JSON (err.type === "entity.parse.failed" → 400)'
      ]}],
      'datasource บอกชนิดฐานข้อมูล generator บอกว่าจะสร้าง Client แบบไหน adapter เชื่อมต่อขณะทำงาน',
      {question:'ทำไมแค่มี schema.prisma จึงยัง Query ไม่ได้?',answer:'ต้องมี Client ที่ generate แล้ว พร้อมค่าการเชื่อมต่อและ adapter ตามการตั้งค่าของโปรเจกต์'}),
    note('schema-types','ชนิดข้อมูล ข้อกำหนด และการแมป Model',
      'อ่าน Schema ให้แยกออกว่าเป็นชนิดข้อมูล การเป็นคีย์ การบังคับไม่ซ้ำ ค่าเริ่มต้น หรือชื่อคอลัมน์จริง',
      [{heading:'ชนิดและคุณลักษณะ',table:{headers:['รูปแบบ','ความหมาย'],rows:[
        ['Int / BigInt','จำนวนเต็ม โดย BigInt ใช้แทนค่าจำนวนเต็มช่วงใหญ่'],
        ['String / Boolean','ข้อความ / ค่าความจริง'],
        ['Decimal @db.Decimal(10,2)','เลขฐานสิบรวม 10 หลัก มีทศนิยม 2 หลัก'],
        ['DateTime @db.Date หรือ @db.Timestamp','ข้อมูลวันที่หรือวันเวลาตามชนิดฐานข้อมูล'],
        ['@id / @unique','Primary Key / ข้อกำหนดไม่ซ้ำ'],
        ['@default(...)','ค่าที่ใช้เมื่อไม่ได้กำหนด เช่น autoincrement หรือ true'],
        ['String?','ฟิลด์ที่เป็น null ได้'],
        ['@map / @@map','แมปชื่อฟิลด์กับคอลัมน์ / ชื่อ Model กับตาราง'],
        ['Model[] และ @relation','รายการข้อมูลสัมพันธ์และนิยามการเชื่อมความสัมพันธ์']
      ]}},{heading:'ตัวอย่างเชิงความหมาย',paragraphs:['brandId เป็นค่าคีย์ต่างประเทศในแถวสินค้า ส่วน brand คือความสัมพันธ์ที่ใช้ดึงรายละเอียด Brand การมี Foreign Key กับการโหลด related object เป็นคนละส่วนของข้อมูล',
        'Unique constraint ช่วยบังคับความไม่ซ้ำในฐานข้อมูล แต่ชื่อหรือรหัสซ้ำในมิดเทอมถูกกำหนดให้ตรวจเองในโค้ด เพราะ Schema ชุดนั้นไม่มี UNIQUE สำหรับสองฟิลด์นี้']}],
      'BigInt ที่เป็น ID ไม่ควรแปลงเป็น Number ถ้าเกินช่วงจำนวนเต็มที่ JavaScript แทนได้แม่นยำ',
      {question:'countryOfOrigin @map("country_of_origin") เปลี่ยนชื่อข้อมูลฝั่งไหน?',answer:'Client ใช้ countryOfOrigin ส่วนคอลัมน์จริงยังชื่อ country_of_origin'}),
    note('bulk-crud','อ่านผลลัพธ์ CRUD แบบหนึ่งรายการและหลายรายการ',
      'เลือกเมธอดตามจำนวน record และชนิดเงื่อนไข เพื่อคาดการณ์ผลลัพธ์และกรณีไม่พบข้อมูลได้',
      [{heading:'ตารางเปรียบเทียบ',table:{headers:['เมธอด','ใช้เมื่อ','ผลที่ควรเข้าใจ'],rows:[
        ['create','สร้างหนึ่ง record','คืน record ที่สร้าง'],
        ['createMany','สร้างหลาย record','รายงานจำนวนที่สร้าง ขึ้นกับความสามารถฐานข้อมูล'],
        ['findUnique','ค้นด้วย unique selector','record หรือ null'],
        ['findFirst','เอารายการแรกที่ตรงเงื่อนไข','record หรือ null ควรกำหนดลำดับเมื่อจำเป็น'],
        ['findMany','ค้นหลายรายการ','array อาจว่างได้'],
        ['update / delete','เป้าหมายหนึ่ง record ตาม selector','ไม่พบอาจเกิด Error ที่ต้องแปลงตาม API contract'],
        ['updateMany / deleteMany','หลาย record ที่ตรง where','ผลแบบจำนวนรายการที่ได้รับผลกระทบ'],
        ['upsert','มีแล้วแก้ ไม่มีก็สร้าง','ใช้ where, update, create ร่วมกัน']
      ]}},{heading:'skipDuplicates และการไม่พบข้อมูล',paragraphs:['ตัวอย่าง createMany ใช้ skipDuplicates เพื่อข้ามค่าที่ชน unique constraint โดยต้องเป็นฐานข้อมูลที่รองรับ ความสามารถนี้ไม่ได้ตรวจ business rule ทุกชนิดแทนเรา',
        'findMany ได้ [] ไม่ใช่กรณีเดียวกับ findUnique ได้ null หรือ update ไม่พบเป้าหมาย ต้องออกแบบ Error Handling ให้ตรงกรณี']}],
      'findMany คืน array ส่วนเมธอด bulk เปลี่ยนข้อมูลมักคืนจำนวนที่ได้รับผลกระทบ',
      {question:'ต้องการลบสินค้าทุกชิ้นที่ชื่อตรงเงื่อนไข ควรเลือก delete หรือ deleteMany?',answer:'deleteMany พร้อม where เพราะเงื่อนไขอาจตรงหลายรายการ ไม่ใช่ unique selector ของรายการเดียว'})
  ],
  jwt: [
    note('sign-encrypt','Signing, Encryption และเหตุผลที่ใช้ JWT',
      'JWT ใช้ส่ง Claims แบบมีโครงสร้าง ส่วน signed JWT ช่วยตรวจว่าข้อมูลไม่ถูกเปลี่ยนและมาจากผู้ถือกุญแจลงลายเซ็น',
      [{heading:'สิ่งที่แต่ละกลไกให้',table:{headers:['แนวคิด','รับประกันด้านใด','ข้อควรเข้าใจ'],rows:[
        ['Signing','Integrity และ Authenticity','Payload ของ signed JWT อ่านได้'],
        ['Encryption','Confidentiality','ปกปิดเนื้อหาจากผู้ที่ถอดรหัสไม่ได้'],
        ['Base64URL encoding','รูปแบบแทนข้อมูลให้ส่งสะดวก','ไม่ใช่การรักษาความลับ'],
        ['HTTPS','ป้องกันข้อมูลระหว่างส่ง','ยังต้องตรวจ Token และสิทธิ์ที่ API']
      ]}},{heading:'JWT และ Stateless',paragraphs:['Token มี Claims ที่ใช้ประมวลผลได้โดยไม่ต้องเก็บ Session ของผู้ใช้ทุกคนใน API ตามแนวทางตัวอย่าง จึงเอื้อต่อการขยายระบบและแชร์การยืนยันตัวตนระหว่างบริการ',
        'ความสามารถอ่าน Payload ไม่ทำให้ข้อมูลนั้นน่าเชื่อถือ ต้องตรวจ Signature รวม issuer, audience และเวลาตามนโยบายก่อน และต้องแยกการตรวจสิทธิ์ออกจากการตรวจ Token']}],
      'ลงลายเซ็นช่วยตรวจความถูกต้อง ส่วนการปกปิดเนื้อหาเป็นหน้าที่ของ Encryption',
      {question:'เห็น Payload อ่านออกแล้วสรุปได้ว่า JWT ใช้ไม่ได้หรือไม่?',answer:'สรุปไม่ได้ signed JWT ออกแบบให้อ่าน Claims ได้ ความน่าเชื่อถือมาจากการ Verify ตามนโยบาย'}),
    note('algorithms','HS256, RS256 และกุญแจที่ใช้',
      'อัลกอริทึมมีผลต่อว่าฝั่งใดถือกุญแจอะไรและใครสามารถออก Token ได้',
      [{heading:'เปรียบเทียบกุญแจ',table:{headers:['แบบ','ลงลายเซ็น','ตรวจลายเซ็น'],rows:[
        ['HS256 (HMAC)','Shared secret','Shared secret เดียวกัน'],
        ['RS256 (RSA)','Private key ของผู้ออก','Public key ที่สอดคล้องกัน'],
        ['ECDSA','Private key','Public key ของคู่กุญแจ']
      ]}},{heading:'จุดที่ต้องรู้จากสไลด์',paragraphs:['ตัวอย่าง Keycloak/Jose จำกัด algorithms เป็น RS256 และดึง Public keys ผ่าน JWKS API ไม่ต้องใช้ Client secret เพื่ออ่าน Public keys',
        'ผู้ที่มี shared secret ของ HS256 สามารถทั้งตรวจและสร้างลายเซ็นได้ จึงต้องจำความต่างจาก Public key ของ RS256 ที่ใช้ตรวจ']}],
      'สไลด์บางตำแหน่งสะกด RSA256 แต่ค่าชื่ออัลกอริทึมในโค้ดตัวอย่างคือ RS256',
      {question:'จะส่ง Private key ของผู้ออกมาให้ API ตรวจ Token หรือไม่?',answer:'ตัวอย่าง RS256 ให้ API ใช้ Public key สำหรับตรวจ ส่วน Private key อยู่กับผู้ออก Token'}),
    note('registered-claims','Registered Claims ครบ 7 ตัว',
      'Claims คือข้อความยืนยันเกี่ยวกับตัวตนหรือเงื่อนไข Token มีทั้งชื่อที่มาตรฐานกำหนดและชื่อที่ระบบเพิ่มเอง',
      [{heading:'จำชื่อกับความหมาย',table:{headers:['Claim','ชื่อเต็ม','ใช้ทำอะไร'],rows:[
        ['iss','Issuer','ระบุผู้ออก Token'],
        ['sub','Subject','ตัวตนหลักที่ Token กล่าวถึง'],
        ['aud','Audience','ผู้รับเป้าหมายของ Token'],
        ['exp','Expiration time','เวลาหมดอายุ'],
        ['nbf','Not before','เวลาก่อนที่จะเริ่มใช้งานได้'],
        ['iat','Issued at','เวลาที่ออก Token'],
        ['jti','JWT ID','รหัสระบุ Token']
      ]}},{heading:'Custom Claims และนโยบาย',paragraphs:['ระบบอาจเพิ่ม preferred_username, email หรือ realm_access.roles ได้ แต่จะอ่านไปใช้หลัง Verify ผ่านเท่านั้น',
        'Claims มาตรฐานไม่จำเป็นต้องมีทุกตัวในทุก Token ตัวอย่างในไฟล์บังคับ sub, exp และ iat ด้วย requiredClaims พร้อมตรวจ iss/aud และ nbf ถ้ามี การมี iat อย่างเดียวไม่ได้กำหนดอายุใช้งานสูงสุดให้โดยอัตโนมัติ']}],
      'kid อยู่ใน Header เพื่อช่วยเลือก key ส่วน sub/exp/iat เป็น Claims ใน Payload',
      {question:'Token ถูกออกเมื่อวานและมี iat แปลว่าใช้ได้หนึ่งวันเสมอหรือไม่?',answer:'ไม่เสมอ iat บอกเวลาออก ต้องดู exp และนโยบายตรวจอายุของระบบ'}),
    note('pkce','Authorization Code + PKCE ตามภาพในสไลด์',
      'Client ขอให้ผู้ใช้ Login ที่ Authentication Server แล้วนำ authorization code มาแลก Token โดยใช้ code verifier ยืนยันการแลก',
      [{heading:'ลำดับการทำงาน',steps:[
        'Client เปิดหน้า Login พร้อม code challenge ไป Authentication Server',
        'ผู้ใช้ยืนยันตัวตนที่ Authentication Server',
        'Server redirect กลับ Callback URL พร้อม authorization code',
        'Client แลก code พร้อม code verifier ที่ Token Endpoint',
        'ได้ Access Token และอาจมี Refresh Token',
        'Client เรียก Application API พร้อม Bearer Access Token',
        'API ตรวจ Signature/Claims แล้วตรวจสิทธิ์ก่อนส่งผลลัพธ์'
      ]},{heading:'จุดตั้งค่าของตัวอย่าง Postman และการแก้ปัญหาที่พบบ่อย',paragraphs:['ตัวอย่างใช้ public client express-spa, audience express-api, scope openid profile email และ Code Challenge Method S256 โดย Callback URL ต้องตรงกับที่ลงทะเบียน',
        'ไฟล์สไลด์มี Direct Access/password grant สำหรับสาธิตอีกแบบ ส่วน README ของตัวอย่าง Express-Keycloak-Simple ใช้ Authorization Code with PKCE ให้แยกชื่อ Flow และผู้ที่เป็นคนแลก Token ให้ถูก',
        'ปัญหาที่พบบ่อยใน README: Invalid redirect_uri เกิดจาก Callback URL ไม่ตรงรายการใน client; หากค้าง SSO session บัญชีเดิมให้ logout หรือเติม prompt=login; และโค้ดตัวอย่างไม่ได้กำหนด allowlist ของ azp และ iat ไม่ได้บังคับ max token age อัตโนมัติ',
        'การทดสอบอัตโนมัติ (test/auth.test.js) ใช้ node:test + generateKeyPair("RS256") + exportJWK + SignJWT และเปิด HTTP JWKS server จำลองที่ /protocol/openid-connect/certs เพื่อตรวจ valid token, signature ปลอม, iss/aud/exp/nbf/ID token และ cache โดยไม่ต้องต่อ Cloud-IAM จริง']}],
      'PKCE ใช้คู่ code challenge/code verifier ส่วน API ตรวจ Access Token ใน Request ถัดไป',
      {question:'ในตัวอย่าง Postman ใครนำ authorization code ไปแลก Token?',answer:'Client คือ Postman เป็นผู้แลก code พร้อม code verifier ส่วน Express ทำหน้าที่ตรวจ Access Token'}),
    note('lifecycle','Access Token, Refresh Token และการ Logout',
      'Lifecycle ประกอบด้วย Issue, Validate, Renew และ Revoke โดยแต่ละขั้นเกิดกับคนละส่วนของระบบ',
      [{heading:'แยกหน้าที่ Token',table:{headers:['สิ่งที่ส่ง','ส่งไปที่ไหน','จุดประสงค์'],rows:[
        ['Credentials','Authentication Server','ยืนยันตัวตนเพื่อออก Token'],
        ['Access Token','Protected API','ร้องขอข้อมูลหรือการกระทำ'],
        ['Refresh Token','Token Endpoint ของผู้ออก','ขอ Access Token ใหม่'],
        ['Public keys','API ดึงจาก JWKS','ใช้ตรวจ Signature']
      ]}},{heading:'เมื่อหมดอายุ',paragraphs:['Client เรียก API ด้วย Access Token หมดอายุ → API ส่ง 401 → Client ส่ง Refresh Token ไปผู้ออก → ได้ Access Token ใหม่และอาจได้ Refresh Token ใหม่ → เรียก API อีกครั้ง',
        'ถ้าผู้ออกหมุน Refresh Token ให้ใช้ตัวใหม่ตาม policy การ Logout ที่ Identity Provider ไม่รับประกันว่า Access Token ที่ API ตรวจแบบ local ทุกตัวจะใช้ไม่ได้ทันที ต้องดู expiry และแนวทาง revocation ด้วย']}],
      'Renew ออก Token ใหม่ ไม่ได้แก้ exp ของ Token เดิม',
      {question:'ควรส่ง Refresh Token ไป GET /orders เพื่อขอข้อมูลหรือไม่?',answer:'ในตัวอย่างต้องใช้ Access Token เรียก API และส่ง Refresh Token ไป Token Endpoint เพื่อขอ Access Token ใหม่'}),
    note('verification-policy','ขั้นตรวจ Token และเงื่อนไข Middleware ใน Lab',
      'Middleware ตรวจทั้งรูปแบบ Header, กุญแจ, Signature และ Claims ก่อนตั้ง req.user ให้ Route ใช้งาน',
      [{heading:'ลำดับตรวจตามตัวอย่าง',steps:[
        'อ่าน Authorization header ถ้าไม่มีให้ส่ง 401 พร้อม WWW-Authenticate: Bearer',
        'ใช้ trim/split/filter แยก scheme กับ token โดยรับ Bearer แบบไม่สนตัวพิมพ์ และต้องมี token หนึ่งค่า',
        'เรียก jwtVerify ด้วย Public key resolver ที่ผูกกับ URL จาก config',
        'กำหนด algorithms เป็น RS256 ตรวจ issuer/audience และ requiredClaims sub, exp, iat',
        'ตรวจ expiry/nbf ตาม policy โดยใช้ clockTolerance 5 วินาทีในตัวอย่าง',
        'ตรวจ payload.typ เป็น Bearer ตาม Access Token ของ Keycloak แล้วจึงตั้ง req.user และ next()'
      ]},{heading:'จุดที่ต้องแยก',paragraphs:['createRemoteJWKSet เตรียม resolver โดยยังไม่ดึงกุญแจทันที การ Verify ที่ต้องใช้ key จึงทำให้เกิดการดึง JWKS เมื่อจำเป็น Library เลือก key ตาม kid และจัดการ cache/cooldown',
        'Header typ เช่น JWT กับ Payload typ เช่น Bearer เป็นคนละตำแหน่ง ตัวอย่างตรวจ Payload typ เพื่อไม่รับ ID Token แทน Access Token ตาม policy ของ Keycloak นี้ ไม่ใช่กฎว่าทุก JWT จากทุกระบบต้องมีค่าเดียวกัน',
        'Route /public ไม่ต้องใช้ Token ส่วน /me และ /orders ใช้ authenticate และตั้ง Cache-Control: no-store ตามตัวอย่าง Token ไม่ผ่านส่ง 401 พร้อม WWW-Authenticate ปัญหาการดึง keys บางกรณีส่ง 503']}],
      'req.user ต้องมาจาก Claims ที่ผ่าน Verify แล้ว และ URL ดึง keys มาจาก configuration ที่เชื่อถือได้',
      {question:'สร้าง createRemoteJWKSet แล้วแปลว่ามี HTTP request ไป Keycloak ทันทีหรือไม่?',answer:'ไม่ทันที เป็นการเตรียม resolver การ Verify ที่ต้องใช้ key จะเรียกดึงเมื่อจำเป็น'}),
    note('authorization-models','RBAC, PBAC, ABAC และ Ownership',
      'Authorization ต้องตัดสินจากนโยบาย ไม่ใช่แค่ Token ถูกต้องแล้วอนุญาตทุก Resource',
      [{heading:'โมเดลที่อยู่ในสไลด์',table:{headers:['โมเดล','พิจารณาอะไร','ตัวอย่าง'],rows:[
        ['RBAC','Role ที่กำหนดให้ผู้ใช้','admin, teacher, student'],
        ['PBAC ในสไลด์ (Permission-Based)','Permission รายการกระทำ','book:create, order:view'],
        ['ABAC','คุณลักษณะผู้ใช้ Resource และบริบท','department=Finance และเวลาในช่วงที่อนุญาต'],
        ['Ownership check','ข้อมูลเป็นของผู้เรียกหรือไม่','อ่านเฉพาะ order ของ req.user.sub']
      ]}},{heading:'ตรวจ Role ในตัวอย่าง',paragraphs:['อ่าน roles จาก req.user.realm_access?.roles แล้วใช้ some/includes เพื่อดูว่ามีอย่างน้อยหนึ่ง Role ที่ Route อนุญาตหรือไม่ ต้อง authenticate ก่อนเพื่อให้มี req.user',
        '401 ใช้กรณียังยืนยันตัวตนไม่ได้ ส่วน 403 ใช้กรณียืนยันตัวตนแล้วแต่สิทธิ์ไม่พอ การมี role ที่กว้างขึ้นยังต้องตรวจ Ownership ถ้าโจทย์ระบุ']}],
      'Authentication = ใคร · Authorization = มีสิทธิ์ทำอะไรกับ Resource ไหน',
      {question:'Token ถูกและเป็น student แต่ขอรายงานที่รับเฉพาะ admin ควรเกิดอะไร?',answer:'ถูกปฏิเสธด้วย 403 เพราะยืนยันตัวตนแล้วแต่ Role ไม่ผ่าน'})
  ],
  validation: [
    note('validation-purpose','Validation, Type Safety และความถูกต้องของข้อมูล',
      'Input Validation ตรวจค่าระหว่างรัน API ว่าตรงสัญญาและกฎธุรกิจ ก่อนนำไปใช้คำนวณหรือบันทึก',
      [{heading:'เหตุผลที่ต้องตรวจ',paragraphs:['ช่วยให้ผู้เรียกได้รับข้อความผิดพลาดที่เข้าใจได้ ป้องกันข้อมูลไม่สอดคล้องกับกฎ และลดข้อผิดพลาดที่หลุดไปถึง Prisma หรือฐานข้อมูล เช่น ชื่อว่าง อายุเป็นลบ และ Query ที่ผิดชนิด',
        'TypeScript ช่วยตรวจตอนพัฒนา แต่ type หายไปเมื่อรันจริง ส่วน Prisma Schema กับข้อจำกัดฐานข้อมูลรับผิดชอบโครงสร้างและ constraints จึงยังต้องตรวจรูปแบบและกฎ Request ที่ boundary',
        'Validation เป็นส่วนหนึ่งของการป้องกันข้อมูลอันตราย ส่วน SQL Injection ต้องใช้ parameterized queries และวิธี Query ที่ถูกต้องร่วมด้วย']}],
      'ตรวจ body/params/query ก่อน Controller หรือ Service ใช้ข้อมูล',
      {question:'ถ้าแก้ req.body.age ด้วย REST client ให้เป็นข้อความ TypeScript interface จะหยุด Request เองหรือไม่?',answer:'ไม่หยุดเอง ต้องมี runtime validation ที่ Backend'}),
    note('validation-libraries','ไลบรารีตรวจข้อมูลและลักษณะการใช้งาน',
      'สไลด์เปรียบเทียบเครื่องมือหลายตัว โดยตัวอย่างหลักของบทใช้ Zod ร่วมกับ Express และ Prisma',
      [{heading:'รู้จักตามสไลด์',table:{headers:['เครื่องมือ','ลักษณะ'],rows:[
        ['Joi','Schema-based จาก Hapi'],
        ['express-validator','Middleware ที่ใช้ validator.js และผูกกับ Express'],
        ['Yup','Schema-based พบในงานฟอร์ม Frontend'],
        ['Zod','Schema-based รองรับ runtime validation และ TypeScript inference'],
        ['Valibot','Schema validation อีกทางเลือกที่สไลด์ระบุว่ามีน้ำหนักเบา']
      ]}},{heading:'Type inference',paragraphs:['z.infer<typeof schema> สร้าง TypeScript type จาก Schema เพื่อให้คำอธิบายชนิดและกฎอยู่ที่แหล่งเดียว ลดการเขียน interface ซ้ำที่อาจไม่ตรงกัน',
        'ใน JavaScript ใช้ Schema และ parse ได้โดยไม่ต้องเขียน z.infer เพราะ z.infer เป็นส่วนของ TypeScript']}],
      'Schema ใช้ตรวจตอน runtime ส่วน inferred type ช่วยตอนพัฒนา',
      {question:'z.infer ใช้ส่ง HTTP Response หรือสร้าง TypeScript type?',answer:'ใช้สร้าง TypeScript type จาก Schema'}),
    note('primitive-types','Primitive Types ของ Zod',
      'Schema แต่ละชนิดกำหนดว่ารับค่าอะไรได้ ก่อนเพิ่มกฎความยาว ช่วงค่า หรือการแปลง',
      [{heading:'ชนิดพื้นฐานในคู่มือ',table:{headers:['Schema','ค่าที่รับ / ความหมาย'],rows:[
        ['z.string() / z.number()','ข้อความ / ตัวเลข โดย z.number() ไม่รับ NaN'],
        ['z.bigint() / z.boolean()','BigInt / true หรือ false'],
        ['z.date()','JavaScript Date object'],
        ['z.symbol()','ค่า Symbol'],
        ['z.undefined() / z.null()','รับ undefined เท่านั้น / null เท่านั้น'],
        ['z.void()','ใช้สื่อค่าคืนแบบ void โดยยอมรับ undefined'],
        ['z.any()','รับได้ทุกค่าและได้ any จึงไม่บังคับตรวจชนิดต่อใน TypeScript'],
        ['z.unknown()','รับได้ทุกค่า แต่ TypeScript ต้อง narrow ก่อนใช้'],
        ['z.never()','ไม่มีค่าที่ผ่าน Schema นี้']
      ]}},{heading:'อ่านผลให้ถูก',paragraphs:['z.number() ตรวจชนิด Number ไม่ได้แปลงข้อความ "123" เป็น 123 ให้เอง ต้องเลือก coerce/transform หากสัญญา API อนุญาต',
        'z.date() ตรวจ Date object ต่างจาก z.iso.date() ที่ตรวจข้อความวันที่รูปแบบ ISO']}],
      'ตรวจชนิดกับแปลงชนิดเป็นคนละขั้นตอน',
      {question:'ถ้าส่ง JSON {age:"18"} ไปยัง z.number() โดยไม่ coerce จะผ่านหรือไม่?',answer:'ไม่ผ่าน เพราะ "18" เป็น String'}),
    note('strings-reference','String Validators และการแปลงข้อความ',
      'ข้อความมีทั้งกฎความยาว รูปแบบ และการ normalize ก่อนนำไปใช้',
      [{heading:'ความยาวและเนื้อหา',table:{headers:['เมธอด','ความหมาย'],rows:[
        ['min(n), max(n), length(n)','ยาวอย่างน้อย / ไม่เกิน / เท่ากับ n'],
        ['regex(pattern)','ตรงรูปแบบ Regular Expression'],
        ['includes, startsWith, endsWith','มีข้อความ / ขึ้นต้น / ลงท้ายตามที่กำหนด'],
        ['trim, toLowerCase, toUpperCase','ตัดช่องว่างหัวท้าย / เปลี่ยนตัวพิมพ์เล็ก / ตัวพิมพ์ใหญ่']
      ]}},{heading:'รูปแบบที่อยู่ในคู่มือ',table:{headers:['กลุ่ม','ชื่อที่ควรรู้'],rows:[
        ['ที่อยู่และตัวระบุ','email, url, uuid, cuid, cuid2, ulid, nanoid'],
        ['เครือข่าย','IP (IPv4/IPv6), CIDR'],
        ['วันเวลา','datetime, date, time, duration แบบ ISO'],
        ['การเข้ารหัสและรูปแบบอื่น','base64, base64url, jwt, emoji']
      ]}},{heading:'ความหมายที่อาจสับสน',paragraphs:['การตรวจรูปแบบ email ไม่ได้ยืนยันว่าเจ้าของมีบัญชีนั้นจริง เช่นเดียวกับการตรวจรูปแบบ JWT ไม่ได้ Verify Signature',
        'trim แล้ว min(1) ป้องกันชื่อที่มีแต่ช่องว่าง ควรกำหนด max ให้เหมาะกับขนาดคอลัมน์ เช่น VARCHAR(100) และดูชื่อ API ให้ตรงกับ Zod version']}],
      'การตรวจรูปแบบ กับการยืนยันตัวตนหรือการมีอยู่จริงต้องแยกกัน',
      {question:'ใช้ตัวตรวจรูปแบบ JWT ผ่านแล้ว เชื่อถือ role ใน Payload ได้เลยหรือไม่?',answer:'ยังต้อง Verify Signature และ Claims ตามนโยบายก่อน'}),
    note('numbers-dates-enum','Number, Date, Literal และ Enum',
      'เลือกกฎให้ตรงกับความหมายของฟิลด์ เช่น อายุไม่ติดลบ จำนวนสินค้าเป็นจำนวนเต็ม และสถานะเป็นชุดค่าที่กำหนด',
      [{heading:'กฎตัวเลข',table:{headers:['รูปแบบ','เงื่อนไข'],rows:[
        ['gt / gte หรือ min','มากกว่า / มากกว่าหรือเท่ากับ'],
        ['lt / lte หรือ max','น้อยกว่า / น้อยกว่าหรือเท่ากับ'],
        ['int','จำนวนเต็ม'],
        ['positive / nonnegative','มากกว่า 0 / ตั้งแต่ 0 ขึ้นไป'],
        ['negative / nonpositive','น้อยกว่า 0 / ไม่เกิน 0'],
        ['multipleOf หรือ step ตาม version','เป็นพหุคูณของค่าที่กำหนด'],
        ['finite / safe ในคู่มือ','จำนวน finite / อยู่ในช่วง safe integer; ดูพฤติกรรมตาม version']
      ]}},{heading:'วันเวลาและชุดค่า',paragraphs:['Date.min/max ตรวจช่วงวันเวลา ส่วน z.literal(value) บังคับค่าเดียว เช่น true และ z.enum([...]) บังคับให้อยู่ในตัวเลือก เช่น USER หรือ ADMIN',
        'การจำกัดชุดค่าต่างจากการกำหนดค่าเริ่มต้น ฟิลด์ที่อยู่ใน enum แต่ไม่ถูกส่งมายังต้องมี optional/default หากต้องการยอมรับการละฟิลด์',
        'ราคา Decimal(10,2) ต้องพิจารณาทั้งช่วง จำนวนหลักทศนิยม และ representation ของ Request ตัวอย่าง Lab ใช้ข้อความราคาที่ตรวจรูปแบบก่อนแปลง']}],
      'positive ห้าม 0 แต่ nonnegative ยอมให้ 0',
      {question:'stock=0 ควรใช้ positive หรือ nonnegative ถ้าอนุญาตสินค้าหมด?',answer:'ใช้ nonnegative เพราะ 0 เป็นค่าที่มีความหมาย'}),
    note('coercion-pitfalls','Coercion และกรณี "false" กลายเป็น true',
      'Coercion ใช้การแปลงค่าของ JavaScript จึงต้องรู้ผลจริงก่อนเชื่อว่ารับค่าตามสัญญา',
      [{heading:'ฟังก์ชันที่อยู่เบื้องหลัง',table:{headers:['Zod','การแปลง'],rows:[
        ['z.coerce.string()','String(input)'],
        ['z.coerce.number()','Number(input)'],
        ['z.coerce.boolean()','Boolean(input)'],
        ['z.coerce.bigint()','BigInt(input)'],
        ['z.coerce.date()','new Date(input)']
      ]}},{heading:'หลุมพรางและแพทเทิร์นใน common-schema.js ของอาจารย์',paragraphs:['Boolean("false") ได้ true เพราะเป็นข้อความที่ไม่ว่าง ถ้า Query อนุญาตเฉพาะ "true"/"false" ให้ใช้ enum แล้ว transform แบบชัดเจนตามไฟล์ตัวอย่าง',
        'Number("") ได้ 0 ถ้าไม่ต้องการรับข้อความว่างเป็นเลขศูนย์ ควรตรวจก่อนแปลง เช่น positiveQueryInteger ที่ใช้ z.string().regex(/^[1-9]\\d*$/).transform(Number).pipe(z.number().int().min(min).max(max)) แทน z.coerce.number()',
        'ID BigInt ที่รับเป็น Number ต้องไม่เกิน Number.MAX_SAFE_INTEGER ส่วน String ต้องตรวจรูปแบบแล้ว transform(BigInt) พร้อม refine <= MAX_BIGINT; ส่วน priceSchema ใช้ regex ทศนิยมไม่เกิน 2 ตำแหน่ง, dateSchema ใช้ z.iso.date() + refine ช่วงปี + แปลงเป็น Date, capitalText ใช้ /^[A-Z]{3}$/ และ website ใช้ .pipe(z.url({ protocol: /^https?$/ })) เพื่อกัน protocol อันตราย']}],
      'coerce ช่วยแปลง แต่ไม่ได้กำหนด business policy ให้เอง',
      {question:'Query ?isActive=false ผ่าน z.coerce.boolean() จะได้อะไร?',answer:'ได้ true เพราะ "false" เป็น String ที่ไม่ว่าง ควรใช้กฎแปลงที่อ่านค่าข้อความจริง'},
      "const booleanQuery = z.enum(['true', 'false'])\n  .transform(value => value === 'true');"),
    note('defaults','optional, nullable, nullish, default และ catch',
      'ค่าที่หายไป ค่า null ค่าเริ่มต้น และค่าสำรองเมื่อ validation ผิด มีความหมายต่างกัน',
      [{heading:'ตารางเปรียบเทียบ',table:{headers:['Modifier','เมื่อใดผ่าน / ทำงาน'],rows:[
        ['optional()','รับ undefined หรือละฟิลด์ได้; null ยังต้องมี nullable'],
        ['nullable()','รับ null ได้; undefined ยังต้องมี optional'],
        ['nullish()','รับทั้ง null และ undefined'],
        ['default(value)','ใส่ค่าเริ่มต้นเมื่อ Input เป็น undefined ตามพฤติกรรม version'],
        ['catch(value)','ให้ค่าสำรองเมื่อ parse ไม่ผ่าน แทนผล error ของ validation']
      ]}},{heading:'เชื่อมกับ Prisma',paragraphs:['String? ใน Prisma สื่อว่าค่าข้อมูลเป็น String หรือ null ได้ แต่ API จะยอมให้ไม่ส่งฟิลด์หรือส่ง null ต้องกำหนดใน Input Schema ให้ตรงกับ operation นั้น',
        'Update ต้องแยกไม่ได้ส่งฟิลด์ซึ่งมักสื่อว่าไม่แก้ ออกจากส่ง null ซึ่งอาจสื่อว่าต้องการล้างค่า การใส่ default ใน update ต้องระวังว่าจะเปลี่ยนข้อมูลที่ผู้ใช้ไม่ได้ตั้งใจแก้']}],
      'default ใช้กับ undefined ส่วน catch ใช้เมื่อ parse ล้มเหลว',
      {question:'website nullable แต่ไม่ optional รับ object ที่ไม่มี website ได้หรือไม่?',answer:'ถ้า Schema ฐานรับ String อย่างเดียวแล้วเติม nullable จะยังไม่รับ undefined ต้องเพิ่ม optional หรือใช้ nullish ตามสัญญา'}),
    note('object-composition','Object Schema, Unknown Keys และการใช้ Schema ซ้ำ',
      'Object Schema ตรวจทั้งรายชื่อฟิลด์และค่าภายใน พร้อมนำ Schema เดิมไปสร้างรูปแบบ Create/Update ได้',
      [{heading:'Unknown keys',table:{headers:['นโยบาย','ความหมาย'],rows:[
        ['z.object / strip (ค่าเริ่มต้นตามตัวอย่าง)','ตัด key ที่ไม่ประกาศออกจาก parsed output'],
        ['z.strictObject / strict แบบเดิม','Input ที่มี key ไม่ประกาศไม่ผ่าน validation'],
        ['z.looseObject / passthrough แบบเดิม','คง unknown keys ให้ผ่านไป'],
        ['catchall(schema)','ตรวจค่าของ unknown keys ด้วย Schema ที่กำหนด']
      ]}},{heading:'การประกอบและเลือกฟิลด์',table:{headers:['เมธอดในคู่มือ','ความหมาย'],rows:[
        ['partial() / partial({key:true})','ทำทุกฟิลด์ / ฟิลด์ที่เลือกให้ optional'],
        ['required()','ทำฟิลด์ที่ optional ให้ required'],
        ['pick / omit','เลือกฟิลด์ / ตัดฟิลด์จาก Schema'],
        ['extend / merge แบบในคู่มือ','เพิ่มหรือรวม shape ต้องตรวจความขัดแย้งและ version'],
        ['keyof()','สร้าง enum ของชื่อ key'],
        ['deepPartial แบบ method ในคู่มือ','เป็น API เก่า ต้องอ่านหมายเหตุ version']
      ]}},{heading:'ทำไม Update ว่างยังต้องตรวจ',paragraphs:['partial อนุญาตให้ละทุกฟิลด์ จึงทำให้ {} ผ่านได้ หากต้องการการแก้ไขอย่างน้อยหนึ่งค่า ให้ refine ว่ามีค่าไม่ใช่ undefined อย่างน้อยหนึ่งฟิลด์',
        'Unknown keys ที่ถูกปล่อยผ่านแล้วส่งเข้า ORM อาจกลายเป็น mass assignment จึงต้องเลือกนโยบายรับฟิลด์ให้ชัด โดยเฉพาะฟิลด์อย่าง role หรือ isAdmin']}],
      'partial ทำให้ไม่บังคับฟิลด์ แต่ไม่ได้บอกว่าต้องมีฟิลด์อย่างน้อยหนึ่งตัว',
      {question:'Schema สร้างสินค้าที่ partial แล้วจะปฏิเสธ {} เองหรือไม่?',answer:'ไม่ปฏิเสธเพียงเพราะ partial ต้องเพิ่มกฎ non-empty update หากโจทย์ต้องการ'}),
    note('collections','Array, Tuple, Record, Map และ Set',
      'โครงสร้างข้อมูลแต่ละแบบต่างกันทั้งจำนวนสมาชิก ชื่อ key ลำดับ และชนิดที่ตรวจ',
      [{heading:'ชนิด Collection',table:{headers:['Schema','ความหมาย'],rows:[
        ['z.array(schema) / schema.array()','รายการสมาชิกที่ตรวจด้วย Schema เดียวกัน'],
        ['min/max/length/nonempty ของ array','จำนวนสมาชิกอย่างน้อย/ไม่เกิน/เท่ากับ/ห้ามว่าง'],
        ['z.tuple([s1,s2])','ลำดับและจำนวนสมาชิกตายตัว เช่น [number,string]'],
        ['z.record(keySchema,valueSchema)','Object ที่ key ไม่ได้แจกแจงตายตัว'],
        ['z.map(keySchema,valueSchema)','JavaScript Map'],
        ['z.set(valueSchema)','JavaScript Set; ตรวจจำนวนด้วย min/max/size ตาม version']
      ]}},{heading:'ชนิด JavaScript กับ JSON',paragraphs:['JSON Body มี Object และ Array ได้ แต่ Map, Set, Date และ BigInt ไม่ได้ถูกส่งเป็น object ชนิด JavaScript เหล่านั้นโดยตรง ต้องเลือก representation และแปลงค่าตามสัญญา',
        'nonempty ปฏิเสธ array ว่าง แต่ชนิด TypeScript ที่ infer ต่างกันตาม version ของ Zod ไม่ควรจำว่าทุก version ให้ tuple แบบมีสมาชิกตัวแรกเสมอ']}],
      'Array ตรวจสมาชิกแบบเดียวกัน Tuple ตรวจแต่ละตำแหน่งตามที่ประกาศ',
      {question:'ต้องรับพิกัดสองค่าเป็น Number ทั้งคู่และมีจำนวนแน่นอน ใช้อะไรอธิบายได้ตรง?',answer:'ใช้ tuple ของ Number สองตำแหน่ง หรือ Array ที่ตรวจความยาว 2 ตามสัญญา'}),
    note('unions','Union, Intersection และ Discriminated Union',
      'ใช้เมื่อข้อมูลมีทางเลือกของรูปแบบ หรือจำเป็นต้องผ่านกฎมากกว่าหนึ่ง Schema',
      [{heading:'เปรียบเทียบ',table:{headers:['Schema','ความหมาย'],rows:[
        ['union([A,B]) หรือ A.or(B)','ผ่าน A หรือ B อย่างน้อยหนึ่งแบบ'],
        ['intersection(A,B) หรือ A.and(B)','ต้องผ่านเงื่อนไขของทั้ง A และ B โดยผลต้องรวมกันได้'],
        ['discriminatedUnion(key,...)','Object หลายแบบที่เลือกชนิดจากค่าของ key เช่น type']
      ]}},{heading:'เลือกใช้จากสถานการณ์',paragraphs:['ID ที่ API อนุญาตทั้ง String ของตัวเลขกับ Number ในช่วงปลอดภัย ใช้ union ตรวจแต่ละทางก่อน transform เป็น BigInt',
        'ฟอร์ม Login แบบ email และ phone ที่มีฟิลด์ type แยก ใช้ discriminated union เพื่อเลือก Schema ที่ตรงกับชนิดข้อมูล ช่วยให้จัดการ error ได้ตรงทางเลือก']}],
      'Union คือทางเลือก ส่วน Intersection คือกฎทั้งสองร่วมกัน',
      {question:'Object มี type=email หรือ type=phone และต้องการคนละฟิลด์ ควรนึกถึง Schema ใด?',answer:'discriminatedUnion ที่ใช้ type เป็นตัวแยกทางเลือก'}),
    note('custom-async','refine, superRefine, transform, pipe และ Async',
      'Custom validation ตรวจเงื่อนไขที่ Schema พื้นฐานอธิบายไม่ได้ ส่วน transformation เปลี่ยนค่าที่ส่งต่อ',
      [{heading:'หน้าที่ของแต่ละคำ',table:{headers:['API','หน้าที่'],rows:[
        ['refine','กฎผ่าน/ไม่ผ่านจาก predicate เช่น end หลัง start'],
        ['superRefine ในคู่มือ','เพิ่ม issues หลายจุดและกำหนด path/code ได้'],
        ['transform','เปลี่ยนค่าเมื่อผ่านขั้นที่มาก่อน เช่น String เป็น Array'],
        ['pipe','ส่งผลจากขั้นก่อนเข้า Schema ถัดไป'],
        ['preprocess','ปรับค่าก่อนตรวจด้วย Schema หลัก'],
        ['parseAsync / safeParseAsync','ใช้เมื่อมี async refinement หรือ async transform']
      ]}},{heading:'ตัวอย่างที่ต้องอ่านผลเป็น',paragraphs:['safeParse สำหรับ validation failure คืน result ที่แยก success กับ error แต่ถ้ามี async logic ต้องใช้ safeParseAsync การเขียนฟังก์ชัน transform/refine ที่ throw Error ของตัวเองยังทำให้เกิด Error นอกผล validation ได้',
        'เมื่อมี transform ฝั่ง Input และ Output อาจเป็นคนละชนิด จึงควรส่ง result.data ต่อและแยก raw Request ออกจากค่าที่เชื่อถือได้']}],
      'refine ตรวจเงื่อนไข transform เปลี่ยนค่า pipe ตรวจต่อ และ async ต้องใช้ parse แบบ async',
      {question:'Schema มี refine(async ...) แล้วใช้ safeParse แบบ synchronous ได้หรือไม่?',answer:'ต้องใช้ await safeParseAsync เพื่อรองรับการตรวจแบบ async'}),
    note('validation-contract','Error Contract, Middleware และนโยบายใน Lab',
      'นโยบาย Validation ทำให้ทุก Endpoint ตอบข้อผิดพลาดสม่ำเสมอและเข้าใจได้',
      [{heading:'Status ที่อยู่ในสไลด์',table:{headers:['Status','กรณี'],rows:[
        ['400','Malformed JSON; หรือ schema failure หาก API ประกาศใช้ 400'],
        ['413','Body ใหญ่กว่าขอบเขตที่กำหนด'],
        ['415','Content-Type ไม่รองรับ'],
        ['422','JSON อ่านได้ แต่ไม่ผ่าน Input Contract ตาม policy ตัวอย่างสไลด์'],
        ['409','ขัดกับข้อมูลที่บันทึกไว้ เช่น SKU ซ้ำ'],
        ['404','Resource เป้าหมายไม่มี'],
        ['500','ข้อผิดพลาดไม่คาดคิด โดยไม่เปิดเผยรายละเอียดภายใน']
      ]}},{heading:'Middleware แบบหนึ่งจุด, requireJson และนโยบาย Error Handler',paragraphs:['สร้าง Object Schema ของ body/params/query → safeParseAsync → ถ้าไม่ผ่านส่ง issues ที่มี path/field, message → ถ้าผ่านเก็บ res.locals.input แล้ว next → Controller ใช้ค่าที่ผ่านแล้ว ส่วน Content-Type ตรวจด้วย requireJson: if (!req.is("application/json")) return res.status(415)...',
        'นโยบาย Input ตามสไลด์: ปฏิเสธ unknown keys ใน write endpoints, บังคับ JSON number สำหรับฟิลด์ตัวเลขใน body, trim ก่อนเช็คความยาว, กำหนดชุดอักขระและตัวพิมพ์เล็ก/ใหญ่ของ SKU (restricted SKU alphabet & case policy) และตั้ง upper bounds ให้ strings, arrays และ pagination',
        'ตัวอย่างไฟล์ Lab/Starter กำหนด BigInt ID เป็นบวกอยู่ในช่วง 64-bit, price เป็นข้อความทศนิยมไม่ติดลบไม่เกินสองตำแหน่ง, วันที่ต้องอยู่ในช่วงปีที่กำหนด และ PATCH ต้องไม่ว่าง ส่วน error-handler.js ของ Starter ใช้ Error.stackTraceLimit, ตัดข้อความ Prisma เหลือบรรทัดสุดท้ายด้วย trim().split("\\n").pop().trim() และ map P2003 เป็น 409 RELATION_CONFLICT (ต่างจากชุดจำลองบนเว็บที่ใช้ 400)',
        'Lab product query กำหนดให้ส่ง minPrice กับ maxPrice คู่กัน ถ้าค่าน้อย/มากกลับด้านจะสลับให้ ส่วนค่า default page/limit แตกต่างกันในแต่ละชุด (prisma-example ใช้ limit=20 ขั้นต่ำ 4, Starter ใช้ limit=10 สูงสุด 50, ชุดจำลองบนเว็บใช้ limit=5) ต้องยึดสัญญาของโจทย์ที่กำลังทำ']}],
      'แยก policy ในสไลด์ Lab และข้อสอบ อย่านำค่า default ของชุดหนึ่งไปใช้แทนอีกชุดโดยไม่อ่านโจทย์',
      {question:'ทำไม Validation Error จึงอาจเป็น 400 ใน Lab แต่เป็น 422 ในสไลด์?',answer:'เป็นนโยบาย API ที่ต่างกัน สไลด์ระบุว่า 400 สำหรับ schema failure ใช้ได้หากประกาศไว้ ต้องทำตาม contract ของชุดงาน'}),
    note('metadata-version','Metadata และจุดต่างของ Zod Version ในคู่มือ',
      'คู่มือ Built-in รวบรวม API หลายรูปแบบ บางชื่อเป็นของ version เก่า จึงควรจำแนวคิดและตรวจ syntax ให้ตรงชุด Lab',
      [{heading:'Metadata และชนิดเพิ่มเติม',table:{headers:['API ในคู่มือ','แนวคิด'],rows:[
        ['readonly()','ผล parse ถูก freeze แบบตื้นและให้ Readonly type'],
        ['brand<...>()','ระบุ TypeScript branded type เพื่อแยกค่าที่โครงสร้างคล้ายกัน'],
        ['describe(...)','แนบคำอธิบายกับ Schema'],
        ['lazy(()=>schema)','นิยาม Schema ที่อ้างตัวเองหรืออ้างกันแบบวน']
      ]}},{heading:'รูปแบบที่ต้องสังเกต',paragraphs:['ไฟล์ Lab ใช้ Zod 4 โดยมี z.strictObject และ z.iso.date ส่วนคู่มือมีชื่อเก่า เช่น .strict(), .passthrough(), z.nativeEnum() และ .deepPartial() แบบ method',
        'ใน Zod 4 ให้รู้จัก z.enum สำหรับ enum-like object และฟังก์ชัน format ระดับบน เช่น z.email(), z.ipv4(), z.iso.date() โดย .ip() แบบเดิมถูกถอดออก ความสามารถ deep partial ที่เพิ่มภายหลังเป็น z.deepPartial(schema) ในรุ่น 4.5+ ไม่ใช่ .deepPartial() แบบเดิม',
        'nonempty ของ array ใน Zod 4 ไม่ทำให้ inferred type เป็น [T,...T[]] ตามคำอธิบายเก่าทุกกรณี และคำว่า .strict โยน Error ต้องแยกตามว่าใช้ parse หรือ safeParse ด้วย']}],
      'สำหรับสอบให้จำความหมาย ส่วน syntax ต้องดู Zod version ของโค้ดในข้อสอบ',
      {question:'ทำไมอ่านคู่มือแล้วพบ .deepPartial แต่ใช้กับ Schema ใน Lab ไม่ได้?',answer:'คู่มือมี API แบบ method เก่ารวมอยู่ ต้องตรวจ version และรูปแบบ API ที่รองรับ เช่น z.deepPartial(schema) ในรุ่นใหม่ที่มีฟังก์ชันนี้'})
  ],
  filtering: [
    note('operators-reference','Filtering Operators ที่ต้องจำ',
      'ตัวกรองมีผลต่อว่า record ใดถูกเลือก โดยหลายฟิลด์ใน where ใช้ AND ตามตัวอย่าง',
      [{heading:'ตารางความหมาย',table:{headers:['Operator','ความหมาย','ตัวอย่างสถานการณ์'],rows:[
        ['equals','ค่าเท่ากัน','role เท่ากับ ADMIN'],
        ['contains','มีข้อความย่อย','ชื่อมี phone'],
        ['startsWith / endsWith','ขึ้นต้น / ลงท้าย','email ลงท้ายโดเมนที่กำหนด'],
        ['gt / gte','มากกว่า / มากกว่าหรือเท่ากับ','ราคามากกว่า 100 / ตั้งแต่ 100'],
        ['lt / lte','น้อยกว่า / น้อยกว่าหรือเท่ากับ','ราคาน้อยกว่า 500 / ไม่เกิน 500'],
        ['in / notIn','อยู่ในชุดค่า / ไม่อยู่ในชุดค่าที่กำหนด','สีเป็น Black หรือ White · id: { notIn: [1, 2, 3] }']
      ]}},{heading:'อ่านเงื่อนไขผสม',paragraphs:['OR ระบุทางเลือกที่ผ่านอย่างน้อยหนึ่งเงื่อนไข NOT ตัดเงื่อนไขนั้นออก เช่น (ADMIN หรือ EDITOR) และ email ไม่ลงท้ายโดเมนที่กำหนด',
        'ตัวกรองต้องประกอบจากค่าที่ validate แล้ว ตัวอย่างจะส่ง minPrice/maxPrice เข้า gte/lte หลังตรวจรูปแบบและนโยบายช่วงราคา']}],
      'gte/lte รวมขอบเขต ส่วน gt/lt ไม่รวม',
      {question:'ราคาเท่ากับ 100 จะผ่าน gt:100 หรือ gte:100?',answer:'ผ่าน gte:100 แต่ไม่ผ่าน gt:100'}),
    note('sorting','Sorting และ orderBy',
      'Sorting จัดลำดับผลลัพธ์ ส่วน Filtering ตัดสินว่าจะมี record ใดอยู่ในผลลัพธ์',
      [{heading:'แยกหน้าที่',table:{headers:['คำสั่ง','ผลต่อรายการ'],rows:[
        ['where','เลือกเฉพาะแถวที่ตรงเงื่อนไข'],
        ['orderBy: {id:"asc"}','เรียงจากน้อยไปมากตาม id'],
        ['orderBy: {price:"desc"}','เรียงราคาจากมากไปน้อย'],
        ['select / include','กำหนดรูปร่างและข้อมูลสัมพันธ์ที่จะโหลด'],
        ['skip / take','เลือกช่วงของผลลัพธ์หลังพิจารณาลำดับ']
      ]}},{heading:'ลำดับที่คาดเดาได้',paragraphs:['แบ่งหน้าควรเรียงด้วยคีย์ที่กำหนดลำดับชัด เช่น id ที่ไม่ซ้ำ หากเรียงด้วยฟิลด์ที่ซ้ำกันอาจต้องมี tie-breaker ตามการออกแบบ',
        'แม้มีลำดับแน่นอน การเพิ่มหรือลบข้อมูลระหว่างสอง Request อาจทำให้ผล Offset เปลี่ยน การกำหนด orderBy ไม่ได้หยุดข้อมูลจากการเปลี่ยนแปลง']}],
      'where เลือกแถว orderBy เรียงแถว select เลือกฟิลด์',
      {question:'orderBy เปลี่ยน total จำนวนสินค้าที่ตรงเงื่อนไขหรือไม่?',answer:'การเรียงอย่างเดียวไม่เปลี่ยนจำนวน record ที่ตรง where'}),
    note('offset-cursor','Offset กับ Cursor Pagination',
      'สไลด์ระบุสองวิธีแบ่งหน้า โดยอธิบาย Offset ละเอียดผ่าน skip/take และกล่าวถึง cursor/take สำหรับอีกแนวทาง',
      [{heading:'เปรียบเทียบแนวคิด',table:{headers:['วิธี','ตำแหน่งเริ่มอ่าน','เหมาะกับแนวทางใด'],rows:[
        ['Offset','ข้ามจำนวน record ที่คำนวณจากหน้า','ข้ามไป page ที่ผู้ใช้เลือก'],
        ['Cursor','เริ่มต่อจากตำแหน่ง record ที่ระบุ','อ่านต่อจากจุดเดิมทีละช่วง']
      ]}},{heading:'สูตรกับตัวแทนค่า',paragraphs:['Offset ใช้ skip=(page−1)×limit และ take=limit เช่น page=2 limit=10 ข้าม 10 แถวแล้วเอาอีก 10',
        'Cursor อ้างตำแหน่ง record เช่น unique ID และมักข้าม cursor record เพื่อไม่แสดงซ้ำ ต้องประกอบการเรียงและ cursor ให้สอดคล้องกันตามโจทย์ สไลด์ชุดนี้ไม่ได้กำหนด implementation cursor ของข้อสอบ']}],
      'Offset จำจำนวนที่ข้าม Cursor จำตำแหน่งที่อ่านต่อ',
      {question:'skip=3 take=4 ถ้านับลำดับเริ่มที่ 1 จะได้รายการลำดับใด?',answer:'ข้าม 1–3 แล้วได้รายการลำดับ 4–7'}),
    note('query-shape','Relations, DTO และ total หลังกรอง',
      'Query หนึ่งครั้งมีทั้งเงื่อนไขเลือกข้อมูล รูปแบบข้อมูลที่ต้องโหลด และ Metadata สำหรับ Pagination',
      [{heading:'select และ include',paragraphs:['include โหลดข้อมูลที่สัมพันธ์กัน เช่น Product พร้อม Brand ส่วน select เลือก scalar fields และอาจเลือก field ของ relation แบบ nested ได้',
        'การเลือกฟิลด์ช่วยลดขนาด Response ทำให้รูปแบบชัดและลดโอกาสส่งข้อมูลภายในที่ผู้เรียกไม่ควรได้รับ แต่ยังต้อง map ให้ตรง DTO ของ API เช่น เปลี่ยน brand object ให้เหลือชื่อ',
        'total คือจำนวน record ที่ตรง where ทุกหน้า ส่วน data.length คือจำนวน record ของหน้าปัจจุบัน จึงไม่ควรใช้ data.length แทน total']}],
      'ใช้ where เดียวกันใน findMany และ count แล้วค่อยคำนวณ totalPages',
      {question:'ค้นหาพบ 23 สินค้า แต่ page แรกดึง 10 รายการ total ควรเป็น 10 หรือ 23?',answer:'23 เพราะ total นับผลที่ตรงเงื่อนไขทั้งหมด ส่วน data.length ของหน้านี้เป็น 10'})
  ]
};
