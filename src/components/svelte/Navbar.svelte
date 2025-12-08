<script lang="ts">
  import { onMount, onDestroy } from "svelte";

  let open = false;
  let button: HTMLButtonElement | null = null;
  let menu: HTMLElement | null = null;

  function toggle() {
    console.log("open!");

    open = !open;
  }

  function close() {
    open = false;
  }

  function onDocumentClick(e: MouseEvent) {
    const target = e.target as Node | null;
    if (!target) return;
    if (button && button.contains(target)) return;
    if (menu && menu.contains(target)) return;
    close();
  }

  onMount(() => {
    if (typeof document !== "undefined") {
      document.addEventListener("click", onDocumentClick);
    }
  });

  onDestroy(() => {
    if (typeof document !== "undefined") {
      document.removeEventListener("click", onDocumentClick);
    }
  });
</script>

<header
  class="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60"
>
  <nav
    class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between"
  >
    <a href="/" class="flex items-center space-x-2">
      <span class="text-lg sm:text-xl font-bold truncate">HR Blog</span>
    </a>

    <!-- Desktop links -->
    <div class="hidden md:flex items-center gap-6">
      <a
        href="/blog"
        class="text-sm font-medium hover:text-primary transition-colors">Blog</a
      >
      <a
        href="/#categories"
        class="text-sm font-medium hover:text-primary transition-colors"
        >Categories</a
      >
      <a
        href="/#about"
        class="text-sm font-medium hover:text-primary transition-colors"
        >About</a
      >
    </div>

    <!-- Mobile menu button -->
    <button
      bind:this={button}
      on:click={toggle}
      aria-controls="mobile-menu"
      aria-expanded={open}
      class="md:hidden inline-flex items-center justify-center rounded-md p-2 text-muted-foreground hover:bg-accent/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      title="Toggle menu"
    >
      {#if !open}
        <svg
          class="h-6 w-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
      {:else}
        <svg
          class="h-6 w-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      {/if}
    </button>
  </nav>

  <!-- Mobile menu -->
  <div
    id="mobile-menu"
    bind:this={menu}
    class="md:hidden border-t bg-background/95"
    class:flex={open}
    class:hidden={!open}
  >
    <div class="px-4 py-3 space-y-2">
      <a
        href="/blog"
        on:click={close}
        class="block rounded px-3 py-2 text-sm font-medium hover:bg-accent transition-colors"
        >Blog</a
      >
      <a
        href="/categories"
        on:click={close}
        class="block rounded px-3 py-2 text-sm font-medium hover:bg-accent transition-colors"
        >Categories</a
      >
      <a
        href="/about"
        on:click={close}
        class="block rounded px-3 py-2 text-sm font-medium hover:bg-accent transition-colors"
        >About</a
      >
    </div>
  </div>
</header>
