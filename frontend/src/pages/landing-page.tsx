import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthContext } from '@/store/use-auth-context'
import { Button } from '@/components/base/button'

const features = [
  {
    title: 'Respuestas Instantáneas',
    description:
      'Obtén orientación legal en segundos, sin esperar consultas presenciales ni pagar honorarios.',
    gradient: 'from-emerald-500 to-teal-600',
    shadow: 'shadow-emerald-500/30',
    hoverBorder: 'hover:border-emerald-200',
    hoverShadow: 'hover:shadow-emerald-500/10',
    bgOrb: 'bg-emerald-50',
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
        />
      </svg>
    ),
  },
  {
    title: 'Referencias Legales',
    description:
      'Cada respuesta incluye citas a leyes, artículos y normativas bolivianas verificables.',
    gradient: 'from-blue-500 to-indigo-600',
    shadow: 'shadow-blue-500/30',
    hoverBorder: 'hover:border-blue-200',
    hoverShadow: 'hover:shadow-blue-500/10',
    bgOrb: 'bg-blue-50',
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
        />
      </svg>
    ),
  },
  {
    title: 'Historial Completo',
    description:
      'Accede a todas tus consultas anteriores cuando las necesites, organizadas cronológicamente.',
    gradient: 'from-amber-500 to-orange-600',
    shadow: 'shadow-amber-500/30',
    hoverBorder: 'hover:border-amber-200',
    hoverShadow: 'hover:shadow-amber-500/10',
    bgOrb: 'bg-amber-50',
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  },
  {
    title: 'Gratis y Seguro',
    description:
      'Servicio gratuito para todos los ciudadanos bolivianos. Tus datos están encriptados y protegidos.',
    gradient: 'from-rose-500 to-pink-600',
    shadow: 'shadow-rose-500/30',
    hoverBorder: 'hover:border-rose-200',
    hoverShadow: 'hover:shadow-rose-500/10',
    bgOrb: 'bg-rose-50',
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
        />
      </svg>
    ),
  },
]

const steps = [
  {
    step: '01',
    title: 'Crea tu cuenta',
    description: 'Regístrate gratis en segundos. Solo necesitas tu nombre y correo electrónico.',
    gradient: 'from-emerald-500 to-teal-600',
    iconColor: 'text-emerald-400',
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z"
        />
      </svg>
    ),
  },
  {
    step: '02',
    title: 'Escribe tu pregunta',
    description: 'Describe tu consulta sobre legislación boliviana de forma clara y sencilla.',
    gradient: 'from-blue-500 to-indigo-600',
    iconColor: 'text-blue-400',
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
        />
      </svg>
    ),
  },
  {
    step: '03',
    title: 'Recibe tu respuesta',
    description: 'Obtén una respuesta detallada con referencias a leyes y artículos específicos.',
    gradient: 'from-amber-500 to-orange-600',
    iconColor: 'text-amber-400',
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
        />
      </svg>
    ),
  },
]

const faqs = [
  {
    question: '¿Qué es Legal AI Bolivia?',
    answer:
      'Es una plataforma de inteligencia artificial diseñada para responder preguntas sobre la legislación boliviana, proporcionando referencias legales precisas.',
  },
  {
    question: '¿Es gratuito?',
    answer:
      'Sí, Legal AI Bolivia es completamente gratuito para todos los ciudadanos bolivianos.',
  },
  {
    question: '¿Las respuestas constituyen asesoría legal?',
    answer:
      'No, las respuestas son orientativas y están basadas en información legal pública. No sustituyen la consulta con un abogado profesional.',
  },
  {
    question: '¿Mis datos están seguros?',
    answer:
      'Sí, utilizamos las últimas tecnologías de seguridad para proteger tu información personal y tus consultas.',
  },
]

