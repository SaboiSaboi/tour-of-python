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
      <p class="mt-3 text-sm text-muted">Last updated 2 December 2026.</p>
    </div>

    <section class="info-sections mt-12">
      <h2>Your code</h2>
      <div class="prose">
        <p>
          When you press Run, your code runs in a copy of Python inside your browser. It isn't sent to us, and we have no server that
          runs code.
        </p>
      </div>

      <h2>Saved in your browser</h2>
      <div class="prose">
        <p>
          Your progress, drafts, the challenges you make and your light or dark choice are saved in this browser. If you use an
          Anthropic API key and tick "Remember it on this device", the key is saved there too. We can't see any of it. To remove it
          all, clear this site's data in your browser settings.
        </p>
      </div>

      <h2>What we count</h2>
      <div class="prose">
        <p>We run our own small counter. It adds one to a daily total when one of these happens:</p>
        <ul>
          <li>a page opens</li>
          <li>
            a visit starts, with the site you came from, the kind of device (phone, tablet or computer), and whether this browser has
            been here before, worked out from what it already saved
          </li>
          <li>an action, like solving a lesson, showing a hint or copying a challenge link</li>
          <li>Python loads, with how long it took in ranges, or fails to load, or a run times out</li>
          <li>an error on one of our pages, counted by area of the site, without the error text</li>
          <li>a visit ends, with roughly how many pages you saw and how long you stayed, in ranges like 1 to 5 minutes</li>
        </ul>
        <p>
          While a tab is open and visible, it also sends a "still here" signal about once a minute. That gives a count of open tabs
          for the last minute. Those per-minute counts are deleted within about 15 minutes. Daily totals are kept about 13 months.
        </p>
        <p>
          The counts don't include your code, answers, anything you type, or what's in a challenge link. There's no cookie and no ID,
          so a count can't be linked to you or to your other visits. That also means there's nothing we could look up, export or
          delete for one person.
        </p>
        <p>
          Your IP address and browser name reach the counter, as with any request. We use them only to limit how often one address
          can send and to skip bots, and we don't store them.
        </p>
        <p>If your browser sends Do Not Track or Global Privacy Control, nothing is counted and no "still here" signal is sent.</p>
      </div>

      <h2>What you choose to send</h2>
      <div class="prose">
        <p>
          A challenge link holds the whole challenge, code included, in the part of the address after <code>#</code>. Browsers don't
          send that part to the server. Anyone you give the link to can open the challenge.
        </p>
        <p>
          For a practice interview, you copy a prompt into an AI chat of your choice. The prompt holds the job description you pasted,
          and that service's privacy policy applies. If you use your own Anthropic API key instead, your browser sends the prompt
          straight to Anthropic. It doesn't pass through us.
        </p>
      </div>

      <h2>Hosting</h2>
      <div class="prose">
        <p>
          The site's files, Python and the counter are served by hosting providers. Like any website, they see your IP address when
          your browser asks for something, and they follow their own privacy policies.
        </p>
      </div>

      <h2>No guarantees</h2>
      <div class="prose">
        <p>
          Tour of Python is free and open source, and it's provided as is, without warranty. It's practice. It can't promise an interview
          result, and feedback from an AI can be wrong. The code is licensed under
          <a :href="`${repoUrl}/blob/main/LICENSE`" target="_blank" rel="noopener">MIT</a>, and the lesson and challenge text is
          licensed under <a :href="`${repoUrl}/blob/main/content/LICENSE.md`" target="_blank" rel="noopener">CC BY 4.0</a>.
        </p>
      </div>

      <h2>Changes and questions</h2>
      <div class="prose">
        <p>
          This page is part of the project's code, so you can
          <a :href="`${repoUrl}/commits/main/client/app/pages/privacy.vue`" target="_blank" rel="noopener">see every change to it</a>
          and read <a :href="`${repoUrl}/tree/main/analytics`" target="_blank" rel="noopener">the counter's code</a>.
        </p>
        <p>
          For questions, <a :href="`${repoUrl}/issues/new/choose`" target="_blank" rel="noopener">open an issue</a>. Issues are
          public, so leave out anything private.
        </p>
      </div>
    </section>
  </div>
  <SiteFooter />
</template>
