# ใบงานข้อสอบปฏิบัติการจำลอง: INT161 Basic Backend Development

## ระบบบริการข้อมูลสินค้าและแบรนด์ (Products & Brands Service)

**สอบจำลองปลายภาค — Prisma / Input Validation / Exception Handler**

ชุดนี้ออกแบบตามหัวข้อไฟนอลที่อาจารย์ประกาศ และใช้รูปแบบใบงานมิดเทอมเป็นต้นแบบ เป็นโจทย์ฝึก ไม่ใช่ข้อสอบจริง ชื่อระบบ Endpoint และคะแนนย่อยเป็นข้อกำหนดของชุดจำลองนี้เท่านั้น

## 1. รายละเอียดทั่วไป (Exam Overview)

| รายการ | รายละเอียด |
| --- | --- |
| รายวิชา | INT161 Basic Backend Development |
| สถานการณ์ | พัฒนา REST API จัดการสินค้าและแบรนด์สำหรับร้านอุปกรณ์อิเล็กทรอนิกส์ |
| จำนวนข้อ | 6 ข้อ คะแนนฝึกรวม 100 คะแนน |
| หัวข้อที่ประเมิน | Prisma Pagination, Data Filtering, Relations, Input Validation, Exception Handler |
| สิ่งที่มีให้ | Project Template ที่เว้น YOUR CODE HERE, Prisma Schema/Config, Database Seed และตัวตรวจ |
| ไฟล์ที่ต้องพัฒนา | 8 ไฟล์ตามตารางโครงสร้าง Project ในส่วนที่ 3 |
| เวลาปฏิบัติ | ประกาศล่าสุดยังไม่ระบุ ชุดนี้จึงไม่กำหนดเวลาแทนอาจารย์ |

### คำชี้แจง

1. อ่านโครงสร้างข้อมูลและมาตรฐาน Response ให้ครบก่อนเริ่มทำ
2. พัฒนาฟังก์ชันที่เว้นไว้ใน Template ให้ตรงชื่อ export และข้อกำหนดของแต่ละข้อ
3. ข้อมูลต้องถูกอ่านและแก้ไขผ่าน Prisma ห้ามตอบด้วยข้อมูลที่เขียนตายตัวเพื่อให้ผ่านตัวตรวจ
4. ตรวจ Input ก่อนดำเนินการกับข้อมูล และส่ง Error ไปยัง Exception Handler กลาง
5. Endpoint ที่สำเร็จต้องตอบ Status และ JSON ตามที่กำหนด ทุกกรณีไม่ต้องมี timestamp
6. การเพิ่ม แก้ไข และลบต้องเปลี่ยนข้อมูลจริง Input ที่ไม่ผ่าน Validation ต้องไม่ทำให้ข้อมูลเดิมเปลี่ยน
7. เติม Route, Middleware, Service, Repository และ DTO ตามโจทย์ โดยไม่เปลี่ยนชื่อ Model, Seed, สัญญา API หรือตัวตรวจเพื่อให้ได้คะแนน

## 2. โครงสร้างฐานข้อมูล (Database Schema)

### 2.1 ตาราง brands — ข้อมูลแบรนด์

| ฟิลด์ | ชนิดข้อมูล | ข้อกำหนด |
| --- | --- | --- |
| id | Int | Primary key, Auto increment |
| name | String(100) | ชื่อแบรนด์ |
| country | String(100) | ประเทศของแบรนด์ |

### 2.2 ตาราง products — ข้อมูลสินค้า

| ฟิลด์ | ชนิดข้อมูล | ข้อกำหนด |
| --- | --- | --- |
| id | Int | Primary key, Auto increment |
| sku | String(50) | Unique |
| name | String(100) | ชื่อสินค้า |
| brandId | Int | Foreign key อ้างถึง brands.id |
| price | Decimal(10,2) | ราคาสินค้า |
| stock | Int | จำนวนคงเหลือ ค่าเริ่มต้น 0 |
| color | String(30) | สีสินค้า |

ความสัมพันธ์: หนึ่งแบรนด์มีสินค้าหลายรายการ (Brand 1:N Product) ชื่อ Prisma Model คือ brands และ products ชื่อ Relation จาก Product ไป Brand คือ brand

