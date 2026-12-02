<script setup lang="ts">
const repoUrl = useRuntimeConfig().public.repoUrl

useHead({ title: 'Privacy · Tour of Python' })
</script>

<template>
  <div class="page">
    <div class="max-w-2xl">
      <h1 class="text-3xl font-bold tracking-tight">Privacy</h1>
      <p class="mt-3 text-lg text-muted">
        The short version: your code runs in your browser, there are no accounts or cookies, and we count visits as totals that
        aren't tied to you.
      </p>
    </div>

    <section class="mt-12 grid gap-10 md:grid-cols-[14rem_1fr]">
      <h2 class="text-lg font-semibold">Your code</h2>
      <div class="prose [&>:first-child]:mt-0">
        <p>
          When you press Run, your code runs in a copy of Python inside your browser. It isn't sent to us, and we have no server that
          runs code.
        </p>
      </div>

      <h2 class="text-lg font-semibold">Saved in your browser</h2>
      <div class="prose [&>:first-child]:mt-0">
        <p>
          Your progress, drafts, the challenges you make and your light or dark choice are saved in this browser's local storage. If you
          use an Anthropic API key and tick "remember", the key is saved there too. We can't see any of it. To remove it all, clear this
          site's data in your browser settings.
        </p>
      </div>

      <h2 class="text-lg font-semibold">What we count</h2>
      <div class="prose [&>:first-child]:mt-0">
        <p>We run our own small counter on Cloudflare. For each visit it adds one to a daily total for:</p>
        <ul>
          <li>the page, and the site you came from (just its address, like news.ycombinator.com)</li>
          <li>whether the device is a phone, tablet or computer</li>
          <li>whether this browser has been here before, worked out from what it already saved</li>
          <li>actions like a lesson solved, a check that didn't pass, or Python failing to load</li>
          <li>roughly how many pages you saw and how long you stayed, in ranges like 1 to 5 minutes</li>
        </ul>
        <p>
          While a tab is open and visible, it also sends a bare "still here" signal about once a minute. That gives a count of open tabs
          for the last minute. Those per-minute counts are deleted within about 15 minutes. Daily totals are kept about 13 months.
        </p>
        <p>
          The counts don't include your code, answers, anything you type, or what's in a share link. There's no cookie and no ID, so a
          count can't be linked to you or to your other visits. Your IP address reaches the counter, as with any request, and it's used
          only to limit how often one address can send. It isn't stored.
        </p>
        <p>If your browser sends Do Not Track or Global Privacy Control, nothing is counted.</p>
      </div>

      <h2 class="text-lg font-semibold">What you choose to send</h2>
      <div class="prose [&>:first-child]:mt-0">
        <p>
          A challenge link holds the whole challenge in the part of the address after <code>#</code>, which browsers don't send to the
          server. It goes wherever you paste it.
        </p>
        <p>
          For a practice interview, you copy a prompt into an AI chat of your choice, and that service's privacy policy applies. If you use
          an Anthropic API key instead, your browser sends the prompt straight to Anthropic with your key. It doesn't pass through us.
        </p>
      </div>

      <h2 class="text-lg font-semibold">Other services</h2>
      <div class="prose [&>:first-child]:mt-0">
        <p>Your browser talks to a few services to make the site work. Each one sees your IP address and follows its own policy.</p>
        <ul>
          <li>
            <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">GitHub Pages</a>
            hosts the site's files.
          </li>
          <li>
            <a href="https://www.jsdelivr.com/terms/privacy-policy-jsdelivr-net" target="_blank" rel="noopener">jsDelivr</a>
            serves Python (Pyodide) to your browser.
          </li>
          <li>
            <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener">Cloudflare</a>
            runs our counter.
          </li>
          <li>
            <a href="https://www.anthropic.com/legal/privacy" target="_blank" rel="noopener">Anthropic</a>,
            only if you use your own API key.
          </li>
        </ul>
      </div>

      <h2 class="text-lg font-semibold">No guarantees</h2>
      <div class="prose [&>:first-child]:mt-0">
        <p>
          Tour of Python is free and open source, and it's provided as is, without warranty. It's practice. It can't promise an interview
          result, and feedback from an AI can be wrong. The code is
          <a :href="`${repoUrl}/blob/main/LICENSE`" target="_blank" rel="noopener">MIT licensed</a> and the lessons are
          <a :href="`${repoUrl}/blob/main/content/LICENSE.md`" target="_blank" rel="noopener">CC BY 4.0</a>.
        </p>
      </div>

      <h2 class="text-lg font-semibold">Changes and questions</h2>
      <div class="prose [&>:first-child]:mt-0">
        <p>
          This page lives in the project's repository, so every change to it is public in the
          <a :href="`${repoUrl}/commits/main/client/app/pages/privacy.vue`" target="_blank" rel="noopener">history</a>. The counter's
          code is in <a :href="`${repoUrl}/tree/main/analytics`" target="_blank" rel="noopener">analytics/</a>. For questions,
          <a :href="`${repoUrl}/issues/new/choose`" target="_blank" rel="noopener">open an issue</a>.
        </p>
      </div>
    </section>
  </div>
  <SiteFooter />
</template>
