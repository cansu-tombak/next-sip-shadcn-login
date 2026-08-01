import { type FormEvent, useEffect, useState } from "react"
import type { User } from "@supabase/supabase-js"
import {
  ArrowRight,
  CheckCircle2,
  Coffee,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  LogOut,
  Mail,
  ShieldCheck,
} from "lucide-react"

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
import { supabase } from "@/lib/supabase"

type AuthMode = "login" | "signup" | "confirm" | "reset"

const authCopy = {
  login: {
    eyebrow: "Tekrar hoş geldin",
    title: "Personel girişi",
    description: "Vardiyana ve günlük operasyonlara güvenle eriş.",
    submit: "Giriş yap",
  },
  signup: {
    eyebrow: "Ekibe katıl",
    title: "Personel hesabı oluştur",
    description: "Kurumsal e-posta adresinle yeni hesabını oluştur.",
    submit: "Hesap oluştur",
  },
  confirm: {
    eyebrow: "E-postanı doğrula",
    title: "E-postanı kontrol et",
    description: "Hesabını etkinleştirmek için gönderdiğimiz doğrulama bağlantısına tıkla.",
    submit: "E-postayı yeniden gönder",
  },
  reset: {
    eyebrow: "Hesabını kurtar",
    title: "Şifreni yenile",
    description: "Sıfırlama bağlantısını göndermemiz için e-posta adresini gir.",
    submit: "Bağlantı gönder",
  },
}

function getReadableError(message: string) {
  const errorMessages: Record<string, string> = {
    "Invalid login credentials": "E-posta adresi veya şifre hatalı.",
    "Email not confirmed": "Giriş yapmadan önce e-posta adresini doğrulamalısın.",
    "User already registered": "Bu e-posta adresiyle daha önce hesap oluşturulmuş.",
    "Password should be at least 6 characters": "Şifren en az 6 karakter olmalı.",
    "Unable to validate email address: invalid format": "Geçerli bir e-posta adresi gir.",
  }

  return errorMessages[message] ?? "İşlem tamamlanamadı. Lütfen tekrar dene."
}