export function LandingPage(): JSX.Element {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthContext()
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const handleStart = () => {
    navigate(isAuthenticated ? '/chat' : '/register')
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* ========== HERO SECTION ========== */}
      <section className="relative overflow-hidden bg-slate-900 px-4 py-24 sm:px-6 lg:px-8">
        {/* Grid background */}
        <div className="absolute inset-0 opacity-[0.08]">
          <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="hero-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#hero-grid)" />
          </svg>
        </div>

        {/* Floating orbs */}
        <div className="absolute top-20 left-1/4 h-72 w-72 animate-pulse rounded-full bg-emerald-500/20 blur-3xl" />
        <div
          className="absolute bottom-10 right-1/4 h-96 w-96 animate-pulse rounded-full bg-blue-500/15 blur-3xl"
          style={{ animationDelay: '1s' }}
        />

        <div className="relative mx-auto max-w-4xl text-center">
          {/* Badge */}
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-sm font-medium text-emerald-400 backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            Plataforma Legal con IA — Bolivia
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-7xl">
            Tu Asesor Legal
            <span className="mt-2 block bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              Potenciado por IA
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-400">
            Obtén respuestas instantáneas sobre legislación boliviana con referencias precisas.
            Rápido, confiable y completamente gratuito.
          </p>

          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Button
              size="lg"
              onClick={handleStart}
              className="min-w-[200px] gap-2 rounded-xl bg-emerald-500 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-emerald-500/25 transition-all hover:scale-105 hover:bg-emerald-400 hover:shadow-emerald-500/40 active:scale-95"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                />
              </svg>
              Comenzar Ahora
            </Button>

            <Button
              variant="ghost"
              size="lg"
              onClick={() => navigate('/login')}
              className="min-w-[200px] gap-2 rounded-xl border border-slate-700 bg-slate-800/50 px-8 py-4 text-base font-semibold text-slate-300 backdrop-blur-sm transition-all hover:scale-105 hover:border-slate-600 hover:bg-slate-800 hover:text-white active:scale-95"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                />
              </svg>
              Ya tengo cuenta
            </Button>
          </div>

          {/* Trust badges */}
          <div className="mt-16 flex flex-wrap items-center justify-center gap-8 text-sm text-slate-500">
            <div className="flex items-center gap-2">
              <svg
                className="h-5 w-5 text-emerald-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                />
              </svg>
              100% Seguro
            </div>
            <div className="flex items-center gap-2">
              <svg
                className="h-5 w-5 text-emerald-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Completamente Gratis
            </div>
            <div className="flex items-center gap-2">
              <svg
                className="h-5 w-5 text-emerald-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
                />
              </svg>
              Respuestas en Segundos
            </div>
          </div>
        </div>
      </section>

      {/* ========== FEATURES SECTION ========== */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-700">
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
                />
              </svg>
              Características
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              ¿Por qué elegirnos?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-500">
              Tecnología de punta para democratizar el acceso a la justicia en Bolivia
            </p>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className={`group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${feature.hoverBorder} ${feature.hoverShadow}`}
              >
                <div
                  className={`absolute -right-4 -top-4 h-24 w-24 rounded-full ${feature.bgOrb} transition-transform duration-500 group-hover:scale-150`}
                />
                <div className="relative">
                  <div
                    className={`mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br ${feature.gradient} text-white shadow-lg ${feature.shadow} transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
                  >
                    {feature.icon}
                  </div>
                  <h3 className="mb-2 text-lg font-bold text-slate-900">{feature.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-500">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== HOW IT WORKS SECTION ========== */}
      <section className="relative overflow-hidden bg-slate-900 px-4 py-20 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-800 via-slate-900 to-slate-950" />

        <div className="relative mx-auto max-w-5xl">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-sm font-semibold text-emerald-400">
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 00-3.7-3.7 48.678 48.678 0 00-7.324 0 4.006 4.006 0 00-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3l-3-3m-12 3c0 1.232.046 2.453.138 3.662a4.006 4.006 0 003.7 3.7 48.656 48.656 0 007.324 0 4.006 4.006 0 003.7-3.7c.017-.22.032-.441.046-.662M4.5 12l3 3m-3-3l-3 3"
                />
              </svg>
              Cómo funciona
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Tres pasos simples
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-400">
              De la pregunta a la respuesta en menos de un minuto
            </p>
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-3">
            {steps.map((step, idx) => (
              <div key={step.step} className="group relative">
                <div
                  className={`absolute -inset-1 rounded-2xl bg-gradient-to-r ${step.gradient} opacity-0 blur transition-opacity duration-500 group-hover:opacity-30`}
                />
                <div className="relative rounded-2xl border border-slate-700 bg-slate-800/50 p-8 backdrop-blur-sm transition-all duration-300 group-hover:border-emerald-500/50 group-hover:bg-slate-800">
                  <div
                    className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${step.gradient} text-2xl font-bold text-white shadow-lg`}
                  >
                    {step.step}
                  </div>
                  <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-700/50 ${step.iconColor}`}>
                    {step.icon}
                  </div>
                  <h3 className="mb-2 text-xl font-bold text-white">{step.title}</h3>
                  <p className="text-slate-400">{step.description}</p>
                </div>
                {/* Arrow between steps (desktop only) */}
                {idx < steps.length - 1 && (
                  <div className="hidden sm:block absolute -right-4 top-1/2 z-10 -translate-y-1/2 translate-x-1/2">
                    <svg
                      className="h-8 w-8 animate-pulse text-slate-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                      />
                    </svg>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== FAQ SECTION ========== */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1 text-sm font-semibold text-violet-700">
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z"
                />
              </svg>
              Preguntas frecuentes
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              ¿Tienes dudas?
            </h2>
          </div>

          <div className="mt-12 space-y-3">
            {faqs.map((faq, index) => (
              <div
                key={faq.question}
                className={`overflow-hidden rounded-2xl border bg-white transition-all duration-300 hover:shadow-md ${
                  openFaq === index
                    ? 'border-emerald-200 shadow-md'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="flex w-full items-center justify-between px-6 py-5 text-left"
                  aria-expanded={openFaq === index}
                >
                  <span className="font-semibold text-slate-900">{faq.question}</span>
                  <svg
                    className={`h-5 w-5 flex-shrink-0 text-slate-400 transition-transform duration-300 ${
                      openFaq === index ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <div
                  className={`overflow-hidden transition-all duration-300 ${
                    openFaq === index ? 'max-h-40' : 'max-h-0'
                  }`}
                >
                  <div className="px-6 pb-5">
                    <p className="leading-relaxed text-slate-500">{faq.answer}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== CTA SECTION ========== */}
      <section className="relative overflow-hidden px-4 py-20 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900 via-slate-900 to-slate-950" />
        <div className="absolute inset-0 opacity-30">
          <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="cta-grid" width="60" height="60" patternUnits="userSpaceOnUse">
                <circle cx="30" cy="30" r="1" fill="white" opacity="0.3" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#cta-grid)" />
          </svg>
        </div>
        <div className="absolute top-1/2 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full bg-emerald-500/20 blur-3xl" />

        <div className="relative mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            ¿Listo para consultar?
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg text-slate-400">
            Crea tu cuenta gratuita y comienza a obtener respuestas precisas a tus preguntas legales en segundos.
          </p>
          <div className="mt-10">
            <Button
              size="lg"
              onClick={handleStart}
              className="min-w-[240px] gap-3 rounded-xl bg-emerald-500 px-10 py-5 text-lg font-bold text-white shadow-2xl shadow-emerald-500/30 transition-all hover:scale-105 hover:bg-emerald-400 hover:shadow-emerald-500/50 active:scale-95"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                />
              </svg>
              {isAuthenticated ? 'Ir al Chat' : 'Crear Cuenta Gratis'}
            </Button>
          </div>

        </div>
      </section>
    </div>
  )
}