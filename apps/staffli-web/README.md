# Setup
## Environment variables
Secret environment variables are stored in `.env` files. The `.env` file is ignored by git, so you need to create it yourself.
```dotenv
DATABASE_URL=<DB URL>

VITE_STRIPE_PUBLISHABLE_KEY=pk_test_<FOO>

VITE_AUTH_URL=https://<SOME_NUMBER>.propelauthtest.com

```

# Routing

Routing is done with [Tanstack router](https://tanstack.com/router/latest/docs/framework/react/quick-start).
To regenerate the route tree run

```bash
npx @tanstack/router-cli generate
```

# Facebook ads

- Run this in the console on both `staffli.se` and `www.staffli.se` to opt out of FB Pixel tracking on your local machine: `document.cookie = "disable_fb_pixel=true; path=/; expires=Fri, 31 Dec 9999 23:59:59 GMT";`
- Install [Meta pixel helper Chrome extension](https://developers.facebook.com/docs/meta-pixel/support/pixel-helper) to inspect whether Pixel is working properly and events are firing.
