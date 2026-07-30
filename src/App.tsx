import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function App() {
  return (
    <main className="grid min-h-svh bg-muted lg:grid-cols-2">
      <section className="hidden bg-zinc-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500 font-bold text-zinc-950">
            NS
          </div>
          <p className="text-xl font-semibold">Next Sip</p>
        </div>

        <div className="max-w-lg">
          <p className="mb-5 text-sm font-medium uppercase tracking-[0.3em] text-amber-400">
            Yönetim Portalı
          </p>

          <h1 className="text-5xl font-semibold leading-tight">
            Her güzel deneyim, iyi yönetilen bir ekiple başlar.
          </h1>

          <p className="mt-6 text-lg leading-8 text-zinc-400">
            Siparişleri, ürünleri ve günlük operasyonları tek bir yerden
            yönetin.
          </p>
        </div>

        <p className="text-sm text-zinc-500">
          © 2026 Next Sip. Personel kullanımına özeldir.
        </p>
      </section>

      <section className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500 font-bold text-zinc-950">
              NS
            </div>
            <p className="text-xl font-semibold">Next Sip</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Personel girişi</CardTitle>
              <CardDescription>
                Yönetim paneline erişmek için bilgilerinizi girin.
              </CardDescription>
            </CardHeader>

            <form onSubmit={(event) => event.preventDefault()}>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="email">E-posta</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="personel@nextsip.com"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Şifre</Label>
                    <a
                      href="#"
                      className="text-sm font-medium text-amber-700 hover:underline"
                    >
                      Şifremi unuttum
                    </a>
                  </div>

                  <Input
                    id="password"
                    type="password"
                    placeholder="Şifrenizi girin"
                    required
                  />
                </div>

                <div className="rounded-lg border bg-muted/50 p-3 text-sm text-muted-foreground">
                  Demo hesap: personel@nextsip.com
                </div>
              </CardContent>

              <CardFooter className="mt-6 flex flex-col gap-4">
                <Button type="submit" className="w-full">
                  Giriş Yap
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                  Giriş sorunu mu yaşıyorsunuz?{" "}
                  <a href="#" className="font-medium text-foreground hover:underline">
                    Yöneticinizle iletişime geçin
                  </a>
                </p>
              </CardFooter>
            </form>
          </Card>
        </div>
      </section>
    </main>
  )
}

export default App