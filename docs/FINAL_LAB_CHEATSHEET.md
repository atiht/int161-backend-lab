# INT161 Final Lab Cheat Sheet — จับมือทำทีละสเต็ป (Copy-Paste พร้อมใช้ในห้องสอบ)

> คู่มือนี้ออกแบบให้ตรงกับ **Starter Project ห้องสอบจริง** (`final-exam-for-<รหัสนักศึกษา>`) ที่ใช้ **Express 5 + Prisma 7 (`prisma7.config.ts`) + `@prisma/adapter-mariadb` + Zod 4**  
> ทุกคำที่อยู่ใน `<...>` คือ **ช่องว่าง (Placeholder)** ให้แทนด้วยชื่อจริงตามโจทย์ (**ห้ามพิมพ์เครื่องหมาย `< >` ลงโค้ดจริง**)

### คู่มือแทนชื่อ `<...>` ในโค้ดด้านล่าง

| คำใน Cheat Sheet | เอามาจากไหน | ตัวอย่างค่าจริง | เอาไปใส่ตรงไหนในโค้ด |
| --- | --- | --- | --- |
| `<resource>` | ชื่อเรื่อง/ข้อมูลที่โจทย์ทำ (เอกพจน์ตัวเล็ก) | `product`, `film`, `book` | `productCreateSchema`, `product-route.js`, `product-service.js` |
| `<MODEL>` | ชื่อหลังคำว่า `model` ใน `prisma/schema.prisma` | `products`, `films` | `prisma.products.findMany(...)` |
| `<RELATION>` | ชื่อฟิลด์ฝั่งซ้ายของบรรทัด `@relation` ใน `schema.prisma` | `brand`, `category` | `include: { brand: { select: { id: true, name: true } } }` |
| `<prefix>` | URL Path ที่ **ใบโจทย์สอบ** กำหนด | `6812346789/products` | `app.use('/api/6812346789/products', productRoute)` |

---

## STEP 0: เปิด Starter Project ปุ๊บ ทำตามนี้ทันที (5 นาทีแรก)

### 0.1 แตกไฟล์แล้วลงแพ็กเกจ + แก้ไฟล์ `.env` (ใส่ให้ครบทั้ง 2 ชุด!)
เปิด Terminal ในโฟลเดอร์ `final-exam-for-<รหัสนักศึกษา>` แล้วลงแพ็กเกจ (ถ้ายังไม่มี `node_modules`):

```bash
npm install
```

จากนั้นนำค่า Host / Port / User / Password / Database จากใบโจทย์มาใส่ใน `.env`:

```env
# ชุดที่ 1: สำหรับ Prisma CLI (db pull / generate)
# ถ้ารหัสผ่านมีเครื่องหมาย @ ให้เปลี่ยนเป็น %40 เช่น mysql%40sit
DATABASE_URL="mysql://<user>:<pass>@<host>:3306/<dbname>"

# ชุดที่ 2: สำหรับ src/configs/prisma-client.js (ตอนรัน Express)
DB_HOST=<host>
DB_PORT=3306
DB_USER=<user>
DB_PASSWORD=<pass>
DB_NAME=<dbname>
```

### 0.2 Pull Schema, Generate Prisma Client และรัน Server
`prisma/schema.prisma` เริ่มต้นยังว่าง ให้รัน 2 คำสั่งนี้ (ต้องใส่ `--config=prisma7.config.ts` ด้วย):

```bash
npx prisma db pull --config=prisma7.config.ts
npx prisma generate --config=prisma7.config.ts
```

> เช็คว่าผ่าน: เปิด `prisma/schema.prisma` ต้องเห็น `model ...` โผล่ขึ้นมา และมีโฟลเดอร์ `src/generated/prisma/`

จากนั้นสั่งรัน Server (ใส่ `--watch` เพื่อให้รีสตาร์ทอัตโนมัติทุกครั้งที่กดเซฟโค้ด):

