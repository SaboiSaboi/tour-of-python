// One page view per route change, after the page has rendered and set its title.
export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()
  nuxtApp.hook('page:finish', () => {
    setTimeout(() => trackPage(router.currentRoute.value.path, document.title), 0)
  })
})