### 2.3 ข้อมูลเริ่มต้นสำหรับตรวจ

| id | ชื่อแบรนด์ | country | จำนวนสินค้า |
| --- | --- | --- | --- |
| 1 | Alpha | TH | 4 |
| 2 | Beta | JP | 4 |
| 3 | No Products | TH | 0 |

| id | sku | name | brandId | price | stock | color |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | LAB-001 | Alpha Phone A | 1 | 100 | 0 | Black |
| 2 | LAB-002 | Alpha Phone B | 1 | 200 | 10 | White |
| 3 | LAB-003 | Alpha Tablet | 1 | 300 | 10 | Black |
| 4 | LAB-004 | Alpha Phone C | 1 | 400 | 10 | White |
| 5 | LAB-005 | Beta Phone A | 2 | 500 | 10 | Black |
| 6 | LAB-006 | Beta Tablet | 2 | 600 | 10 | White |
| 7 | LAB-007 | Beta Phone B | 2 | 700 | 10 | Black |
| 8 | LAB-008 | Beta Phone C | 2 | 800 | 10 | White |

ID ของสินค้าที่เพิ่มใหม่ให้ฐานข้อมูลสร้าง ไม่กำหนดว่าต้องต่อจากเลขใด และไม่จำเป็นต้องเรียงติดกันหลังการลบหรือทดสอบซ้ำ

## 3. โครงสร้าง Project และไฟล์ที่ต้องพัฒนา (Project Structure)

Template มีโครงให้เติมและแก้ไขตามบทบาทของแต่ละไฟล์ คล้ายรูปแบบมิดเทอม โดยใช้ Prisma แทน Repository ที่เขียน SQL และเพิ่ม Zod Validation ตามหัวข้อไฟนอล

| ไฟล์ | สถานะและหน้าที่ |
| --- | --- |
| src/app.js | ให้พัฒนา: ประกอบ Express, mount Router และติดตั้ง Exception Handler ตามลำดับ |
| src/routes/route.js | ให้พัฒนา: เชื่อม Method/Path → Zod Middleware → Service → HTTP Status/Response |
| src/schemas/product-schema.js | ให้พัฒนา: กำหนด Zod Schema สำหรับ Params, Query, Create และ Update |
| src/middlewares/validation-middleware.js | ให้พัฒนา: ตรวจ safeParse และส่ง parsed data ให้ Route ใช้งาน |
| src/services/service.js | ให้พัฒนา: รวม Filter, กฎธุรกิจ, Pagination และการแปลง DTO |
| src/repositories/repository.js | ให้พัฒนา: ติดต่อฐานข้อมูลด้วย Prisma: where, count, skip/take และ Relations |
| src/mappers/entity-dto-mapper.js | ให้พัฒนา: แปลง Prisma row เป็น Product DTO และแปลง Decimal เป็น number |
| src/middlewares/error-handler.js | ให้พัฒนา: AppError และ Global Exception Handler สำหรับ Zod/Prisma/JSON |
| src/configs/db-config.js | เตรียม Prisma Client และ Driver Adapter ให้แล้ว |
| prisma/schema.prisma / prisma.config.ts | กำหนด Model, Relation และ Config ให้แล้ว |
| data/seed.json / scripts/seed.mjs | ข้อมูลเริ่มต้นและคำสั่ง Seed ให้แล้ว |
| package.json / compose.yaml | Dependencies, Scripts และ MySQL สำหรับรันบนเครื่อง |

Base path ของ API: /api/final/products

### 3.1 งานเตรียมระบบก่อนทำข้อ 1 (Application Setup)

1. ประกอบ Express Application ใน src/app.js ให้รับ JSON ได้
2. ติดตั้ง productRouter ที่ Path /api/final/products แล้วติดตั้ง errorHandler หลัง Router
3. เติม Router ตาม Method และ Path ที่กำหนด โดยตรวจ Input ก่อนเรียก Service และตอบ HTTP Status/Envelope ตามข้อกำหนด
4. เติม Service, Repository, Mapper และ Middleware โดยคงชื่อฟังก์ชัน Export ให้ตรง Template
5. รับ Error จาก Route/Service ไปจัดการที่ errorHandler กลาง การรัน Server ได้อย่างเดียวยังไม่ถือว่าพัฒนาข้อสอบสำเร็จ