```bash
node --watch src/app-for-<รหัสนักศึกษา>.js
```

### 0.3 เปิด `prisma/schema.prisma` จดชื่อ 4 อย่างนี้ไว้ข้างจอ

| สิ่งที่ต้องดูใน `schema.prisma` | เอาไปใช้ตรงไหน | ตัวอย่าง |
| --- | --- | --- |
| **ชื่อ Model** (`model <MODEL>`) | `prisma.<MODEL>.findMany(...)` | `products`, `films`, `books` |
| **ชนิด ID** (`BigInt` หรือ `Int`) | ถ้า `BigInt` ใช้ `idSchema` ได้เลย · ถ้า `Int` แปลงเป็น `Number` | `id BigInt @id` |
| **ชื่อ Field ใน Prisma** (ฝั่งซ้าย) | ใส่ใน `where`, `select`, `orderBy`, Zod Schema | `brandId`, `countryOfOrigin` |
| **ชื่อ Relation** (บรรทัด `@relation`) | ใส่ใน `include: { <RELATION>: ... }` | `brand`, `category` |

### 0.4 แก้บั๊ก/เติมจุดขาดใน Starter Project ทันที
1. **`src/routes/api-response.js`** (บรรทัด 27–38):
   - **บั๊ก:** `hasNextPage: page >= totalPages` กลับด้าน → แก้เป็น **`page < totalPages`**
   - **เช็คชื่อฟิลด์:** `paginate()` รับ `{ size, page, totalItems }` แต่ `common-schema.js` ใช้ชื่อ `limit` → ดูใบโจทย์ว่าให้ส่ง `limit` หรือ `size` แล้วแก้ให้ตรงกัน
2. **`src/middlewares/error-handler.js`**:
   - เพิ่มดัก **Malformed JSON** ไว้บนสุดของ `errorHandler` เผื่อโจทย์เทสส่ง JSON พัง:

```js
if (err.type === 'entity.parse.failed') {
    err.statusCode = 400;
    err.errorCode = 'INVALID_JSON';
    err.message = 'Malformed JSON body';
}
```

   - เช็คใบโจทย์ว่า `P2003` (Foreign Key ไม่พบ) ให้คืน `409` หรือ `400` (Starter ตั้งไว้ที่ `409`)

---

## STEP 1: แก้ไฟล์หลัก `src/app-for-<รหัสนักศึกษา>.js`

```js
import express from 'express';
import <resource>Route from './routes/<resource>-route.js'; // <-- เปลี่ยนชื่อไฟล์
import { errorHandler } from './middlewares/error-handler.js';

const STUDENT_ID = <รหัสนักศึกษาของคุณ>; // <-- เปลี่ยนรหัส

const app = express();
app.use(express.json());

// แปลง BigInt เป็น String อัตโนมัติ (ห้ามลบ!)
app.set('json replacer', (key, value) =>
    typeof value === 'bigint' ? value.toString() : value
);

// 1. Mount Route ตาม Prefix ที่โจทย์กำหนด
app.use('/api/<prefix>', <resource>Route); // <-- เปลี่ยน path ตามใบโจทย์

// 2. Error Handler ต้องวางหลัง Route เสมอ!
app.use(errorHandler);

app.listen(3000, () => {
    console.log(`Final Exam API for ${STUDENT_ID} listening on port 3000`);
});
```

---

## STEP 2: สร้าง Zod Schema ใน `src/schemas/<resource>-schema.js`

### Helper ที่มีให้ใช้แล้วใน `src/schemas/common-schema.js`

