<script lang="ts">
  import { supabase } from '@/lib/supabase';
  
  let email = '';
  let status: 'idle' | 'loading' | 'success' | 'error' = 'idle';
  let message = '';

  async function handleSubmit(e: Event) {
    e.preventDefault();
    
    if (!email || !email.includes('@')) {
      status = 'error';
      message = 'Please enter a valid email address';
      return;
    }

    status = 'loading';
    message = '';

    try {
      const { error } = await supabase
        .from('newsletter_subscribers')
        .insert([{ email, active: true }]);

      if (error) {
        if (error.code === '23505') { // Unique violation
          status = 'error';
          message = 'This email is already subscribed!';
        } else {
          throw error;
        }
      } else {
        status = 'success';
        message = 'Thanks for subscribing! Check your inbox for confirmation.';
        email = '';
        
        // Reset after 5 seconds
        setTimeout(() => {
          status = 'idle';
          message = '';
        }, 5000);
      }
    } catch (err) {
      status = 'error';
      message = 'Something went wrong. Please try again.';
      console.error('Newsletter subscription error:', err);
    }
  }
</script>

<form on:submit={handleSubmit} class="mx-auto w-full max-w-md">
  <div class="flex flex-col gap-2 sm:gap-3 sm:flex-row">
    <input
      type="email"
      bind:value={email}
      placeholder="Enter your email"
      disabled={status === 'loading' || status === 'success'}
      class="flex h-10 sm:h-11 w-full rounded-md border border-input bg-background px-3 sm:px-4 py-2 text-xs sm:text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      required
    />
    <button
      type="submit"
      disabled={status === 'loading' || status === 'success'}
      class="inline-flex h-10 sm:h-11 items-center justify-center whitespace-nowrap rounded-md bg-primary px-6 sm:px-8 text-xs sm:text-sm font-medium text-primary-foreground ring-offset-background transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
    >
      {#if status === 'loading'}
        <span class="flex items-center gap-2">
          <svg class="h-3 sm:h-4 w-3 sm:w-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span class="hidden sm:inline">Subscribing...</span>
          <span class="sm:hidden">Subscribe...</span>
        </span>
      {:else if status === 'success'}
        <span class="flex items-center gap-2">
          <svg class="h-3 sm:h-4 w-3 sm:w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
          </svg>
          <span class="hidden sm:inline">Subscribed!</span>
          <span class="sm:hidden">Done!</span>
        </span>
      {:else}
        Subscribe
      {/if}
    </button>
  </div>

  {#if message}
    <div 
      class="mt-2 sm:mt-3 rounded-md p-2 sm:p-3 text-xs sm:text-sm {status === 'error' ? 'bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200' : 'bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-200'}"
      role="alert"
    >
      {message}
    </div>
  {/if}

  <p class="mt-2 sm:mt-3 text-center text-xs text-muted-foreground">
    We respect your privacy. Unsubscribe at any time.
  </p>
</form>