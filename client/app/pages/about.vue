<script setup lang="ts">
const index = await loadIndex()
const config = useRuntimeConfig()
const repoUrl = config.public.repoUrl
const notices = `${config.app.baseURL}licenses/third-party.txt`
const fontLicense = `${config.app.baseURL}licenses/JetBrainsMono-OFL.txt`
const iconLicense = `${config.app.baseURL}licenses/Lucide-ISC.txt`
const lessons = index.tour.reduce((n, c) => n + c.lessons.length, 0)
const challenges = index.challenges.reduce((n, t) => n + t.items.length, 0)

const faqs = [
  {
    q: 'Is it really free?',
    a: "Yes. There's no paid plan, no trial and no ads. It costs almost nothing to run, because it's a static site: your own browser does all the work.",
  },
  {
    q: 'Do I need an account?',
    a: "No. Your progress, drafts and the challenges you make are saved in this browser. That also means they don't follow you to another browser or device.",
  },
  {
    q: 'Does my code get uploaded anywhere?',
    a: "No. Python runs inside your browser with Pyodide, in a background worker. There's no server that runs code. The app doesn't upload your code or answers. Things leave your browser when you choose to send them: a challenge link you share, or a prompt you give an AI for a practice interview.",
  },
  {
    q: 'Do you track me?',
    a: "We count visits and a few actions, like a lesson solved, a check that didn't pass, or Python failing to load, with our own small counter. When you leave, it counts roughly how many pages you saw and how long you stayed, in ranges like 2 to 3 pages or 1 to 5 minutes. It uses no cookies, stores nothing in your browser, and keeps only daily totals. The counts don't include your code, answers or anything you type, and they aren't tied to you. If your browser sends Do Not Track or Global Privacy Control, nothing is counted.",
  },
  {
    q: 'Do I need an AI or an API key?',
    a: "No. Everything works without one. For a practice interview, you copy a prompt into any AI chat you already use, free plans included, and paste the reply back. An Anthropic API key is an optional shortcut.",
  },
  {
    q: 'Which Python is this?',
    a: "Python 3.14, compiled to WebAssembly by the Pyodide project. Nearly all of the standard library works. Threads and input() don't, because browsers don't allow them, and the lessons say so where it matters.",
  },
  {
    q: 'Can my school, bootcamp or company use it?',
    a: 'Yes. All the code, including exercises and solutions, is MIT licensed. The lesson and challenge writing is CC BY 4.0. Host your own copy, add your own challenges, or fork it for your team. Credit is appreciated.',
  },
]

useHead({ title: 'About · Tour of Python' })
</script>

<template>
  <div class="page">
    <div class="max-w-2xl">
      <h1 class="text-3xl font-bold tracking-tight">About Tour of Python</h1>
      <p class="mt-3 text-lg text-muted">
        A free, open-source place to get your Python ready for technical interviews. It's for people looking for work, people
        changing careers, and anyone who knew Python once and needs it back quickly.
      </p>
    </div>

    <section class="mt-12 grid gap-10 md:grid-cols-[14rem_1fr]">
      <h2 class="text-lg font-semibold">Why it exists</h2>
      <div class="prose">
        <p>
          Many interview practice sites put their best material behind a monthly fee, and that fee lands on people at the moment
          they can least afford it: between jobs. Tour of Python is the free alternative: no paywall, no account, no ads, and nothing locked behind an upgrade.
        </p>
        <p>
          It's modelled on <a href="https://go.dev/tour/" target="_blank" rel="noopener">A Tour of Go</a>: short pages, one idea each,
          with code you run and change. Then it goes past syntax to what interviews actually test: finding bugs, fixing slow code,
          algorithms, and system design.
        </p>
      </div>

      <h2 class="text-lg font-semibold">What's here</h2>
      <ul class="grid gap-4">
        <li>
          <NuxtLink to="/tour" class="font-semibold">The tour</NuxtLink>
          <p class="text-muted">{{ lessons }} short pages, from values and types to async code and interview patterns, with exercises that check your answer.</p>
        </li>
        <li>
          <NuxtLink to="/challenges" class="font-semibold">Challenges</NuxtLink>
          <p class="text-muted">
            {{ challenges }} interview-style problems in four tracks: debugging, performance, algorithms and system design. The code
            challenges have a target time and an interview mode that hides hints and starts the clock. System design is a step-by-step
            walkthrough of how to think through the round.
          </p>
        </li>
        <li>
          <NuxtLink to="/interview" class="font-semibold">Practice interviews</NuxtLink>
          <p class="text-muted">Paste a job description. An AI writes the rounds that job would set, each one is checked here, and you take them against the clock.</p>
        </li>
        <li>
          <NuxtLink to="/create" class="font-semibold">The challenge builder</NuxtLink>
          <p class="text-muted">Write your own challenge, share it as a link, or send it to the project so everyone can use it.</p>
        </li>
      </ul>

      <h2 class="text-lg font-semibold">How it works</h2>
      <div class="prose">
        <p>
          The site is static files. When you press Run, your code goes to a copy of Python running in a background worker in your
          browser. If it loops forever, the worker is stopped and replaced, so the page stays responsive. Tests are plain Python
          functions, and speed tests time your code on a small input and one eight times bigger, to check how it grows.
        </p>
        <p>
          Built with <a href="https://pyodide.org" target="_blank" rel="noopener">Pyodide</a>,
          <a href="https://codemirror.net" target="_blank" rel="noopener">CodeMirror</a>,
          <a href="https://nuxt.com" target="_blank" rel="noopener">Nuxt</a> and
          <a href="https://tailwindcss.com" target="_blank" rel="noopener">Tailwind CSS</a>.
        </p>
        <p>
          Those projects keep their own licenses. See the <a :href="notices" target="_blank" rel="noopener">third-party notices</a>
          the <a :href="fontLicense" target="_blank" rel="noopener">JetBrains Mono font license</a> and the
          <a :href="iconLicense" target="_blank" rel="noopener">Lucide and Feather icon license</a>.
        </p>
      </div>

      <h2 class="text-lg font-semibold">Questions</h2>
      <dl class="grid gap-5">
        <div v-for="f in faqs" :key="f.q">
          <dt class="font-semibold">{{ f.q }}</dt>
          <dd class="mt-1 max-w-[68ch] text-muted">{{ f.a }}</dd>
        </div>
      </dl>

      <h2 class="text-lg font-semibold">Make it better</h2>
      <div class="prose">
        <p>
          Tour of Python is written by the people who use it. Fix a typo, add a lesson, write a challenge from your last interview, or
          report something confusing. Every challenge is checked automatically: the starter must fail and the solution must pass.
        </p>
        <p class="flex flex-wrap gap-2">
          <a :href="repoUrl" target="_blank" rel="noopener" class="btn btn-primary no-underline"><AppIcon name="github" :size="14" /> The project on GitHub</a>
          <a :href="`${repoUrl}/blob/main/CONTRIBUTING.md`" target="_blank" rel="noopener" class="btn no-underline">How to contribute</a>
          <NuxtLink to="/create" class="btn no-underline"><AppIcon name="plus" :size="14" /> Write a challenge</NuxtLink>
        </p>
      </div>
    </section>
  </div>
  <SiteFooter />
</template>