| Helper | ใช้กับฟิลด์แบบไหน | ตัวอย่าง |
| --- | --- | --- |
| `idSchema` | ID ที่เป็น `BigInt` (รับได้ทั้ง `"1"` และ `1`) | `brandId: idSchema` |
| `idParamsSchema` | `req.params` ที่มี `/:id` | `validate({ params: idParamsSchema })` |
| `text(max, min = 1)` | ข้อความทั่วไป (ตัดช่องว่าง `.trim()` อัตโนมัติ) | `name: text(100)` |
| `capitalText` | รหัสตัวพิมพ์ใหญ่ 3 ตัว (`/^[A-Z]{3}$/`) | `code: capitalText` |
| `priceSchema` | ราคา `Decimal(10,2)` (string → number) | `price: priceSchema` |
| `dateSchema` | วันที่ `YYYY-MM-DD` (แปลงเป็น `Date`) | `releaseDate: dateSchema` |
| `booleanQuery` | Query `?isActive=true` หรือ `false` | `isActive: booleanQuery.optional()` |
| `paginationFields` | `page` (default 1) + `limit` (default 10, max 50) | `...paginationFields` |
| `nonEmptyPatch(schema)` | แปลง Create Schema เป็น Update (ห้ามส่ง `{}` ว่าง) | `nonEmptyPatch(createSchema)` |

### Template ก๊อปวาง `src/schemas/<resource>-schema.js`

```js
import { z } from 'zod';
import {
    idSchema,
    text,
    priceSchema,
    dateSchema,
    paginationFields,
    booleanQuery,
    nonEmptyPatch,
} from './common-schema.js';

const nonNegativeInt = z.number().int().min(0).max(2_147_483_647);

// 1. POST Body (เปลี่ยนฟิลด์ตามโจทย์)
export const <resource>CreateSchema = z.strictObject({
    <fieldString>: text(100),
    <fieldFkId>: idSchema,
    <fieldNumber>: nonNegativeInt,
    <fieldDecimal>: priceSchema,                       // ถ้าโจทย์รับ JSON number ใช้ z.number().min(0)
    <fieldOptional>: text(50).optional(),              // ฟิลด์ที่มี default ใน DB
    <fieldNullable>: dateSchema.nullable().optional(), // ฟิลด์ที่มี ? ใน Prisma
});

// 2. PUT / PATCH Body (ทุกฟิลด์ optional + ห้ามส่ง {})
export const <resource>UpdateSchema = nonEmptyPatch(<resource>CreateSchema);

// 3. GET Query (Filter + Pagination) — อย่าลืม ...paginationFields!
export const <resource>QuerySchema = z.strictObject({
    <filterId>: idSchema.optional(),
    <filterText>: text(100).optional(),
    <filterBool>: booleanQuery.optional(),
    minPrice: priceSchema.optional(),
    maxPrice: priceSchema.optional(),
    ...paginationFields, // <-- ห้ามลืม! ไม่งั้น ?page=1&limit=10 จะติด 400
})
    // (ตัดออกได้ถ้าโจทย์ไม่มีกรองช่วงราคาคู่กัน)
    .refine(
        q => (q.minPrice !== undefined) === (q.maxPrice !== undefined),
        { message: 'Provide both minPrice and maxPrice, or neither', path: ['minPrice'] }
    )
    .transform(q => {
        if (q.minPrice !== undefined && q.maxPrice !== undefined && q.minPrice > q.maxPrice) {
            return { ...q, minPrice: q.maxPrice, maxPrice: q.minPrice };
        }
        return q;
    });
```

---

## STEP 3: สร้าง Service ใน `src/services/<resource>-service.js`