GET /api/final/brands เป็น Endpoint ตรวจการเชื่อมต่อที่ทำไว้ให้ ไม่คิดคะแนน ไม่ต้องสร้าง Endpoint ระบุตัวตนหรือ JWT เพิ่มในชุดปฏิบัตินี้

ชุดฝึกใช้โฟลเดอร์ routes / services / repositories / mappers / middlewares แบบที่ฝึกในมิดเทอม โดยชื่อโฟลเดอร์และ Path ในชุดนี้เป็นข้อกำหนดจำลอง ไม่ได้ยืนยันว่าไฟนอลจริงจะใช้ชื่อเดียวกัน

Template ชุดฝึกใช้ Prisma 7 + adapter-mariadb เชื่อม MySQL และ MySQL2 สำหรับ Seed ในวันสอบจริงให้ใช้ Version, Adapter และโครงสร้าง Import ตาม Template ที่อาจารย์แจก

### 3.2 สิ่งที่ต้องทำทันทีเมื่อเปิด Starter Project ในห้องสอบ (Checklist & จุดระวัง)

เมื่อได้รับ Starter Project จริงในห้องสอบ (รูปแบบ `final-exam-for-<รหัสนักศึกษา>`) ให้เช็คและลงมือทำตามลำดับนี้ก่อนเริ่มเขียน Endpoint:

1. **ตั้งค่า `.env` ให้ครบทั้ง 2 ชุด**: เติมทั้ง `DATABASE_URL="mysql://user:pass@host:3306/dbname"` (สำหรับ Prisma CLI) และ `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (เพราะ `src/configs/prisma-client.js` ตั้งค่า fallback เป็น placeholder `your-db-host` / `db-user-name`)
2. **Pull Schema และ Generate Client ด้วย `prisma7.config.ts`**: ไฟล์ `prisma/schema.prisma` ใน Starter ยังไม่มี model ให้รัน:
   ```bash
   npx prisma db pull --config=prisma7.config.ts
   npx prisma generate --config=prisma7.config.ts
   ```
3. **เชื่อม Route และ `errorHandler` ใน `src/app-for-<รหัสนักศึกษา>.js`**: เปลี่ยน `STUDENT_ID` เป็นรหัสจริง, mount Router ด้วย `app.use(...)` และ **อย่าลืม `import` พร้อมวาง `app.use(errorHandler)` หลัง Router** (ไฟล์ Starter ใส่ `app.set("json replacer", ...)` สำหรับ `BigInt` มาให้แล้ว)
4. **ตรวจบั๊กและกับดักใน Starter Project**:
   - **`src/routes/api-response.js`**: บรรทัด `hasNextPage: page >= totalPages` **เงื่อนไขกลับด้าน** ต้องแก้เป็น `page < totalPages` และระวังชื่อฟิลด์ `size` ใน `paginate()` กับ `limit` ใน `common-schema.js` ให้ตรงกับโจทย์
   - **`src/schemas/sample-zod-schema.js`**: `productQuerySchema` ยังไม่ได้ spread `...paginationFields` ถ้าใช้ `z.strictObject` กับ Route ที่มีแบ่งหน้าต้องใส่เพิ่ม ไม่งั้น `?page=1&limit=10` จะติด `400`
   - **`src/middlewares/error-handler.js`**: ดัก `P2002` (`409`), `P2003` (`409`), `P2025` (`404`) และ `AppError` ไว้แล้ว แต่ยังไม่ได้ดัก Malformed JSON (`err.type === 'entity.parse.failed'` → `400`)
   - **`src/middlewares/validate.js`**: มี `validate({ params, query, body })` (เก็บผลที่ `res.locals.input`, คืน `400` รูปแบบ `errors: [{ field, message }]`) และ `requireJson` (`415`) พร้อมใช้งานแล้ว

## 4. มาตรฐาน API และ Response Envelope

### 4.1 ข้อมูลสินค้า (Product DTO)

ทุก Endpoint ที่คืนสินค้าต้องใช้ DTO ดังนี้: id, sku, name, price, stock, color และ brand:{id,name} โดย brand ส่งเฉพาะ id/name ไม่ส่ง country และ price ต้องเป็น JSON number

```json
{
  "success": true,
  "data": {
    "id": 1,
    "sku": "LAB-001",
    "name": "Alpha Phone A",
    "price": 100,
    "stock": 0,
    "color": "Black",
    "brand": {
      "id": 1,
      "name": "Alpha"
    }
  }
}
```

### 4.2 รายการแบบแบ่งหน้า

ใช้ {success:true,data:[...],pagination:{page,limit,total,totalPages,hasNextPage,hasPrevPage}} ต้องแยก pagination ออกจาก Array ของข้อมูล ดูตัวอย่างเต็มในข้อ 1

### 4.3 กรณีเกิดข้อผิดพลาด

ใช้ {success:false,error:{code,message,details:[]}} โดย details ต้องเป็น Array เสมอ กรณี Zod ให้มี field และ message ในแต่ละปัญหา ข้อความจาก Zod อาจต่างตามเวอร์ชัน แต่ต้องระบุฟิลด์ที่ผิด

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": [
      {
        "field": "page",
        "message": "ค่าต้องเป็นจำนวนเต็มตั้งแต่ 1"
      }
    ]
  }
}
```

