// One page view per route change, after the page has rendered.
export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()
  nuxtApp.hook('page:finish', () => {
    trackPage(router.currentRoute.value.path)
  })
})