```js
import { prisma } from '../configs/prisma-client.js';
import { AppError } from '../middlewares/error-handler.js';

// 1. GET All (Filtering + Sorting + Pagination + Relations)
export async function getAllObjects(query) {
    const { page, limit, <filterId>, <filterText>, minPrice, maxPrice } = query;

    // ประกอบ where แบบเช็ค !== undefined (เพื่อไม่ให้ค่า 0 หรือ false โดนข้าม!)
    const where = {};
    if (<filterId> !== undefined) where.<filterId> = <filterId>;
    if (<filterText> !== undefined) where.<filterText> = { contains: <filterText> };
    if (minPrice !== undefined && maxPrice !== undefined) {
        where.price = { gte: minPrice, lte: maxPrice };
    }

    const skip = (page - 1) * limit;

    // ใช้ where เดียวกันทั้ง findMany และ count!
    const [rows, totalItems] = await prisma.$transaction([
        prisma.<MODEL>.findMany({
            where,
            select: {
                id: true,
                <field1>: true,
                <field2>: true,
                <RELATION>: { select: { id: true, name: true } }, // <-- เลือกเฉพาะฟิลด์ที่โจทย์ต้องการ
            },
            skip,
            take: limit,
            orderBy: { id: 'asc' }, // <-- ใส่ tie-breaker เสมอ
        }),
        prisma.<MODEL>.count({ where }),
    ]);

    return [rows, totalItems];
}

// 2. GET By ID (พร้อม Relation + เช็ค 404)
export async function getObject(id) {
    const row = await prisma.<MODEL>.findUnique({
        where: { id },
        include: {
            <RELATION>: { select: { id: true, name: true } },
        },
    });
    if (row === null) {
        throw new AppError(404, `<MODEL> not found with id ${id}`);
    }
    return row;
}

// 3. POST Create
export async function createObject(data) {
    return await prisma.<MODEL>.create({ data });
}

// 4. PUT Update (ถ้าไม่พบ ID, Prisma จะโยน P2025 → errorHandler คืน 404)
export async function updateObject(id, data) {
    return await prisma.<MODEL>.update({
        where: { id },
        data,
    });
}

// 5. DELETE Remove (ถ้าไม่พบ ID, Prisma จะโยน P2025 → errorHandler คืน 404)
export async function removeObject(id) {
    return await prisma.<MODEL>.delete({
        where: { id },
    });
}
```

### Prisma `where` Operators ที่หยิบใช้บ่อย
- ตรงตัว: `{ field: value }` · คำย่อย: `{ field: { contains: str } }` · ขึ้นต้น/ลงท้าย: `startsWith` / `endsWith`
- ช่วงเลข: `{ gte: min, lte: max }` (รวมขอบ) · `{ gt: min, lt: max }` (ไม่รวมขอบ)
- อยู่ในชุด / ไม่อยู่ในชุด: `{ in: [1, 2] }` / `{ notIn: [1, 2] }`
- ผสมเงื่อนไข: `OR: [{ ... }, { ... }]`, `NOT: { ... }`, `AND: [...]`
- Relation Filter: `some: { ... }` (มีลูกอย่างน้อย 1), `every: { ... }` (ลูกทุกตัวผ่าน — ระวังผ่านเมื่อไม่มีลูก!), `none: { ... }`

---

## STEP 4: สร้าง Route ใน `src/routes/<resource>-route.js`

```js
import express from 'express';
import * as service from '../services/<resource>-service.js';
import { validate } from '../middlewares/validate.js';
import { idParamsSchema } from '../schemas/common-schema.js';
import {
    <resource>CreateSchema,
    <resource>UpdateSchema,
    <resource>QuerySchema,
} from '../schemas/<resource>-schema.js';
import { apiResponse } from './api-response.js';

const router = express.Router();

// GET / (List + Filter + Pagination)
router.get('/', validate({ query: <resource>QuerySchema }), async (req, res) => {
    const query = res.locals.input.query;
    const [objects, totalItems] = await service.getAllObjects(query);
    // เช็คชื่อ field ใน api-response.js (size หรือ limit) ให้ตรงกัน!
    return apiResponse(res, objects, { page: query.page, size: query.limit, totalItems });
});

// GET /:id (Detail)
router.get('/:id', validate({ params: idParamsSchema }), async (req, res) => {
    const { id } = res.locals.input.params;
    const object = await service.getObject(id);
    return apiResponse(res, object);
});

// POST / (Create → 201)
router.post('/', validate({ body: <resource>CreateSchema }), async (req, res) => {
    const created = await service.createObject(res.locals.input.body);
    return apiResponse(res, created, null, 201);
});

// PUT /:id (Update → 200)
router.put(
    '/:id',
    validate({ params: idParamsSchema, body: <resource>UpdateSchema }),
    async (req, res) => {
        const { id } = res.locals.input.params;
        const updated = await service.updateObject(id, res.locals.input.body);
        return apiResponse(res, updated);
    }
);

// DELETE /:id (Delete → 204 Body ว่าง)
router.delete('/:id', validate({ params: idParamsSchema }), async (req, res) => {
    const { id } = res.locals.input.params;
    await service.removeObject(id);
    return res.status(204).end();
});

export default router;
```