### 4.4 การลบสำเร็จ

ตอบ HTTP 204 โดยไม่มี Response Body ห้ามส่ง JSON ต่อท้าย

## 5. รายการ Endpoints ที่ต้องพัฒนา (Required Endpoints)

| ข้อ | Method / Endpoint | คะแนนฝึก |
| --- | --- | --- |
| 1 | GET /api/final/products | 25 |
| 2 | GET /api/final/products/:id | 15 |
| 3 | POST /api/final/products | 20 |
| 4 | PUT /api/final/products/:id | 15 |
| 5 | DELETE /api/final/products/:id | 10 |
| 6 | ALL Params / Query / Body / Errors | 15 |
| รวม | 6 ข้อ | 100 |

### ข้อ 1. ค้นหาและแบ่งหน้าสินค้า — 25 คะแนนฝึก

**Endpoint:** GET /api/final/products

**โจทย์:** คืนรายการสินค้าพร้อมชื่อแบรนด์ กรองหลายเงื่อนไขและแบ่งหน้า โดย total ต้องนับจากเงื่อนไขเดียวกับรายการ

**ข้อมูลรับเข้า:** Query parameters: page, limit, brandId, name, color, minPrice, maxPrice ตามตารางข้อกำหนดส่วนที่ 5 ไม่รับ Body

**ข้อกำหนด:**

1. page เริ่มที่ 1, limit เริ่มที่ 5 และไม่เกิน 100; เรียง id จากน้อยไปมาก
2. กรอง brandId แบบตรงตัว และ name/color แบบ contains; หลายเงื่อนไขใช้ AND
3. minPrice/maxPrice ต้องส่งคู่กัน รวมค่าขอบทั้งสอง; หากส่งสลับให้เรียงใหม่
4. คืน data และ pagination: page, limit, total, totalPages, hasNextPage, hasPrevPage
5. แต่ละสินค้ามี brand เฉพาะ id/name และ price เป็น JSON number; ไม่พบผลลัพธ์คืน 200 พร้อม []

**Status ที่ต้องตอบ:** 200 เมื่อประมวลผลสำเร็จ แม้ไม่มีข้อมูล; 400 VALIDATION_ERROR เมื่อ Query ผิดข้อกำหนด

**ตัวอย่าง Request:**

```http
GET /api/final/products?brandId=1&page=2&limit=2
```

**ผลลัพธ์ที่ต้องได้:**

