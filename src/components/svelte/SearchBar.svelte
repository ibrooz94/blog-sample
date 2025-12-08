<script lang="ts">
    import { supabase } from "@/lib/supabase";
    import { onMount } from "svelte";

    let searchQuery = "";
    let results: any[] = [];
    let isOpen = false;
    let isLoading = false;
    let searchTimeout: ReturnType<typeof setTimeout>;

    let searchInput: HTMLInputElement;

    // Debounced search
    async function handleSearch() {
        if (searchQuery.trim().length < 2) {
            results = [];
            isOpen = false;
            return;
        }

        isLoading = true;
        isOpen = true;

        try {
            const { data, error } = await supabase
                .from("posts")
                .select(
                    `
          id,
          title,
          slug,
          excerpt,
          featured_image,
          authors (name, avatar_url),
          categories (name, color)
        `,
                )
                .eq("status", "published")
                .or(
                    `title.ilike.%${searchQuery}%,excerpt.ilike.%${searchQuery}%`,
                )
                .limit(5);

            if (!error && data) {
                results = data;
            }
        } catch (err) {
            console.error("Search error:", err);
        } finally {
            isLoading = false;
        }
    }

    function onInput() {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(handleSearch, 300);
    }

    function closeResults() {
        setTimeout(() => {
            isOpen = false;
        }, 200);
    }

    // Close on escape key
    function handleKeydown(e: KeyboardEvent) {
        if (e.key === "Escape") {
            isOpen = false;
            searchInput?.blur();
        }
    }

    onMount(() => {
        if (typeof document !== 'undefined') {
            document.addEventListener("keydown", handleKeydown);
            return () => document.removeEventListener("keydown", handleKeydown);
        }
        return () => {};
    });
</script>

<div class="relative w-full max-w-2xl mx-auto">
    <div class="relative">
        <!-- Search Icon -->
        <svg
            class="absolute left-2 sm:left-3 top-1/2 h-4 sm:h-5 w-4 sm:w-5 -translate-y-1/2 text-muted-foreground"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
        >
            <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
        </svg>

        <!-- Input -->
        <input
            bind:this={searchInput}
            bind:value={searchQuery}
            on:input={onInput}
            on:blur={closeResults}
            type="search"
            placeholder="Search articles..."
            class="h-10 sm:h-12 w-full rounded-lg border bg-background pl-8 sm:pl-10 pr-3 sm:pr-4 text-xs sm:text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        />

        <!-- Loading Spinner -->
        {#if isLoading}
            <div class="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2">
                <svg
                    class="h-4 sm:h-5 w-4 sm:w-5 animate-spin text-muted-foreground"
                    fill="none"
                    viewBox="0 0 24 24"
                >
                    <circle
                        class="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        stroke-width="4"
                    ></circle>
                    <path
                        class="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                </svg>
            </div>
        {/if}
    </div>

    <!-- Results Dropdown -->
    {#if isOpen && searchQuery.trim().length >= 2}
        <div
            class="absolute top-full z-50 mt-2 w-full rounded-lg border bg-background shadow-lg"
        >
            {#if isLoading}
                <div class="p-3 sm:p-4 text-center text-xs sm:text-sm text-muted-foreground">
                    Searching...
                </div>
            {:else if results.length > 0}
                <div class="max-h-96 overflow-y-auto">
                    {#each results as result}
                        <a
                            href={`/blog/${result.slug}`}
                            class="flex gap-2 sm:gap-3 border-b p-2 sm:p-3 last:border-0 hover:bg-accent transition-colors"
                        >
                            <!-- Thumbnail -->
                            {#if result.featured_image}
                                <img
                                    src={result.featured_image}
                                    alt={result.title}
                                    class="h-12 sm:h-16 w-12 sm:w-16 rounded object-cover shrink-0"
                                />
                            {:else}
                                <div
                                    class="flex h-12 sm:h-16 w-12 sm:w-16 items-center justify-center rounded bg-primary/10 text-sm sm:text-lg font-bold text-primary shrink-0"
                                >
                                    {result.title.charAt(0)}
                                </div>
                            {/if}

                            <!-- Content -->
                            <div class="flex-1 overflow-hidden min-w-0">
                                <h4 class="mb-0.5 sm:mb-1 font-medium line-clamp-1 text-xs sm:text-base">
                                    {result.title}
                                </h4>
                                {#if result.excerpt}
                                    <p
                                        class="text-xs text-muted-foreground line-clamp-2"
                                    >
                                        {result.excerpt}
                                    </p>
                                {/if}

                                <!-- Meta -->
                                <div
                                    class="mt-0.5 sm:mt-1 flex items-center gap-1 sm:gap-2 text-xs text-muted-foreground"
                                >
                                    {#if result.authors}
                                        <span class="truncate">{result.authors.name}</span>
                                    {/if}
                                    {#if result.categories}
                                        <span>•</span>
                                        <span
                                            class="truncate"
                                            style="color: {result.categories
                                                .color}"
                                            >{result.categories.name}</span
                                        >
                                    {/if}
                                </div>
                            </div>
                        </a>
                    {/each}
                </div>
            {:else}
                <div class="p-3 sm:p-4 text-center text-xs sm:text-sm text-muted-foreground">
                    No results found for "{searchQuery}"
                </div>
            {/if}
        </div>
    {/if}
</div>
