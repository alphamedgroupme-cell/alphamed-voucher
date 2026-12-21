# ระบบคูปอง Alphamed

เว็บเช็คคูปองและบันทึกการใช้สิทธิ์ ใช้ GitHub Pages แสดงหน้าเว็บ และ Firebase เก็บข้อมูลกับบัญชีผู้ใช้
ที่อยู่เว็บ: **https://voucher.alphamedth.com**

| บทบาท | เห็นเมนู |
|---|---|
| ฝ่ายขาย | เช็คคูปอง · คูปองทั้งหมด · ยอดขาย |
| หลังบ้าน | สร้างโค้ด · เช็คคูปอง · คูปองทั้งหมด · ยอดขาย · จัดการบัญชีผู้ใช้ |

สิทธิ์ตรวจที่เซิร์ฟเวอร์ของ Firebase (ไฟล์ `firestore.rules`) ฝ่ายขายจึงสร้างโค้ดหรือสร้างบัญชีไม่ได้ แม้จะแก้โค้ดหน้าเว็บในเครื่องตัวเอง

## ไฟล์ในโปรเจกต์

| ไฟล์ | หน้าที่ |
|---|---|
| `index.html` | หน้าเว็บทั้งหมด |
| `fb.js` | เชื่อมต่อ Firebase (ฐานข้อมูลและการเข้าสู่ระบบ) |
| `config.js` | ค่าเชื่อมต่อ Firebase ของคลินิก (ต้องใส่ค่าก่อนใช้งาน) |
| `firestore.rules` | กฎสิทธิ์ของฐานข้อมูล นำไปวางใน Firebase Console |
| `CNAME` | ชื่อโดเมนของ GitHub Pages |

## ตั้งค่าครั้งแรก

### 1. Firebase (ประมาณ 10 นาที)
1. เข้า https://console.firebase.google.com ด้วยบัญชี Google ของคลินิก กด **Create a project** ตั้งชื่อ `alphamed-voucher` (ปิด Google Analytics ได้)
2. เมนู **Build → Authentication → Get started** เลือก **Email/Password** แล้วเปิด **Enable** กด Save
3. ใน Authentication แท็บ **Settings → Authorized domains** กด **Add domain** ใส่ `voucher.alphamedth.com`
4. เมนู **Build → Firestore Database → Create database** เลือกตำแหน่ง `asia-southeast1 (Singapore)` และเลือก **production mode**
5. ใน Firestore แท็บ **Rules** ลบของเดิม วางเนื้อหาไฟล์ `firestore.rules` ทั้งหมด แล้วกด **Publish**
6. กดรูปเฟือง **Project settings** เลื่อนลงไป **Your apps** กดไอคอน **`</>`** (Web) ตั้งชื่อแอปอะไรก็ได้ แล้วกด Register
7. คัดลอกค่าใน `firebaseConfig` (apiKey, authDomain, projectId, …) มาใส่ใน `config.js`

### 2. GitHub Pages
1. ใน repository ไปที่ **Settings → Pages**
2. ตรง Source เลือก **Deploy from a branch**, Branch: **main**, โฟลเดอร์ **/ (root)** แล้วกด Save
3. ช่อง **Custom domain** ใส่ `voucher.alphamedth.com` แล้วกด Save
4. เมื่อ DNS ในข้อ 3 ใช้ได้แล้ว ให้ติ๊ก **Enforce HTTPS**

### 3. DNS ที่ Hostinger (ไม่กระทบเว็บหลัก www.alphamedth.com)
hPanel → Domains → alphamedth.com → **DNS / เนมเซิร์ฟเวอร์** แล้วเพิ่มระเบียน:

| ชนิด | ชื่อ | ชี้ไปที่ | TTL |
|---|---|---|---|
| CNAME | `voucher` | `ชื่อผู้ใช้GitHub.github.io` | ค่าเริ่มต้น |

ห้ามแก้ระเบียนอื่นที่มีอยู่ เพราะเป็นของเว็บหลักและอีเมล

### 4. เปิดใช้งาน
1. เปิด https://voucher.alphamedth.com จะเห็นฟอร์ม **สร้างบัญชีหลังบ้าน** ให้สร้างบัญชีเจ้าของ (ทำได้ครั้งเดียว บัญชีแรกเป็นเจ้าของระบบ)
2. ไปเมนู **สร้างโค้ด** เลื่อนลงไป **ย้ายข้อมูลจากระบบเดิม** แล้วเลือกไฟล์ `ข้อมูลเดิม.json`
   (ไฟล์นี้มีชื่อและเบอร์โทรลูกค้า **ไม่ได้อยู่ใน repository** และห้ามอัปโหลดขึ้น GitHub)
3. ที่การ์ด **บัญชีผู้ใช้** สร้างบัญชีให้พนักงาน ตั้งบทบาท **ฝ่ายขาย** หรือ **หลังบ้าน**

## ใช้งานประจำวัน
- **ลืมรหัสผ่าน:** ให้บัญชีหลังบ้านกด **แก้ไข** ที่บัญชีนั้น ใส่รหัสใหม่ แล้วบันทึก
- **เปลี่ยนรหัสของตัวเอง:** ปุ่ม **เปลี่ยนรหัสผ่าน** ด้านบน
- **พนักงานลาออก:** กด **ลบ** ที่บัญชีนั้น บัญชีจะเข้าระบบไม่ได้ทันที
- ต้องมีบัญชีหลังบ้านอย่างน้อย 1 บัญชีเสมอ

## ทดสอบในเครื่อง (สำหรับนักพัฒนา)
รัน Firebase Emulator (auth, firestore) แล้วเปิด `http://localhost:<port>/?emu` หน้าเว็บจะต่อ emulator แทน Firebase จริง