```json
{
  "success": true,
  "data": [
    {
      "id": 3,
      "sku": "LAB-003",
      "name": "Alpha Tablet",
      "price": 300,
      "stock": 10,
      "color": "Black",
      "brand": {
        "id": 1,
        "name": "Alpha"
      }
    },
    {
      "id": 4,
      "sku": "LAB-004",
      "name": "Alpha Phone C",
      "price": 400,
      "stock": 10,
      "color": "White",
      "brand": {
        "id": 1,
        "name": "Alpha"
      }
    }
  ],
  "pagination": {
    "page": 2,
    "limit": 2,
    "total": 4,
    "totalPages": 2,
    "hasNextPage": false,
    "hasPrevPage": true
  }
}
```

### ข้อ 2. อ่านสินค้ารายตัวพร้อมแบรนด์ — 15 คะแนนฝึก

**Endpoint:** GET /api/final/products/:id

**โจทย์:** อ่านสินค้าตาม primary key พร้อมข้อมูล relation และแยกกรณี ID ผิดรูปแบบออกจาก ID ที่ไม่มีจริง

**ข้อมูลรับเข้า:** Path parameter: id เป็นจำนวนเต็มบวก ไม่รับ Body

**ข้อกำหนด:**

1. id ต้องเป็นจำนวนเต็มบวก; ผิดรูปแบบคืน 400 VALIDATION_ERROR
2. ใช้ Prisma findUnique และโหลด brand เฉพาะ id/name
3. พบสินค้า: 200 {success:true,data:...}; price ต้องเป็น number
4. ไม่พบ ID: 404 PRODUCT_NOT_FOUND ผ่าน exception handler

**Status ที่ต้องตอบ:** 200 เมื่อพบสินค้า; 400 VALIDATION_ERROR เมื่อ id ผิดรูปแบบ; 404 PRODUCT_NOT_FOUND เมื่อไม่มีสินค้านั้น

**ตัวอย่าง Request:**

```http
GET /api/final/products/1
```

**ผลลัพธ์ที่ต้องได้:**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "sku": "LAB-001",
    "name": "Alpha Phone A",
    "price": 100,
    "stock": 0,
    "color": "Black",
    "brand": {
      "id": 1,
      "name": "Alpha"
    }
  }
}
```

### ข้อ 3. เพิ่มสินค้าและตรวจข้อมูลซ้ำ — 20 คะแนนฝึก

**Endpoint:** POST /api/final/products

**โจทย์:** รับ JSON ที่ผ่าน Zod บันทึกสินค้าจริง และตอบรหัส HTTP ตามผลการเพิ่ม

**ข้อมูลรับเข้า:** JSON Body: sku, name, brandId, price, color เป็นฟิลด์บังคับ; stock ละได้ โดยใช้ค่า 0

**ข้อกำหนด:**

1. sku 3–50, name 1–100, color 1–30 ตัวอักษรหลัง trim
2. brandId เป็น JSON number จำนวนเต็มบวก; price เป็น number 0–99999999.99
3. stock เป็นจำนวนเต็มตั้งแต่ 0; ไม่ส่งให้ default 0 และต้องเก็บค่า 0 ได้
4. ห้าม key เกิน schema; ไม่รับ string แทน number ใน body
5. เพิ่มสำเร็จ 201 พร้อม DTO; SKU ซ้ำ 409 DUPLICATE_SKU; ไม่พบ brand 404 BRAND_NOT_FOUND

**Status ที่ต้องตอบ:** 201 เมื่อสร้างสำเร็จ; 400 VALIDATION_ERROR เมื่อ Body ผิด; 404 BRAND_NOT_FOUND เมื่อแบรนด์ไม่มีจริง; 409 DUPLICATE_SKU เมื่อ SKU ซ้ำ

**ตัวอย่าง Request:**

```http
POST /api/final/products
Content-Type: application/json