---

## STEP 5: ตารางแก้ Error ยอดฮิตในห้องสอบ (แก้ได้ใน 30 วิ)

| อาการ / Error ใน Terminal | สาเหตุ | วิธีแก้ทันที |
| --- | --- | --- |
| `Do not know how to serialize a BigInt` | ส่ง `BigInt` เข้า `res.json()` | เช็คว่ามี `app.set('json replacer', ...)` ใน `app.js` |
| `Unknown argument '...'` | ชื่อ field ใน `where`/`select`/`data` ไม่ตรง `schema.prisma` | เปิด `prisma/schema.prisma` ก๊อปชื่อคอลัมน์ฝั่งซ้ายมาใส่ |
| `400` พร้อม `Unrecognized key(s)` | ส่ง key เกินใน `z.strictObject` (มักลืม `...paginationFields`) | เพิ่ม `...paginationFields` หรือเพิ่ม field ใน Schema |
| `hasNextPage` กลับด้าน หรือ `totalPages: NaN` | บั๊กใน Starter `api-response.js` | แก้ `page < totalPages` และเช็คชื่อ `size` vs `limit` |
| `Cannot find module '.../generated/prisma/client.ts'` | ยังไม่ได้รัน `prisma generate` | รัน `npx prisma generate --config=prisma7.config.ts` |
| ยิงแล้วค้าง / error ไม่เข้า `errorHandler` | ลืม `app.use(errorHandler)` หรือวางไว้ *ก่อน* Router | ย้าย `app.use(errorHandler)` ไว้ *หลัง* `app.use('/api/...', ...)` |
| `P2002` / `P2025` / `P2003` คืน `500` | `errorHandler` ไม่ทำงาน หรือไม่ได้ `await` ใน Route | ใส่ `await` หน้าทุกคำสั่ง `service.*` และต่อ `errorHandler` |

---

## STEP 6: 8 เคสยิง Postman เช็คก่อนส่งงาน

1. `GET /api/<prefix>?page=1&limit=5` → ได้ `200`, `data.length <= 5`, `total` เป็นจำนวนทั้งหมด, `hasNextPage`/`hasPrevPage` ถูกต้อง
2. `GET /api/<prefix>?page=0` → ได้ `400` (`VALIDATION_FAILED`)
3. `GET /api/<prefix>?<filter>=...` → `total` ลดลงตามเงื่อนไขที่กรอง (ไม่ได้เท่ากับจำนวนทั้งตาราง)
4. `GET /api/<prefix>/1` → ได้ `200` พร้อม relation · `GET /api/<prefix>/999999` → ได้ `404`
5. `POST /api/<prefix>` (ข้อมูลถูก) → ได้ `201` + ข้อมูลใหม่ · ยิงซ้ำด้วย unique field เดิม → ได้ `409`
6. `POST /api/<prefix>` (ใส่ field มั่วเกินมา เช่น `"hack": 1`) → ได้ `400`
7. `PUT /api/<prefix>/<id>` (ส่ง `{}` ว่าง) → ได้ `400` · ส่งแก้ 1 ฟิลด์ → ได้ `200` และฟิลด์อื่นไม่หาย
8. `DELETE /api/<prefix>/<id>` → ได้ `204` (Body ว่าง) · ยิง `GET` ID เดิมซ้ำ → ได้ `404`
