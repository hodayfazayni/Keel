import { createUploadthing, type FileRouter } from "uploadthing/next";
import { auth } from "@/auth";

const f = createUploadthing();

export const ourFileRouter = {
  organizationLogo: f({ image: { maxFileSize: "1MB", maxFileCount: 1 } })
    .middleware(async () => {
      const session = await auth();

      if (!session?.user?.id) {
        throw new Error("يجب تسجيل الدخول أولاً");
      }

      // أي شيء نرجعه هنا يتوفر لاحقاً بـ onUploadComplete
      return { userId: session.user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      // يشتغل على السيرفر فور اكتمال الرفع (مفيد لو حبيت تسجل نشاط لاحقاً)
      console.log("تم رفع الشعار من قبل:", metadata.userId, "الرابط:", file.url);
    }),

  taskAttachment: f({
    image: { maxFileSize: "4MB", maxFileCount: 1 },
    pdf: { maxFileSize: "8MB", maxFileCount: 1 },
  })
    .middleware(async () => {
      const session = await auth();

      if (!session?.user?.id) {
        throw new Error("يجب تسجيل الدخول أولاً");
      }

      // ملاحظة: هذا الفحص يتأكد فقط من تسجيل الدخول وقت الرفع نفسه.
      // التحقق من الصلاحية وعزل المؤسسة (أن المستخدم فعلاً يقدر
      // يرفق ملفاً بهذه المهمة تحديداً) يصير لاحقاً داخل addAttachment
      // عند حفظ الرابط بقاعدة البيانات، وليس هنا.
      return { userId: session.user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("تم رفع مرفق من قبل:", metadata.userId, "الرابط:", file.url);
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;