{
  "sku": "MY-001",
  "name": "  My Phone  ",
  "brandId": 1,
  "price": 999,
  "stock": 0,
  "color": "Black"
}
```

**ผลลัพธ์ที่ต้องได้ (ID สร้างโดยฐานข้อมูล):**

```json
{
  "success": true,
  "data": {
    "id": "<ID ที่ฐานข้อมูลสร้าง>",
    "sku": "MY-001",
    "name": "My Phone",
    "price": 999,
    "stock": 0,
    "color": "Black",
    "brand": {
      "id": 1,
      "name": "Alpha"
    }
  }
}
```

### ข้อ 4. แก้ไขสินค้าเฉพาะฟิลด์ที่ส่ง — 15 คะแนนฝึก

**Endpoint:** PUT /api/final/products/:id

**โจทย์:** ชุดฝึกนี้กำหนด PUT ให้แก้เฉพาะฟิลด์ที่ส่งมา ฟิลด์อื่นต้องยังเหมือนเดิม และข้อมูลผิดต้องไม่ถูกบันทึก

**ข้อมูลรับเข้า:** Path parameter: id; JSON Body ใช้ฟิลด์เดียวกับ POST แต่ส่งเฉพาะฟิลด์ที่แก้ ต้องมีอย่างน้อย 1 ฟิลด์

**ข้อกำหนด:**

1. ใช้กฎชนิดข้อมูลเดียวกับ POST แต่ทุกฟิลด์ optional; ห้าม body ว่าง
2. id ไม่มีจริงคืน 404 PRODUCT_NOT_FOUND
3. ถ้าแก้ brandId ต้องตรวจแบรนด์ใหม่; SKU ซ้ำคืน 409
4. สำเร็จคืน 200 พร้อม DTO ใหม่; input ผิดคืน 400 และข้อมูลเดิมไม่เปลี่ยน

**Status ที่ต้องตอบ:** 200 เมื่อแก้ไขสำเร็จ; 400 VALIDATION_ERROR เมื่อ id/Body ผิด; 404 PRODUCT_NOT_FOUND เมื่อไม่มีสินค้า; 404 BRAND_NOT_FOUND เมื่อแบรนด์ใหม่ไม่มีจริง; 409 DUPLICATE_SKU เมื่อ SKU ซ้ำ

**ตัวอย่าง Request:**

```http
PUT /api/final/products/1
Content-Type: application/json

{
  "price": 123,
  "stock": 0
}
```

**ผลลัพธ์ที่ต้องได้:**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "sku": "LAB-001",
    "name": "Alpha Phone A",
    "price": 123,
    "stock": 0,
    "color": "Black",
    "brand": {
      "id": 1,
      "name": "Alpha"
    }
  }
}
```

### ข้อ 5. ลบสินค้าและตอบ 204 — 10 คะแนนฝึก

**Endpoint:** DELETE /api/final/products/:id

**โจทย์:** ลบสินค้าออกจากฐานข้อมูลจริง โดย HTTP 204 ต้องไม่มี response body

**ข้อมูลรับเข้า:** Path parameter: id เป็นจำนวนเต็มบวก ไม่รับ Body

**ข้อกำหนด:**

1. id ต้องเป็นจำนวนเต็มบวก
2. สินค้าที่ไม่มีจริงคืน 404 PRODUCT_NOT_FOUND
3. ลบสำเร็จคืน 204 และ body ว่าง; อ่าน ID เดิมซ้ำต้องไม่พบสินค้า

**Status ที่ต้องตอบ:** 204 เมื่อสำเร็จ โดยไม่มี Body; 400 VALIDATION_ERROR เมื่อ id ผิด; 404 PRODUCT_NOT_FOUND เมื่อไม่มีสินค้า

**ตัวอย่าง Request:**

```http
DELETE /api/final/products/1
```

**ผลลัพธ์ที่ต้องได้:**

```text
HTTP 204 — ไม่มี response body
```

### ข้อ 6. Validation และ Exception Handler — 15 คะแนนฝึก

**Endpoint:** ALL Params / Query / Body / Errors

**โจทย์:** ทำกฎ validation และจัด error response ให้เป็นรูปแบบเดียวกันทุก endpoint

**ข้อมูลรับเข้า:** ตรวจ Path parameters / Query parameters / JSON Body ทุก Endpoint และจัดการ Error ที่ถูกส่งมายัง Middleware กลาง

**ข้อกำหนด:**