export function App() {
  const [mode, setMode] = useState<AuthMode>("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [fullName, setFullName] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [sessionLoading, setSessionLoading] = useState(true)
  const [user, setUser] = useState<User | null>(null)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user)
      setSessionLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setSessionLoading(false)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  const changeMode = (nextMode: AuthMode) => {
    setMode(nextMode)
    setMessage(null)
    setPassword("")
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (mode === "confirm") {
      await resendConfirmation()
      return
    }

    setLoading(true)
    setMessage(null)

    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      }

      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: window.location.origin,
          },
        })
        if (error) throw error
        setMode("confirm")
        setMessage({ type: "success", text: `${email} adresine doğrulama bağlantısı gönderildi.` })
      }

      if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin,
        })
        if (error) throw error
        setMessage({
          type: "success",
          text: "Şifre yenileme bağlantısı e-posta adresine gönderildi.",
        })
      }
    } catch (error) {
      const text = error instanceof Error ? getReadableError(error.message) : "Beklenmeyen bir hata oluştu."
      setMessage({ type: "error", text })
    } finally {
      setLoading(false)
    }
  }

  const resendConfirmation = async () => {
    setLoading(true)
    setMessage(null)
    const { error } = await supabase.auth.resend({ type: "signup", email })
    setMessage(error
      ? { type: "error", text: getReadableError(error.message) }
      : { type: "success", text: "Doğrulama bağlantısı yeniden gönderildi." })
    setLoading(false)
  }

  const signOut = async () => {
    setLoading(true)
    await supabase.auth.signOut()
    setLoading(false)
  }

  if (sessionLoading) {
    return (
      <main className="grid min-h-svh place-items-center bg-[#f3efe6]">
        <div className="flex items-center gap-3 text-sm font-medium text-zinc-600">
          <Loader2 className="size-5 animate-spin text-orange-600" /> Oturum kontrol ediliyor
        </div>
      </main>
    )
  }

  if (user) {
    const name = user.user_metadata.full_name || user.email?.split("@")[0] || "Ekip arkadaşı"

    return (
      <main className="min-h-svh bg-[#f3efe6] p-4 sm:p-8">
        <div className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-6xl flex-col overflow-hidden rounded-[2rem] border border-zinc-900/10 bg-white shadow-[0_30px_100px_rgba(24,24,27,.12)]">
          <header className="flex items-center justify-between border-b border-zinc-900/10 px-6 py-5 sm:px-8">
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-full bg-zinc-950 text-white"><Coffee className="size-5" /></div>
              <div><p className="font-bold tracking-tight">NEXT SIP</p><p className="text-xs text-zinc-500">Personel portalı</p></div>
            </div>
            <Button variant="outline" onClick={signOut} disabled={loading} className="rounded-full">
              <LogOut className="size-4" /> Çıkış yap
            </Button>
          </header>

          <section className="grid flex-1 items-center gap-10 p-6 sm:p-10 lg:grid-cols-[1fr_.8fr] lg:p-16">
            <div>
              <div className="mb-7 flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
                <span className="size-2 rounded-full bg-emerald-500" /> Oturum güvenli
              </div>
              <p className="text-sm font-bold uppercase tracking-[0.22em] text-orange-600">Vardiyana hoş geldin</p>
              <h1 className="mt-4 max-w-2xl text-5xl font-bold leading-[.95] tracking-[-0.055em] text-zinc-950 sm:text-6xl">
                Günaydın,<br /><span className="font-serif font-normal italic text-orange-600">{name}.</span>
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-8 text-zinc-600">
                Hesabın doğrulandı. Siparişler, ürünler ve vardiya bilgileri için yönetim paneline geçebilirsin.
              </p>
              <Button className="mt-8 h-12 rounded-full bg-zinc-950 px-6 text-base hover:bg-orange-600">
                Yönetim paneline geç <ArrowRight className="size-4" />
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {[
                ["Bugünkü vardiya", "08:00 – 16:00", "Moda şubesi"],
                ["Hesap", "Doğrulandı", user.email ?? ""],
                ["Sonraki adım", "Panel erişimi", "Yetkin yöneticin tarafından atanacak"],
              ].map(([label, value, detail]) => (
                <div key={label} className="rounded-2xl border border-zinc-900/10 bg-[#faf8f3] p-5">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-zinc-400">{label}</p>
                  <p className="mt-3 text-xl font-bold text-zinc-950">{value}</p>
                  <p className="mt-1 text-sm text-zinc-500">{detail}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    )
  }

  const copy = authCopy[mode]

  return (
    <main className="grid min-h-svh bg-[#f3efe6] lg:grid-cols-[1.05fr_.95fr]">
      <section className="relative hidden overflow-hidden bg-zinc-950 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="auth-grid absolute inset-0 opacity-25" aria-hidden="true" />
        <div className="absolute -right-24 top-[18%] size-72 rounded-full bg-orange-600/70 blur-[90px]" aria-hidden="true" />

        <div className="relative flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-full bg-orange-500 text-zinc-950"><Coffee className="size-5" /></div>
          <div><p className="text-lg font-bold tracking-tight">NEXT SIP</p><p className="text-xs text-zinc-500">Personel portalı</p></div>
        </div>

        <div className="relative max-w-xl">
          <p className="mb-5 text-sm font-bold uppercase tracking-[0.25em] text-orange-400">Vardiya burada başlar</p>
          <h1 className="text-6xl font-semibold leading-[.97] tracking-[-0.055em] xl:text-7xl">
            Kahve hazır.<br />Ekip <span className="font-serif font-normal italic text-orange-400">hazır.</span>
          </h1>
          <p className="mt-7 max-w-md text-lg leading-8 text-zinc-400">
            Siparişleri, ürünleri ve günlük operasyonları tek bir güvenli hesaptan yönet.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-3 border-t border-white/10 pt-6 text-sm">
            <div><p className="text-xl font-bold">6</p><p className="mt-1 text-zinc-500">aktif ürün</p></div>
            <div><p className="text-xl font-bold">Canlı</p><p className="mt-1 text-zinc-500">sipariş akışı</p></div>
            <div><p className="text-xl font-bold">7/24</p><p className="mt-1 text-zinc-500">güvenli erişim</p></div>
          </div>
        </div>

        <div className="relative flex items-center justify-between text-xs text-zinc-600">
          <p>© 2026 Next Sip</p>
          <p>Yalnızca personel kullanımı</p>
        </div>
      </section>

      <section className="flex items-center justify-center p-5 sm:p-10 lg:p-14">
        <div className="w-full max-w-md">
          <div className="mb-9 flex items-center gap-3 lg:hidden">
            <div className="grid size-10 place-items-center rounded-full bg-zinc-950 text-white"><Coffee className="size-5" /></div>
            <div><p className="font-bold tracking-tight">NEXT SIP</p><p className="text-xs text-zinc-500">Personel portalı</p></div>
          </div>

          <div className="mb-7 flex rounded-full border border-zinc-900/10 bg-white/70 p-1 shadow-sm">
            <button type="button" onClick={() => changeMode("login")} className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${mode === "login" ? "bg-zinc-950 text-white" : "text-zinc-500 hover:text-zinc-950"}`}>Giriş yap</button>
            <button type="button" onClick={() => changeMode("signup")} className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${mode === "signup" ? "bg-zinc-950 text-white" : "text-zinc-500 hover:text-zinc-950"}`}>Hesap oluştur</button>
          </div>

          <Card className="!rounded-[1.6rem] !border-zinc-900/10 !bg-white !text-zinc-950 shadow-[0_24px_80px_rgba(24,24,27,.08)]">
            <CardHeader className="space-y-3 px-6 pt-7 sm:px-8 sm:pt-8">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-600">{copy.eyebrow}</p>
              <CardTitle className="!text-3xl !font-bold tracking-[-0.035em] !text-zinc-950">{copy.title}</CardTitle>
              <CardDescription className="!text-base leading-6 !text-zinc-500">{copy.description}</CardDescription>
            </CardHeader>

            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-5 px-6 sm:px-8">
                {mode === "signup" && (
                  <div className="space-y-2">
                    <Label htmlFor="fullName" className="text-zinc-800">Ad soyad</Label>
                    <Input id="fullName" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Adın ve soyadın" autoComplete="name" required className="h-12 rounded-xl !border-zinc-200 !bg-white !text-zinc-950 placeholder:!text-zinc-400" />
                  </div>
                )}

                {mode !== "confirm" && <div className="space-y-2">
                  <Label htmlFor="email" className="text-zinc-800">E-posta</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
                    <Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="personel@nextsip.com" autoComplete="email" required className="h-12 rounded-xl !border-zinc-200 !bg-white pl-10 !text-zinc-950 placeholder:!text-zinc-400" />
                  </div>
                </div>}

                {mode !== "reset" && mode !== "confirm" && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password" className="text-zinc-800">Şifre</Label>
                      {mode === "login" && <button type="button" onClick={() => changeMode("reset")} className="text-sm font-semibold text-orange-700 hover:underline">Şifremi unuttum</button>}
                    </div>
                    <div className="relative">
                      <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
                      <Input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="En az 6 karakter" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={6} required className="h-12 rounded-xl !border-zinc-200 !bg-white pl-10 pr-11 !text-zinc-950 placeholder:!text-zinc-400" />
                      <button type="button" onClick={() => setShowPassword((visible) => !visible)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 transition hover:text-zinc-950" aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}>{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
                    </div>
                    {mode === "signup" && <p className="text-xs text-zinc-500">En az 6 karakter; harf ve rakam birlikte kullanmanı öneririz.</p>}
                  </div>
                )}

                {mode === "confirm" && (
                  <div className="rounded-2xl border border-orange-200 bg-orange-50 p-5 text-sm leading-6 text-orange-950">
                    <div className="mb-3 grid size-10 place-items-center rounded-full bg-orange-600 text-white">
                      <Mail className="size-5" />
                    </div>
                    <p><strong>{email}</strong> adresine bir doğrulama bağlantısı gönderdik.</p>
                    <p className="mt-2 text-orange-800">E-postadaki bağlantıya tıkladıktan sonra hesabın etkinleşecek ve giriş yapabileceksin.</p>
                  </div>
                )}

                {message && (
                  <div className={`flex gap-3 rounded-xl p-4 text-sm leading-6 ${message.type === "success" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`} role={message.type === "error" ? "alert" : "status"}>
                    {message.type === "success" ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" /> : <ShieldCheck className="mt-0.5 size-4 shrink-0" />}
                    <p>{message.text}</p>
                  </div>
                )}
              </CardContent>

              <CardFooter className="mt-7 flex flex-col gap-4 !border-0 !bg-white px-6 pb-7 pt-0 sm:px-8 sm:pb-8">
                <Button type="submit" disabled={loading} className="h-12 w-full rounded-xl !bg-zinc-950 text-base !text-white hover:!bg-orange-600">
                  {loading ? <><Loader2 className="size-4 animate-spin" /> İşlem yapılıyor</> : <>{copy.submit} <ArrowRight className="size-4" /></>}
                </Button>

                {mode === "reset" && <button type="button" onClick={() => changeMode("login")} className="text-sm font-semibold text-zinc-600 hover:text-zinc-950">← Giriş ekranına dön</button>}
                {mode === "confirm" && <div className="flex items-center justify-center gap-4 text-sm"><button type="button" onClick={() => changeMode("signup")} className="font-semibold text-zinc-500 hover:text-zinc-950">E-postayı değiştir</button><button type="button" onClick={() => changeMode("login")} className="font-semibold text-zinc-500 hover:text-zinc-950">Girişe dön</button></div>}
                {mode !== "reset" && mode !== "confirm" && <p className="flex items-center justify-center gap-2 text-center text-xs text-zinc-500"><ShieldCheck className="size-4" /> Bağlantın şifreli ve oturumun güvenli.</p>}
              </CardFooter>
            </form>
          </Card>
        </div>
      </section>
    </main>
  )
}

export default App
