import { Button, Card, Chip, Input, Stepper } from "@/components/ui";

const steps = [
  { id: "connect", label: "الاتصال" },
  { id: "key", label: "مفتاح الذكاء" },
  { id: "cap", label: "حد الإنفاق" },
];

export default function DevUiPage() {
  return (
    <main className="min-h-screen bg-paper p-8 text-ink">
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
        <h1 className="text-3xl font-bold">مكونات الواجهة</h1>
        <Card className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">الأزرار</h2>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary">أساسي</Button>
            <Button variant="gold">ذهبي</Button>
            <Button variant="outline">محدد</Button>
          </div>
        </Card>
        <Card className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">البطاقات والشرائح</h2>
          <div className="flex flex-wrap gap-2">
            <Chip label="محايد" />
            <Chip label="متصل" tone="teal" />
            <Chip label="تنبيه" tone="gold" />
          </div>
        </Card>
        <Card className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">المُتدرّج</h2>
          <Stepper steps={steps} current={1} />
        </Card>
        <Card className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">حقل الإدخال</h2>
          <Input id="email" label="البريد الإلكتروني" placeholder="name@example.com" />
        </Card>
      </div>
    </main>
  );
}