1. Zod error → 400 VALIDATION_ERROR พร้อม details array; แปลง path/query เป็น number แต่ body ต้องมีชนิดถูกต้อง
2. unknown query/body, page=0, limit>100 และส่งราคาเพียงขอบเดียวต้องถูกปฏิเสธ
3. P2002 → 409 DUPLICATE_SKU; P2025 → 404 PRODUCT_NOT_FOUND; P2003 → 400 INVALID_RELATION
4. JSON เสีย → 400 INVALID_JSON; error อื่น → 500 INTERNAL_ERROR ไม่เผย stack/SQL/รหัสผ่าน
5. AppError ระดับ 4xx ใช้ status/code/message ของมัน; headersSent ให้ next(err)

**Status ที่ต้องตอบ:** ตอบตามตาราง Exception Handler ในข้อกำหนดส่วนที่ 6; ทุก Error ใช้ Error Envelope เดียวกัน

**ตัวอย่าง Request:**

```http
GET /api/final/products?page=0
```

**ผลลัพธ์ที่ต้องได้:**

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": [
      {
        "field": "page",
        "message": "<ข้อความจาก Zod>"
      }
    ]
  }
}
```


### 5.7 ข้อกำหนด Query และ Body ที่ใช้ร่วมกัน

| ส่วน | ข้อกำหนด |
| --- | --- |
| Path id | แปลงเป็นจำนวนเต็มบวก |
| Query page | จำนวนเต็มบวก ค่าเริ่มต้น 1 |
| Query limit | จำนวนเต็ม 1–100 ค่าเริ่มต้น 5 |
| Query brandId | จำนวนเต็มบวก Optional; กรองแบบตรงตัว |
| Query name / color | String หลัง trim ยาว 1–100 / 1–30; Optional; ค้นแบบ contains ตาม Collation ของฐานข้อมูล |
| Query minPrice / maxPrice | ตัวเลขไม่ติดลบ ต้องส่งคู่กันหรือไม่ส่งทั้งคู่; หากส่งกลับด้านให้สลับขอบเขต; รวมราคาที่ตรงขอบทั้งสอง |
| POST sku / name / color | String หลัง trim ยาว 3–50 / 1–100 / 1–30 ตัวอักษร ตามลำดับ |
| POST brandId | JSON integer มากกว่า 0 |
| POST price | JSON number ตั้งแต่ 0 ถึง 99999999.99 |
| POST stock | JSON integer ตั้งแต่ 0; ละได้แล้วใช้ 0 |
| PUT | ทุกฟิลด์ Optional แต่ต้องส่งอย่างน้อย 1 ฟิลด์; ไม่เติมค่าเริ่มต้นทับฟิลด์ที่ไม่ได้ส่ง |
| Unknown keys | ปฏิเสธ Query/Body ที่มี Key นอก Schema |

ตัวเลขใน Path/Query มาจาก String จึงต้องแปลงก่อนใช้ แต่ Body ต้องตรงชนิด JSON อยู่แล้ว เช่น {"price":"999"} ต้องถูกปฏิเสธ ส่วน price=0 และ stock=0 เป็นค่าที่ถูกต้อง

Pagination: เรียง id ASC; skip=(page−1)×limit; take=limit; total เป็นจำนวนหลัง Filter ก่อนแบ่งหน้า; totalPages=Math.ceil(total/limit); hasNextPage=page×limit<total; hasPrevPage=page>1

หลาย Filter ใช้ AND และ count ต้องใช้เงื่อนไขเดียวกับรายการ หาก page เกินหน้าสุดท้ายให้ data=[] โดย total ยังเป็นจำนวนข้อมูลหลังกรอง หากไม่มีผลลัพธ์เลยให้ total=0 และ totalPages=0

## 6. ข้อกำหนด Input Validation และ Exception Handler

| กรณี | Status | code |
| --- | --- | --- |
| Path/Query/Body ไม่ผ่าน Zod | 400 | VALIDATION_ERROR |
| JSON ผิดรูปแบบ | 400 | INVALID_JSON |
| ไม่พบสินค้า / Prisma P2025 | 404 | PRODUCT_NOT_FOUND |
| ไม่พบแบรนด์ | 404 | BRAND_NOT_FOUND |
| SKU ซ้ำ / Prisma P2002 | 409 | DUPLICATE_SKU |
| Foreign key Error / Prisma P2003 | 400 | INVALID_RELATION |
| ปัญหาภายในอื่น | 500 | INTERNAL_ERROR |

1. ทุกกรณีต้องใช้ Error Envelope ในส่วนที่ 4.3
2. ใช้ Exception Handler กลางที่มี Signature (err, req, res, next) หลัง Router
3. AppError ระดับ 4xx ใช้ status/code/message ที่กำหนดใน Error นั้น
4. Error ที่ไม่รู้จักตอบ 500 INTERNAL_ERROR ด้วย message=Internal server error และไม่ส่ง Stack, SQL หรือ Secret
5. เมื่อ res.headersSent ให้ส่ง Error ต่อด้วย next(err)

## 7. การรันและตรวจงาน (Testing)

ในเว็บ: อ่านส่วนที่ 3.1 เพื่อเชื่อม Application ก่อน แล้วเปิด “เขียนโค้ดและตรวจเทส” เลือกข้อจากเมนูซ้าย กด “รันโค้ด” แล้ว “ตรวจข้อนี้” หรือ “ตรวจทั้งชุด” เปิดอ่านใบโจทย์ฉบับนี้ระหว่างทำได้ด้วยปุ่ม “อ่านโจทย์และข้อกำหนด” โดยไม่ต้องดาวน์โหลด

ตัวตรวจมี 31 เคส รวม 100 คะแนนฝึก ตรวจทั้ง HTTP Status, JSON, Pagination, Relation, การเปลี่ยนข้อมูล และ Exception Handler โดยตรงสำหรับ Error บางประเภท แต่ละรอบตรวจในเว็บคืน Seed เริ่มต้นให้ ข้อ PUT/DELETE มีข้อมูลทดสอบเตรียมแยกจาก POST จึงตรวจรายข้อได้

รันด้วย Node/Prisma/MySQL จริง: ดาวน์โหลดโค้ด ZIP แตกไฟล์ เปิด Terminal ในโฟลเดอร์ package.json ต้องมี Node 24 และ Docker Desktop จากนั้นรัน:

```sh
npm run ready
```

เปิด Terminal ที่สองในโฟลเดอร์เดิม:

```sh
npm test
```

ตรวจรายข้อด้วย npm test -- --group=list (ชื่อกลุ่ม: list, detail, create, update, delete, validation) ก่อนตรวจซ้ำหลังทดลอง API เองให้คืน Seed ด้วย npm run seed ซึ่งแทนข้อมูลเฉพาะฐานข้อมูลฝึก int161_final_lab อ่านวิธีเต็มใน RUN-LOCALLY.md

## 8. รายการตรวจสอบก่อนส่งงาน (Submission Checklist)

- [ ] app.js เชื่อม Router ถูก Base path และติดตั้ง errorHandler หลัง Router
- [ ] ชื่อไฟล์และ Export ตรง Template และรันได้โดยไม่มี Syntax/Import Error
- [ ] Status และ Response Envelope ตรงข้อกำหนดทุก Endpoint
- [ ] Input ผ่าน Validation ก่อนใช้ และรับค่า 0 ได้ถูกต้อง
- [ ] Filter, Count, Pagination และ Relation ทำงานตรงโจทย์
- [ ] เพิ่ม/แก้/ลบข้อมูลจริง และ Input ที่ถูกปฏิเสธไม่เปลี่ยนข้อมูลเดิม
- [ ] DELETE สำเร็จไม่มี Body และ Error ไม่เผยข้อมูลภายใน
- [ ] ตรวจทั้งชุดกับโค้ดล่าสุด แล้วสำรองงานด้วย “ดาวน์โหลดโค้ด ZIP”

หมายเหตุสภาพแวดล้อม: เว็บใช้ JavaScript และ Zod จริง ผ่าน Express/Prisma Simulator เฉพาะขอบเขตชุดฝึก ไม่ใช่ MySQL/Prisma Engine จริง การตรวจ Malformed JSON Streaming ใช้ Express จริงในชุด Node คะแนนและเคสฝึกไม่ใช่เกณฑ์ตัดสินข้อสอบจริง
