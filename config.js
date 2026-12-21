// ค่าเชื่อมต่อ Firebase: คัดลอกจาก Firebase Console → Project settings → Your apps → Web app (firebaseConfig)
// ค่าเหล่านี้เปิดเผยได้ ไม่ใช่รหัสลับ ความปลอดภัยอยู่ที่ไฟล์ firestore.rules
export const firebaseConfig = {
  apiKey: "ใส่ค่า apiKey",
  authDomain: "ใส่ค่า authDomain",
  projectId: "ใส่ค่า projectId",
  storageBucket: "ใส่ค่า storageBucket",
  messagingSenderId: "ใส่ค่า messagingSenderId",
  appId: "ใส่ค่า appId"
};
// โดเมนสำหรับสร้างอีเมลภายในของบัญชีพนักงาน (ไม่ต้องมีกล่องอีเมลจริง)
export const EMAIL_DOMAIN = "staff.alphamedth.com";
